create table if not exists public.mbd_dish_books (
 dish_type text primary key, book_number integer unique not null, notion_id text, lease uuid, created_at timestamptz not null default now()
);
alter table public.mbd_dish_books enable row level security;
revoke all on public.mbd_dish_books from anon, authenticated;
grant select on public.mbd_dish_books to anon,authenticated;
create policy dish_books_read on public.mbd_dish_books for select to anon,authenticated using(true);
insert into public.mbd_dish_books(dish_type,book_number,notion_id) values ('Sushi & Poké Bowl',42,'43348664-8ea9-819c-83ea-e05895c773fe') on conflict(dish_type) do nothing;
create or replace function public.mbd_dish_book(p_secret text,p_type text,p_notion_id text default null,p_lease uuid default null)
returns jsonb language plpgsql security definer set search_path=public,extensions,pg_temp as $$
declare b public.mbd_dish_books%rowtype; n integer;
begin
 if encode(extensions.digest(coalesce(p_secret,''),'sha256'),'hex') not in ('e122349c6cf9cbfe7cd3e881c6d6e35bae8ece379cb201e42a2d881dfb741bec','62ba2054e5345db20ca06624559b04e1b55032ec676c010ddf4cd2f201fe5ccd','f9429f53075a169ac9d8936fe38ddd8f2530f3d0e5c071eebff97f3272afe85f') then raise exception 'unauthorized' using errcode='42501';end if;
 p_type=trim(p_type); if length(p_type)=0 or length(p_type)>200 then raise exception 'invalid_type';end if;
 perform pg_advisory_xact_lock(hashtext('mbd_dish_book'));
 select * into b from mbd_dish_books where lower(dish_type)=lower(p_type) for update;
 if not found then
 select greatest(41,coalesce(max(book_number),0),coalesce((select max((recipe->>'bookNo')::integer) from mbd_catalog where recipe->>'bookNo' ~ '^[0-9]+$'),0))+1 into n from mbd_dish_books;
 insert into mbd_dish_books(dish_type,book_number,lease) values(p_type,n,coalesce(p_lease,gen_random_uuid())) returning * into b;
 elsif p_notion_id is not null then
 if b.lease is distinct from p_lease or b.notion_id is not null then raise exception 'book_claim_conflict';end if;
 update mbd_dish_books set notion_id=p_notion_id,lease=null where dish_type=b.dish_type returning * into b;
 end if;
 return to_jsonb(b);
end $$;
revoke all on function public.mbd_dish_book(text,text,text,uuid) from public;
grant execute on function public.mbd_dish_book(text,text,text,uuid) to anon,authenticated;
create or replace function public.mbd_preserve_recipe_structure() returns trigger language plpgsql set search_path=public,pg_temp as $$
declare k text;
begin
 if TG_OP='UPDATE' and old.recipe ? 'classificationVersion' and new.recipe->>'classificationVersion' is distinct from old.recipe->>'classificationVersion' then
 foreach k in array array['dishType','mealMoment','category','cuisine','book','bookNo','notionBook','notionBookNo','notionBookId','classificationVersion','previousCookbook'] loop
 if old.recipe ? k then new.recipe=jsonb_set(new.recipe,array[k],old.recipe->k); end if; end loop;
 end if;
 if TG_OP='UPDATE' and old.recipe ? 'structureVersion' and not(new.recipe ? 'structureVersion') then
 foreach k in array array['title','ingredients','steps','sourceNotes','sourceAuthor','author','portions','structureVersion'] loop
 if old.recipe ? k then new.recipe=jsonb_set(new.recipe,array[k],old.recipe->k); end if; end loop;
 end if;
 return new;
end $$;
create trigger mbd_preserve_recipe_structure before update on public.mbd_catalog for each row execute function public.mbd_preserve_recipe_structure();

