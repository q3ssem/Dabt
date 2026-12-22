create table majlis_private.account_upgrade_leases(owner_id uuid primary key references auth.users(id) on delete cascade, expires_at timestamptz not null);
alter table majlis_private.account_upgrade_leases enable row level security;
revoke all on majlis_private.account_upgrade_leases from public,anon,authenticated;
grant select,insert,update on majlis_private.account_upgrade_leases to service_role;
create function public.majlis_reserve_account_upgrade(p_owner uuid) returns boolean language plpgsql security invoker set search_path='' as $$
declare acquired uuid;
begin
 if p_owner is null then return false; end if;
 insert into majlis_private.account_upgrade_leases as l(owner_id,expires_at) values(p_owner,clock_timestamp()+interval '90 seconds') on conflict(owner_id) do update set expires_at=excluded.expires_at where l.expires_at<clock_timestamp() returning owner_id into acquired;
 return acquired is not null;
end $$;
revoke all on function public.majlis_reserve_account_upgrade(uuid) from public,anon,authenticated;
grant execute on function public.majlis_reserve_account_upgrade(uuid) to service_role;
notify pgrst,'reload schema';
