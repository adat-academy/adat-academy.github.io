// قاعدة بيانات وهمية بنفس ملفات SQL مال الموقع: يجرب شنو يقدر يسوي الزاير، وشنو ينمنع عنه.
// ما يلمس السيرفر الحقيقي أبداً. (الحقيقي ينفحص بـ haqiqi.js من المتصفح)
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
const REPO = process.argv[2]; let bad = 0, n = 0;
const ok = (t, x, more = '') => { n += 1; if (!x) { bad += 1; console.log(`  خطأ: ${t} ${more}`); } };
const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(`create schema extensions; create schema auth; create role anon; create role authenticated; create role service_role;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('t.uid', true), '')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('t.jwt', true), ''), '{}')::jsonb $$;
grant usage on schema public, extensions, auth to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant all on sequences to anon, authenticated; alter default privileges in schema public grant execute on functions to anon, authenticated;`); // نفس صلاحيات Supabase الأصلية
await db.exec(readFileSync(`${REPO}/supabase.sql`, 'utf8')); await db.exec(readFileSync(`${REPO}/supabase2.sql`, 'utf8'));
const as = async (role, sql, p = [], ip = '1.1.1.1') => {
  await db.query("select set_config('request.headers', $1, false)", [JSON.stringify({ 'cf-connecting-ip': ip })]);
  await db.exec(`set role ${role}`);
  try { return { rows: (await db.query(sql, p)).rows }; } catch (e) { return { err: e.message }; } finally { await db.exec('reset role'); }
};
// بيانات حق زاير ثاني
const A = 'a'.repeat(64), B = 'b'.repeat(64);
await as('anon', 'select sync_save($1, $2)', [A, { v: 2, ct: 'سر' }]);
await as('anon', "select log_visit('11111111-1111-4111-8111-111111111111', 'home', false)");
await db.exec("insert into auth.users values ('22222222-2222-4222-8222-222222222222'), ('33333333-3333-4333-8333-333333333333'); insert into admins values ('22222222-2222-4222-8222-222222222222')");
// 1: ولا جدول مفتوح: لا يقرا ولا يكتب ولا يعدل ولا يمسح
const tables = (await db.query("select tablename, rowsecurity from pg_tables where schemaname = 'public'")).rows;
ok('الجداول موجودة', tables.length === 5, tables.length);
for (const { tablename: t, rowsecurity } of tables) {
  ok(`RLS شغال على ${t}`, rowsecurity);
  const col = (await db.query('select column_name c from information_schema.columns where table_name = $1 and is_identity = \'NO\' limit 1', [t])).rows[0].c;
  for (const r of ['anon', 'authenticated']) for (const q of [`select * from ${t}`, `select count(*) from ${t}`, `insert into ${t} default values`, `update ${t} set ${col} = ${col}`, `delete from ${t}`, `truncate ${t}`]) {
    const x = await as(r, q); ok(`${r}: ${q}`, x.err && /permission denied/.test(x.err), x.err || 'اشتغل');
  }
}
// 2: كل الدوال: بس الأربع المعروفة تنفتح حق الزاير
const fns = (await db.query("select p.oid::regprocedure::text f, p.proname, has_function_privilege('anon', p.oid, 'execute') a from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public'")).rows;
const OPEN = ['log_visit', 'sync_save', 'sync_load', 'sync_delete', 'admin_stats']; // admin_stats ترفض بروحها، تحت
fns.filter((f) => f.a).forEach((f) => ok(`دالة مفتوحة وما نعرفها: ${f.f}`, OPEN.includes(f.proname)));
for (const f of ['client_ip_hash()', "rate_ok('x', 1, interval '1 day')", 'housekeeping()']) { const x = await as('anon', `select ${f}`); ok(`مسكرة: ${f}`, x.err && /permission denied/.test(x.err), x.err); }
ok('الإحصائيات: زاير', (await as('anon', 'select admin_stats(30)')).err);
await db.exec("set t.uid = '33333333-3333-4333-8333-333333333333'"); ok('الإحصائيات: حساب مو أدمن', /not admin/.test((await as('authenticated', 'select admin_stats(30)')).err || ''));
await db.exec("set t.uid = '22222222-2222-4222-8222-222222222222'"); ok('الإحصائيات: أدمن بدون خطوتين', /mfa/.test((await as('authenticated', 'select admin_stats(30)')).err || ''));
await db.exec(`set t.jwt = '{"aal":"aal2"}'`); const st = await as('authenticated', 'select admin_stats(30) s'); ok('الإحصائيات: أدمن بخطوتين', st.rows, st.err); ok('الإحصائيات ما فيها أرقام الأجهزة ولا الأكواد', !/11111111|aaaa/.test(JSON.stringify(st.rows || '')));
await db.exec("reset t.uid; reset t.jwt");
// 3: كل واحد وبياناته
const load = async (k, ip) => ((await as('anon', 'select * from sync_load($1)', [k], ip)).rows || []);
ok('صاحب الكود يقرا', (await load(A)).length === 1); ok('كود غلط ما يقرا شي', (await load(B)).length === 0);
for (const k of ['', null, '%', "' or 1=1 --", A.slice(0, 63), `${A} `, A.toUpperCase(), (await db.query('select key_hash h from sync_state')).rows[0].h]) ok(`تخمين: ${String(k).slice(0, 16)}`, (await load(k)).length === 0);
await as('anon', 'select sync_save($1, $2)', [B, { v: 2, ct: 'غيره' }]); ok('الحفظ بكود ثاني ما يعدل عليه', JSON.stringify((await load(A))[0].data).includes('سر'));
await as('anon', 'select sync_delete($1)', [B]); ok('المسح بكود ثاني ما يمسحه', (await load(A)).length === 1 && (await load(B)).length === 0);
await as('anon', 'select sync_delete($1)', ["' or 1=1 --"]); await as('anon', 'select sync_delete($1)', ['%']); ok('حقن SQL ما يمسح شي', (await load(A)).length === 1);
ok('الكود نفسه مو مخزن', (await db.query('select count(*)::int c from sync_state where key_hash = $1', [A])).rows[0].c === 0);
ok('كود قصير مرفوض', (await as('anon', 'select sync_save($1, $2)', ['abc', {}])).err); ok('ملف ضخم مرفوض', (await as('anon', 'select sync_save($1, $2)', [A, { x: Array.from({ length: 60000 }, () => Math.random()) }])).err);
// 4: الحدود (الزحمة والتخمين)
let i = 0; for (; i < 400; i++) if ((await as('anon', 'select * from sync_load($1)', [`${'c'.repeat(60)}${i}`], '9.9.9.9')).err) break; ok('التخمين يوقف', i <= 300, i);
for (i = 0; i < 90; i++) if ((await as('anon', 'select sync_save($1, $2)', [`${'d'.repeat(60)}${i}`, {}], '8.8.8.8')).err) break; ok('أكواد وايد من نفس المكان توقف', i === 60, i);
for (i = 0; i < 240; i++) await as('anon', `select log_visit('44444444-4444-4444-8444-444444444${String(100 + i)}', 'home', false)`, [], '7.7.7.7');
ok('زوار وهميين يوقفون', (await db.query("select count(*)::int c from visits where visitor::text like '44444444%'")).rows[0].c === 200);
for (const p of ['<script>', "home'; drop table visits;--", 'a'.repeat(41), 'from:ig']) await as('anon', "select log_visit('11111111-1111-4111-8111-111111111111', $1, false)", [p]);
const pages = (await db.query('select distinct page p from visits')).rows.map((x) => x.p); ok('صفحة غريبة ما تنكتب', pages.join() === 'home', pages.join());
await as('anon', "select log_visit('11111111-1111-4111-8111-111111111111', 'from-ig', false)"); ok('عداد الانستقرام ينكتب', (await db.query("select count(*)::int c from visits where page = 'from-ig'")).rows[0].c === 1);
ok('عنوان الإنترنت مو مخزن', (await db.query("select count(*)::int c from rate_hits where ip ~ '[.]'")).rows[0].c === 0);
console.log(`قاعدة البيانات: ${n - bad} من ${n}`); process.exit(bad ? 1 : 0);
