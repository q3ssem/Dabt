-- Applied to Majlis TV Analytics; no changes to old email accounts.
create table majlis_private.account_registrations (
 registration_id bigint generated always as identity primary key,
 created_at timestamptz not null default now()
);
alter table majlis_private.account_registrations enable row level security;
revoke all on majlis_private.account_registrations from public,anon,authenticated;
grant select,insert on majlis_private.account_registrations to service_role;
grant usage,select on sequence majlis_private.account_registrations_registration_id_seq to service_role;
create index majlis_account_registrations_created on majlis_private.account_registrations(created_at);
create function public.majlis_reserve_account_registration() returns boolean
language plpgsql security invoker set search_path='' as $$
begin
 perform pg_catalog.pg_advisory_xact_lock(25100031);
 if (select count(*) from majlis_private.account_registrations)>=200 or
 (select count(*) from majlis_private.account_registrations where created_at>=now()-interval '1 hour')>=10 or
 (select count(*) from majlis_private.account_registrations where created_at>=now()-interval '1 day')>=30 then return false; end if;
 insert into majlis_private.account_registrations default values;return true;
end $$;
revoke all on function public.majlis_reserve_account_registration() from public,anon,authenticated;
grant execute on function public.majlis_reserve_account_registration() to service_role;
notify pgrst,'reload schema';