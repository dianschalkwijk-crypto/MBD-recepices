-- Schema-v2 portions are stored in meals.items. Preserve the existing servings JSON.
CREATE OR REPLACE FUNCTION public.mbd_kitchen_commit(p_request_id uuid, p_expected_revision bigint, p_state jsonb, p_event jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE o uuid:=auth.uid();r bigint;w record;empty_state jsonb:='{"schema":1,"products":{},"shopping":{},"inventory":{},"reservations":{},"orders":{},"settings":{},"seen":[]}';
BEGIN
 IF o IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 IF p_request_id IS NULL OR NOT public.mbd_kitchen_valid(p_state) THEN RAISE EXCEPTION 'Invalid household state' USING ERRCODE='23514'; END IF;
 INSERT INTO public.mbd_kitchen_state(owner_id,data) VALUES(o,empty_state) ON CONFLICT(owner_id) DO NOTHING;
 SELECT revision INTO r FROM public.mbd_kitchen_state WHERE owner_id=o FOR UPDATE;
 IF EXISTS(SELECT 1 FROM public.mbd_kitchen_actions WHERE owner_id=o AND request_id=p_request_id) THEN RETURN public.mbd_kitchen_read()||'{"replayed":true}'; END IF;
 IF r<>p_expected_revision THEN RAISE EXCEPTION 'Household revision conflict' USING ERRCODE='40001'; END IF;
 -- Update only explicitly represented schema-v2 weeks. Never delete legacy weeks or archives.
 FOR w IN SELECT key,value FROM jsonb_each(p_state->'weeks') LOOP
  IF EXISTS(SELECT 1 FROM public.week_menus WHERE owner_id=o AND week_start=w.key::date AND coalesce(meals->>'schemaVersion','')<>'2') THEN RAISE EXCEPTION 'Legacy week requires explicit migration' USING ERRCODE='23514'; END IF;
  INSERT INTO public.week_menus(owner_id,week_start,meals) VALUES(o,w.key::date,w.value) ON CONFLICT(owner_id,week_start) DO UPDATE SET meals=excluded.meals;
 END LOOP;
 UPDATE public.mbd_kitchen_state SET data=p_state-'weeks',revision=r+1 WHERE owner_id=o;
 INSERT INTO public.mbd_kitchen_actions(owner_id,request_id,revision,event) VALUES(o,p_request_id,r+1,p_event);
 RETURN public.mbd_kitchen_read()||'{"replayed":false}';
END; $function$;
