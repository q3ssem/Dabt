-- Majlis Pulse v1. Private rows, public opt-in aggregate, authenticated self-only mutation.
begin;
create schema if not exists majlis_pulse_private;
revoke all on schema majlis_pulse_private from public, anon, authenticated;
create table if not exists majlis_pulse_private.members (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 enabled boolean not null default false,
 alias text not null default '' check (char_length(alias)<=24),
 show_presence boolean not null default false,
 questions integer not null default 0 check (questions between 0 and 1000),
 folders integer not null default 0 check (folders between 0 and 1000),
 week_count integer not null default 0 check (week_count between 0 and questions),
 month_count integer not null default 0 check (month_count between week_count and questions),
 activity text not null default 'idle' check(activity in ('idle','writing','library','playing')),
 seen_at timestamptz,
 counts_at timestamptz,
 updated_at timestamptz not null default now()
);
alter table majlis_pulse_private.members enable row level security;
revoke all on majlis_pulse_private.members from public, anon, authenticated;
create or replace function majlis_pulse_private.snapshot()
returns jsonb language sql stable security definer set search_path='' as $$
 with m as (select alias,show_presence,questions,folders,
 case when counts_at>=now()-interval '1 day' then week_count else 0 end as week_count,
 case when counts_at>=now()-interval '1 day' then month_count else 0 end as month_count,
 activity,seen_at,counts_at from majlis_pulse_private.members where enabled),
 live as (select * from m where show_presence and seen_at>=now()-interval '90 seconds')
 select jsonb_build_object(
 'registered',(select count(*) from auth.users),
 'participants',(select count(*) from m),
 'authors',(select count(*) from m where questions>0),
 'questions',(select coalesce(sum(questions),0) from m),
 'folders',(select coalesce(sum(folders),0) from m),
 'week',(select coalesce(sum(week_count),0) from m),
 'active_today',(select count(*) from m where show_presence and seen_at>=now()-interval '24 hours'),
 'online',(select count(*) from live),
 'writing',(select count(*) from live where activity='writing'),
 'online_members',(select coalesce(jsonb_agg(jsonb_build_object('alias',x.alias,'activity',x.activity)),'[]'::jsonb) from (select alias,activity from live order by alias limit 50) x),
 'leaderboards',jsonb_build_object(
 'all',(select coalesce(jsonb_agg(jsonb_build_object('alias',x.alias,'count',x.questions)),'[]'::jsonb) from (select alias,questions from m where questions>0 order by questions desc,alias limit 20)x),
 'week',(select coalesce(jsonb_agg(jsonb_build_object('alias',x.alias,'count',x.week_count)),'[]'::jsonb) from (select alias,week_count from m where week_count>0 order by week_count desc,alias limit 20)x),
 'month',(select coalesce(jsonb_agg(jsonb_build_object('alias',x.alias,'count',x.month_count)),'[]'::jsonb) from (select alias,month_count from m where month_count>0 order by month_count desc,alias limit 20)x)
 ));
