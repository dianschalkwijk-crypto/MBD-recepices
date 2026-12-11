revoke select on public.mbd_dish_books from anon,authenticated;
grant select(dish_type,book_number,notion_id) on public.mbd_dish_books to anon,authenticated;
create or replace function public.mbd_preserve_recipe_structure() returns trigger language plpgsql set search_path=public,pg_temp as $$
declare k text; b public.mbd_dish_books%rowtype;
begin
 if TG_OP='UPDATE' and old.recipe ? 'classificationVersion' and not(new.recipe ? 'classificationVersion') then
 foreach k in array array['dishType','mealMoment','category','cuisine','book','bookNo','notionBook','notionBookNo','notionBookId','classificationVersion','previousCookbook'] loop
 if old.recipe ? k then new.recipe=jsonb_set(new.recipe,array[k],old.recipe->k); end if; end loop;
 end if;
 select * into b from mbd_dish_books where lower(dish_type)=lower(new.recipe->>'dishType');
 if found then
 new.recipe=new.recipe||jsonb_build_object('category',b.dish_type,'book','Boek '||b.book_number||' · '||b.dish_type,'bookNo',b.book_number,'notionBook','Boek '||b.book_number||' · '||b.dish_type,'notionBookNo',b.book_number,'notionBookId',b.notion_id);
 end if;
 if TG_OP='UPDATE' and old.recipe ? 'structureVersion' and not(new.recipe ? 'structureVersion') then
 foreach k in array array['title','ingredients','steps','sourceNotes','sourceAuthor','author','portions','structureVersion'] loop
 if old.recipe ? k then new.recipe=jsonb_set(new.recipe,array[k],old.recipe->k); end if; end loop;
 end if;
 return new;
end $$;
