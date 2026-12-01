-- Additive v2 delta write; legacy full-write RPC remains available.
create or replace function public.majlis_write_studio_delta(p_name text,p_revision bigint,p_upserts jsonb,p_order text[])
returns table(display_name text, revision bigint, studio_version integer)
language plpgsql security invoker set search_path='' as $$
declare u uuid:=auth.uid(); old_questions jsonb:='[]'; old_revision bigint:=0; old_version int:=2; next_questions jsonb:='[]'; item jsonb; key text; merged jsonb:='{}'; 
begin
 if u is null or p_revision is null or p_revision<0 or p_revision>=9007199254740991 or p_name is null or char_length(p_name) not between 1 and 24 or jsonb_typeof(p_upserts) is distinct from 'array' or p_order is null or cardinality(p_order)>120 or jsonb_array_length(p_upserts)>120 or octet_length(p_upserts::text)>2000000 then raise exception 'invalid delta'; end if;
 if exists(select 1 from unnest(p_order) x where x is null or x !~ '^pb_[a-f0-9]{32}$') or cardinality(p_order)<>(select count(distinct x) from unnest(p_order) x) then raise exception 'invalid order'; end if;
 if exists(select 1 from jsonb_array_elements(p_upserts) q where jsonb_typeof(q) is distinct from 'object' or jsonb_typeof(q->'studio') is distinct from 'object' or q->>'id' is null or not ((q->>'id')=any(p_order))) or jsonb_array_length(p_upserts)<>(select count(distinct q->>'id') from jsonb_array_elements(p_upserts) q) then raise exception 'invalid upserts'; end if;
 select b.questions,b.revision,b.studio_version into old_questions,old_revision,old_version from public.majlis_personal_banks b where b.owner_id=u for update;
 if not found then old_questions:='[]';old_revision:=0;old_version:=2; end if;
 if old_revision<>p_revision then return;end if;
 for item in select value from jsonb_array_elements(old_questions) loop
  if item->>'id' is not null then merged:=jsonb_set(merged,array[item->>'id'],item,true);end if;
 end loop;
 for item in select value from jsonb_array_elements(p_upserts) loop
  merged:=jsonb_set(merged,array[item->>'id'],item,true);
 end loop;
 foreach key in array p_order loop
  item:=merged->key;
  if item is null or jsonb_typeof(item->'studio') is distinct from 'object' then raise exception 'invalid bank';end if;
  next_questions:=next_questions||jsonb_build_array(item);
 end loop;
 if octet_length(next_questions::text)>2000000 then raise exception 'invalid bank';end if;
 perform set_config('majlis.studio_write','v2',true);
 if p_revision=0 then
 return query insert into public.majlis_personal_banks as b(owner_id,display_name,questions,revision,studio_version) values(u,p_name,next_questions,1,2) on conflict(owner_id) do nothing returning b.display_name,b.revision,b.studio_version;
 else
 return query update public.majlis_personal_banks b set display_name=p_name,questions=next_questions,revision=p_revision+1,studio_version=2 where b.owner_id=u and b.revision=p_revision returning b.display_name,b.revision,b.studio_version;
 end if;
 perform set_config('majlis.studio_write','',true);
end $$;
revoke all on function public.majlis_write_studio_delta(text,bigint,jsonb,text[]) from public,anon,authenticated;
grant execute on function public.majlis_write_studio_delta(text,bigint,jsonb,text[]) to authenticated;
notify pgrst,'reload schema';
