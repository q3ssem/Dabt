-- Applied migration: majlis_studio_versioned_writes. Scoped to Majlis DB.
alter table public.majlis_personal_banks add column studio_version integer not null default 1 check(studio_version in (1,2));
create or replace function public.majlis_bank_revision() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='UPDATE' then
  if new.owner_id<>old.owner_id or new.revision<>old.revision+1 then raise exception 'invalid bank revision'; end if;
  if old.studio_version=2 and (new.studio_version<>2 or coalesce(current_setting('majlis.studio_write',true),'')<>'v2') then raise exception 'studio update required'; end if;
 end if;
 if new.studio_version=2 then
  if coalesce(current_setting('majlis.studio_write',true),'')<>'v2' then raise exception 'studio RPC required'; end if;
  if jsonb_typeof(new.questions) is distinct from 'array' or jsonb_array_length(new.questions)>120 or exists(select 1 from jsonb_array_elements(new.questions) q where jsonb_typeof(q->'studio') is distinct from 'object') then raise exception 'invalid studio questions'; end if;
 end if;
 new.updated_at=now();return new;
end $$;
drop trigger majlis_bank_revision on public.majlis_personal_banks;
create trigger majlis_bank_revision before insert or update on public.majlis_personal_banks for each row execute function public.majlis_bank_revision();
create function public.majlis_write_studio(p_name text,p_questions jsonb,p_revision bigint) returns setof public.majlis_personal_banks language plpgsql security invoker set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or p_revision is null or p_revision<0 or p_revision>=9007199254740991 then raise exception 'invalid owner or revision'; end if;
 perform set_config('majlis.studio_write','v2',true);
 if p_revision=0 then
 return query insert into public.majlis_personal_banks(owner_id,display_name,questions,revision,studio_version) values(u,p_name,p_questions,1,2) on conflict(owner_id) do nothing returning *;
 else
 return query update public.majlis_personal_banks set display_name=p_name,questions=p_questions,revision=p_revision+1,studio_version=2 where owner_id=u and revision=p_revision returning *;
 end if;
 perform set_config('majlis.studio_write','',true);
end $$;
revoke all on function public.majlis_write_studio(text,jsonb,bigint) from public,anon,authenticated;
grant execute on function public.majlis_write_studio(text,jsonb,bigint) to authenticated;
notify pgrst,'reload schema';