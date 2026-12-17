create extension if not exists pgcrypto with schema extensions;

create table if not exists public.visits (
  id bigint generated always as identity primary key,
  visitor uuid not null,
  page text not null,
  standalone boolean not null default false,
  at timestamptz not null default now()
);
create index if not exists visits_at_idx on public.visits (at);
create index if not exists visits_visitor_idx on public.visits (visitor, at);
alter table public.visits enable row level security;

create table if not exists public.sync_state (
  key_hash text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.sync_state enable row level security;

create table if not exists public.admins (
  user_id uuid primary key references auth.users on delete cascade
);
alter table public.admins enable row level security;

revoke all on public.visits, public.sync_state, public.admins from anon, authenticated;

create or replace function public.log_visit(p_visitor uuid, p_page text, p_standalone boolean default false)
returns void language plpgsql security definer set search_path = public as $fn$
begin
  if p_visitor is null or p_page is null or length(p_page) > 60 then return; end if;
  if exists (select 1 from visits where visitor = p_visitor and page = p_page and at > now() - interval '30 seconds') then return; end if;
  insert into visits (visitor, page, standalone) values (p_visitor, p_page, coalesce(p_standalone, false));
end $fn$;

create or replace function public.sync_save(p_key text, p_data jsonb)
returns timestamptz language plpgsql security definer set search_path = public, extensions as $fn$
declare t timestamptz;
begin
  if p_key is null or length(p_key) < 16 or length(p_key) > 100 or pg_column_size(p_data) > 600000 then
    raise exception 'invalid';
  end if;
  insert into sync_state (key_hash, data, updated_at)
  values (encode(digest(p_key, 'sha256'), 'hex'), p_data, now())
  on conflict (key_hash) do update set data = excluded.data, updated_at = now()
  returning updated_at into t;
  return t;
end $fn$;

create or replace function public.sync_load(p_key text)
returns table (data jsonb, updated_at timestamptz) language sql security definer set search_path = public, extensions as $fn$
  select s.data, s.updated_at from sync_state s where s.key_hash = encode(digest(p_key, 'sha256'), 'hex');
$fn$;

create or replace function public.admin_stats(p_days int default 30)
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare r jsonb;
begin
  if not exists (select 1 from admins where user_id = auth.uid()) then raise exception 'not admin'; end if;
  with v as (
    select visitor, page, standalone, at, (at at time zone 'Asia/Kuwait')::date as d,
           at - lag(at) over (partition by visitor order by at) as gap
    from visits
  ), today as (select (now() at time zone 'Asia/Kuwait')::date as d)
  select jsonb_build_object(
    'total_visitors', (select count(distinct visitor) from v),
    'total_views', (select count(*) from v),
    'total_sessions', (select count(*) from v where gap is null or gap > interval '30 minutes'),
    'today_visitors', (select count(distinct visitor) from v, today where v.d = today.d),
    'today_sessions', (select count(*) from v, today where v.d = today.d and (gap is null or gap > interval '30 minutes')),
    'app_users', (select count(distinct visitor) from v where standalone),
    'daily', (select coalesce(jsonb_agg(x order by x->>'d'), '[]'::jsonb) from (
        select jsonb_build_object('d', d, 'visitors', count(distinct visitor), 'sessions', count(*) filter (where gap is null or gap > interval '30 minutes'), 'views', count(*)) as x
        from v where at > now() - make_interval(days => p_days) group by d) q),
    'pages', (select coalesce(jsonb_agg(x order by (x->>'views')::int desc), '[]'::jsonb) from (
        select jsonb_build_object('page', page, 'views', count(*), 'visitors', count(distinct visitor)) as x
        from v where at > now() - make_interval(days => p_days) group by page) q),
    'visitors', (select coalesce(jsonb_agg(x order by x->>'last' desc), '[]'::jsonb) from (
        select jsonb_build_object(
          'id', left(visitor::text, 6),
          'first', min(at), 'last', max(at),
          'days', count(distinct d),
          'sessions', count(*) filter (where gap is null or gap > interval '30 minutes'),
          'views', count(*),
          'today', count(*) filter (where (gap is null or gap > interval '30 minutes') and d = (select d from today)),
          'per_day', round((count(*) filter (where gap is null or gap > interval '30 minutes'))::numeric / greatest(count(distinct d), 1), 1),
          'app', bool_or(standalone)
        ) as x
        from v group by visitor order by max(at) desc limit 500) q)
  ) into r;
  return r;
end $fn$;

revoke execute on function public.log_visit(uuid, text, boolean), public.sync_save(text, jsonb), public.sync_load(text), public.admin_stats(int) from public;
grant execute on function public.log_visit(uuid, text, boolean), public.sync_save(text, jsonb), public.sync_load(text) to anon, authenticated;
grant execute on function public.admin_stats(int) to authenticated;
