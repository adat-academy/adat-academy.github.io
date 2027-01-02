-- ===== أسرار داخلية (ملح لتشفير عناوين IP) =====
create table if not exists public.app_secrets (k text primary key, v text not null);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated;
insert into public.app_secrets (k, v) values ('ip_salt', encode(extensions.gen_random_bytes(24), 'hex')) on conflict (k) do nothing;

-- ===== سجل الطلبات للحد منها (IP مشفّر، ينمسح بعد يومين) =====
create table if not exists public.rate_hits (bucket text not null, ip text not null, at timestamptz not null default now());
create index if not exists rate_hits_idx on public.rate_hits (bucket, ip, at);
alter table public.rate_hits enable row level security;
revoke all on public.rate_hits from anon, authenticated;

create or replace function public.client_ip_hash()
returns text language plpgsql security definer set search_path = public, extensions as $fn$
declare h json; v_ip text;
begin
  begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
  v_ip := coalesce(nullif(h->>'cf-connecting-ip', ''), nullif(trim(split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1)), ''), 'unknown');
  return encode(digest(v_ip || (select v from app_secrets where k = 'ip_salt'), 'sha256'), 'hex');
end $fn$;

create or replace function public.rate_ok(p_bucket text, p_limit int, p_window interval)
returns boolean language plpgsql security definer set search_path = public as $fn$
declare v_ip text := client_ip_hash(); n int;
begin
  select count(*) into n from rate_hits r where r.bucket = p_bucket and r.ip = v_ip and r.at > now() - p_window;
  if n >= p_limit then return false; end if;
  insert into rate_hits (bucket, ip) values (p_bucket, v_ip);
  return true;
end $fn$;

create or replace function public.housekeeping()
returns void language plpgsql security definer set search_path = public as $fn$
begin
  delete from rate_hits where at < now() - interval '2 days';
  delete from visits where at < now() - interval '400 days';
  delete from sync_state where updated_at < now() - interval '400 days';
end $fn$;

-- ===== تسجيل الزيارة مع حدود =====
create or replace function public.log_visit(p_visitor uuid, p_page text, p_standalone boolean default false)
returns void language plpgsql security definer set search_path = public as $fn$
begin
  if p_visitor is null or p_page is null or length(p_page) > 40 or p_page !~ '^[a-z-]+$' then return; end if;
  if random() < 0.01 then perform housekeeping(); end if;
  if exists (select 1 from visits where visitor = p_visitor and page = p_page and at > now() - interval '30 seconds') then return; end if;
  if not exists (select 1 from visits where visitor = p_visitor) and not rate_ok('new_visitor', 200, interval '1 day') then return; end if;
  if not rate_ok('visit', 300, interval '1 hour') then return; end if;
  if (select count(*) from visits where at > now() - interval '1 day') > 50000 then return; end if;
  insert into visits (visitor, page, standalone) values (p_visitor, p_page, coalesce(p_standalone, false));
end $fn$;

-- ===== المزامنة (البيانات توصل مشفّرة من الجهاز) =====
create or replace function public.sync_save(p_key text, p_data jsonb)
returns timestamptz language plpgsql security definer set search_path = public, extensions as $fn$
declare t timestamptz; h text;
begin
  if p_key is null or length(p_key) < 16 or length(p_key) > 100 or pg_column_size(p_data) > 400000 then raise exception 'invalid'; end if;
  h := encode(digest(p_key, 'sha256'), 'hex');
  if not exists (select 1 from sync_state where key_hash = h) then
    if not rate_ok('sync_new', 60, interval '1 day') then raise exception 'rate limited'; end if;
    if (select count(*) from sync_state) > 20000 then raise exception 'storage full'; end if;
  end if;
  if not rate_ok('sync_write', 240, interval '1 hour') then raise exception 'rate limited'; end if;
  insert into sync_state (key_hash, data, updated_at) values (h, p_data, now())
  on conflict (key_hash) do update set data = excluded.data, updated_at = now()
  returning updated_at into t;
  return t;
end $fn$;

create or replace function public.sync_load(p_key text)
returns table (data jsonb, updated_at timestamptz) language plpgsql security definer set search_path = public, extensions as $fn$
begin
  if not rate_ok('sync_load', 300, interval '1 hour') then raise exception 'rate limited'; end if;
  return query select s.data, s.updated_at from sync_state s where s.key_hash = encode(digest(p_key, 'sha256'), 'hex');
end $fn$;

create or replace function public.sync_delete(p_key text)
returns void language plpgsql security definer set search_path = public, extensions as $fn$
begin
  if not rate_ok('sync_write', 240, interval '1 hour') then raise exception 'rate limited'; end if;
  delete from sync_state where key_hash = encode(digest(p_key, 'sha256'), 'hex');
end $fn$;

-- ===== الإحصائيات: لازم أدمن + تحقق بخطوتين =====
do $do$
declare src text;
begin
  select pg_get_functiondef('public.admin_stats(int)'::regprocedure) into src;
  if position('mfa required' in src) = 0 then
    src := replace(src, 'if not exists (select 1 from admins where user_id = auth.uid()) then raise exception ''not admin''; end if;',
      'if not exists (select 1 from admins where user_id = auth.uid()) then raise exception ''not admin''; end if;' || chr(10) ||
      '  if coalesce(auth.jwt()->>''aal'', ''aal1'') <> ''aal2'' then raise exception ''mfa required''; end if;');
    execute src;
  end if;
end $do$;

revoke execute on function public.client_ip_hash(), public.rate_ok(text, int, interval), public.housekeeping() from public, anon, authenticated;
revoke execute on function public.log_visit(uuid, text, boolean), public.sync_save(text, jsonb), public.sync_load(text), public.sync_delete(text), public.admin_stats(int) from public;
grant execute on function public.log_visit(uuid, text, boolean), public.sync_save(text, jsonb), public.sync_load(text), public.sync_delete(text) to anon, authenticated;
grant execute on function public.admin_stats(int) to authenticated;

select 'ok' as status, (select count(*) from app_secrets) as secrets,
  position('mfa required' in pg_get_functiondef('public.admin_stats(int)'::regprocedure)) > 0 as admin_needs_mfa;