$$;
create or replace function majlis_pulse_private.update_self(p_action text,p_alias text default null,p_presence boolean default null,p_questions integer default null,p_folders integer default null,p_week integer default null,p_month integer default null,p_activity text default 'idle')
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); r majlis_pulse_private.members%rowtype; a text:=btrim(coalesce(p_alias,'')); ts timestamptz:=now();
begin
 if u is null or not exists(select 1 from auth.users where id=u) then raise exception 'authentication required' using errcode='42501'; end if;
 if p_action not in ('status','enable','disable','beat') or p_action is null then raise exception 'invalid action' using errcode='22023'; end if;
 if p_activity not in ('idle','writing','library','playing') or p_activity is null then raise exception 'invalid activity' using errcode='22023'; end if;
 if p_questions is not null and (p_questions not between 0 and 1000 or p_folders is null or p_folders not between 0 and 1000 or p_week is null or p_month is null or p_week<0 or p_month<p_week or p_month>p_questions) then raise exception 'invalid counts' using errcode='22023'; end if;
 if p_action='enable' then
  if char_length(a) not between 2 and 24 or a ~ '[[:cntrl:]]' or p_presence is null then raise exception 'invalid display name' using errcode='22023'; end if;
  insert into majlis_pulse_private.members(owner_id,enabled,alias,show_presence,questions,folders,week_count,month_count,activity,seen_at,counts_at,updated_at)
  values(u,true,a,p_presence,coalesce(p_questions,0),coalesce(p_folders,0),coalesce(p_week,0),coalesce(p_month,0),p_activity,case when p_presence then ts end,case when p_questions is not null then ts end,ts)
  on conflict(owner_id) do update set enabled=true,alias=excluded.alias,show_presence=excluded.show_presence,activity=excluded.activity,seen_at=excluded.seen_at,updated_at=ts,
   questions=coalesce(p_questions,members.questions),folders=coalesce(p_folders,members.folders),week_count=coalesce(p_week,members.week_count),month_count=coalesce(p_month,members.month_count),counts_at=case when p_questions is not null then ts else members.counts_at end;
 elsif p_action='disable' then
  -- Disable is explicit and atomic; delayed heartbeats cannot re-enable a member.
  update majlis_pulse_private.members set enabled=false,alias='',show_presence=false,questions=0,folders=0,week_count=0,month_count=0,activity='idle',seen_at=null,counts_at=null,updated_at=ts where owner_id=u;
 elsif p_action='beat' then
  update majlis_pulse_private.members set seen_at=case when show_presence then ts else null end,activity=p_activity,updated_at=ts,
   questions=coalesce(p_questions,questions),folders=coalesce(p_folders,folders),week_count=coalesce(p_week,week_count),month_count=coalesce(p_month,month_count),counts_at=case when p_questions is not null then ts else counts_at end
   where owner_id=u and enabled and updated_at<=ts-interval '20 seconds';
 end if;
 select * into r from majlis_pulse_private.members where owner_id=u;
 return jsonb_build_object('enabled',coalesce(r.enabled,false),'alias',coalesce(r.alias,''),'show_presence',coalesce(r.show_presence,false),'questions',coalesce(r.questions,0),'folders',coalesce(r.folders,0));
end;$$;
-- Exposed functions are invokers; only the narrow private helpers can access raw rows.
revoke all on function majlis_pulse_private.snapshot() from public,anon,authenticated;
revoke all on function majlis_pulse_private.update_self(text,text,boolean,integer,integer,integer,integer,text) from public,anon,authenticated;
grant usage on schema majlis_pulse_private to anon, authenticated;
grant execute on function majlis_pulse_private.snapshot() to anon, authenticated;
grant execute on function majlis_pulse_private.update_self(text,text,boolean,integer,integer,integer,integer,text) to authenticated;
create or replace function public.majlis_pulse_snapshot()
returns jsonb language sql stable security invoker set search_path='' as $$ select majlis_pulse_private.snapshot() $$;
create or replace function public.majlis_pulse_update(p_action text,p_alias text default null,p_presence boolean default null,p_questions integer default null,p_folders integer default null,p_week integer default null,p_month integer default null,p_activity text default 'idle')
returns jsonb language sql security invoker set search_path='' as $$ select majlis_pulse_private.update_self(p_action,p_alias,p_presence,p_questions,p_folders,p_week,p_month,p_activity) $$;
revoke all on function public.majlis_pulse_snapshot() from public,anon,authenticated;
revoke all on function public.majlis_pulse_update(text,text,boolean,integer,integer,integer,integer,text) from public,anon,authenticated;
grant execute on function public.majlis_pulse_snapshot() to anon,authenticated;
grant execute on function public.majlis_pulse_update(text,text,boolean,integer,integer,integer,integer,text) to authenticated;
notify pgrst,'reload schema';
commit;
