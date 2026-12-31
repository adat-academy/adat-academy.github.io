// السيرفر الحقيقي: ينلصق بمتصفح مفتوح على الموقع (حوالي 30 طلب، ببيانات تجربة تنمسح بالآخر). ما يقرا بيانات أحد
(async () => {
  const U = 'https://walixuktutraviixqmdp.supabase.co/rest/v1/', H = { apikey: 'sb_publishable_gZGkBtC8905CqS_cNtw2CA_q2RIIYqH', 'Content-Type': 'application/json' }, bad = []; let n = 0;
  const ok = (t, x, m = '') => { n += 1; if (!x) bad.push(`${t} ${m}`); };
  const go = async (p, method = 'GET', body) => { const r = await fetch(U + p, { method, headers: { ...H, Prefer: 'return=minimal' }, body: body && JSON.stringify(body) }); return { s: r.status, t: (await r.text()).slice(0, 120) }; };
  for (const t of ['visits', 'sync_state', 'admins', 'app_secrets', 'rate_hits']) { // كلها لازم تنرفض من الباب، فما يوصلنا ولا صف
    const g = await go(`${t}?limit=0`); ok(`قراية ${t}`, g.s === 401 || g.s === 403, g.s);
    const none = { visits: 'id=eq.-1', sync_state: 'key_hash=eq.none', admins: 'user_id=eq.00000000-0000-4000-8000-000000000000', app_secrets: 'k=eq.none', rate_hits: 'bucket=eq.none' }[t]; // حتى لو كان مفتوح ما يلمس شي
    for (const m of ['PATCH', 'DELETE']) { const r = await go(`${t}?${none}`, m, m === 'PATCH' ? {} : undefined); ok(`${m} ${t}`, r.s === 401 || r.s === 403, r.s); }
  }
  for (const [f, b] of [['client_ip_hash', {}], ['rate_ok', { p_bucket: 'x', p_limit: 1, p_window: '1 day' }], ['admin_stats', { p_days: 1 }]]) { const r = await go(`rpc/${f}`, 'POST', b); ok(`دالة ${f}`, r.s >= 400, r.s); }
  const id = () => `tajruba-${crypto.randomUUID()}-${crypto.randomUUID()}`, A = id(), B = id();
  ok('حفظ', (await go('rpc/sync_save', 'POST', { p_key: A, p_data: { t: 'tajruba' } })).s === 200);
  ok('كود ثاني ما يقرا', (await go('rpc/sync_load', 'POST', { p_key: B })).t === '[]');
  await go('rpc/sync_delete', 'POST', { p_key: B }); ok('كود ثاني ما يمسح', (await go('rpc/sync_load', 'POST', { p_key: A })).t.includes('tajruba'));
  await go('rpc/sync_delete', 'POST', { p_key: A }); ok('التجربة انمسحت', (await go('rpc/sync_load', 'POST', { p_key: A })).t === '[]');
  return `السيرفر الحقيقي: ${n - bad.length} من ${n} ${bad.join(' | ')}`;
})()
