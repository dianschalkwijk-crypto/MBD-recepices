create or replace function public.mbd_dish_book_v2(p_secret text,p_type text,p_notion_id text default null,p_lease uuid default null,p_existing_number integer default null,p_minimum_number integer default 42)
returns jsonb language plpgsql security definer set search_path=public,extensions,pg_temp as $$
declare b public.mbd_dish_books%rowtype; n integer;
begin
 if encode(extensions.digest(coalesce(p_secret,''),'sha256'),'hex') not in ('e122349c6cf9cbfe7cd3e881c6d6e35bae8ece379cb201e42a2d881dfb741bec','62ba2054e5345db20ca06624559b04e1b55032ec676c010ddf4cd2f201fe5ccd','f9429f53075a169ac9d8936fe38ddd8f2530f3d0e5c071eebff97f3272afe85f') then raise exception 'unauthorized' using errcode='42501';end if;
 p_type=trim(p_type); if length(p_type)=0 or length(p_type)>200 then raise exception 'invalid_type';end if;
 perform pg_advisory_xact_lock(hashtext('mbd_dish_book'));
 select * into b from mbd_dish_books where lower(dish_type)=lower(p_type) for update;
 if not found and p_existing_number is not null and p_notion_id is not null then
 insert into mbd_dish_books(dish_type,book_number,notion_id) values(p_type,p_existing_number,p_notion_id) returning * into b;
 elsif not found then
 select greatest(p_minimum_number-1,41,coalesce(max(book_number),0),coalesce((select max((recipe->>'bookNo')::integer) from mbd_catalog where recipe->>'bookNo' ~ '^[0-9]+$'),0))+1 into n from mbd_dish_books;
 insert into mbd_dish_books(dish_type,book_number,lease) values(p_type,n,coalesce(p_lease,gen_random_uuid())) returning * into b;
 elsif p_notion_id is not null and b.notion_id is distinct from p_notion_id then
 if (b.lease is distinct from p_lease and p_existing_number is distinct from b.book_number) or b.notion_id is not null then raise exception 'book_claim_conflict';end if;
 update mbd_dish_books set notion_id=p_notion_id,lease=null where dish_type=b.dish_type returning * into b;
 elsif b.notion_id is null and b.created_at < now()-interval '10 minutes' then
 update mbd_dish_books set lease=p_lease,created_at=now() where dish_type=b.dish_type returning * into b;
 end if;
 return to_jsonb(b);
end $$;

revoke all on function public.mbd_dish_book_v2(text,text,text,uuid,integer,integer) from public;
grant execute on function public.mbd_dish_book_v2(text,text,text,uuid,integer,integer) to anon,authenticated;
