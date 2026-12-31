// ملف النسخة الاحتياطية: خربان، غريب، فيه كود، أو متلاعب فيه. ما ينكتب منه إلا بشكله الصح
import { readFileSync } from 'node:fs';
const REPO = process.argv[2]; let bad = 0, n = 0;
const ok = (t, x, more = '') => { n += 1; if (!x) { bad += 1; console.log(`  خطأ: ${t} ${more}`); } };
const mod = (f) => import(`data:text/javascript;base64,${Buffer.from(readFileSync(`${REPO}/src/${f}`, 'utf8')).toString('base64')}`);
const { readBackup } = await mod('backup.js'), P = 'habits-v2:';
const file = (data) => JSON.stringify({ app: 'habits-academy', exported: '2026-12-31T10:00:00Z', data: Object.fromEntries(Object.entries(data).map(([k, v]) => [P + k, typeof v === 'string' && v.startsWith('RAW') ? v.slice(3) : JSON.stringify(v)])) });
// 1: مو نسخة من الموقع => ينرفض كله
for (const t of ['', '{', 'null', '[]', '1', '"x"', '{}', '<html>', '{"app":"x","data":{}}', '{"app":"habits-academy"}', '{"app":"habits-academy","data":[]}', '{"app":"habits-academy","data":{"evil":"1"}}', '\u0000\u0001']) ok(`ينرفض: ${t.slice(0, 30)}`, readBackup(t) === null);
// 2: النسخة الصح ترجع مثل ما هي
const good = JSON.parse(readFileSync(`${REPO}/tools/checks/fixture-finished.json`, 'utf8')), g = Object.fromEntries(Object.entries(good.data || good).map(([k, v]) => [k.startsWith(P) ? k : P + k, typeof v === 'string' && k.startsWith(P) ? v : JSON.stringify(v)]));
const back = readBackup(JSON.stringify({ app: 'habits-academy', data: g }));
const norm = (x) => JSON.stringify(x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
Object.keys(g).filter((k) => !/syncMeta|syncBase|:vid|noTrack|theme|zz$/.test(k)).forEach((k) => ok(`نفس الشي: ${k}`, back && back.data[k] && norm(JSON.parse(back.data[k])) === norm(JSON.parse(g[k])), back && `${String(back.data[k]).slice(0, 120)}  بدال  ${g[k].slice(0, 120)}`));
// 3: ما يقدر يغير كود الحفظ ولا يكتب برا
const r1 = readBackup(file({ syncMeta: { key: 'EVIL' }, syncBase: {}, vid: 'x', noTrack: true, 'index:firstHabit': 'أقرا', '../x': 1, 'a b': 1 }));
ok('كود الحفظ ما ينكتب', Object.keys(r1.data).join() === `${P}index:firstHabit`, Object.keys(r1.data).join());
// 4: أشكال غلط
const junk = [null, 1, 'x', [], {}, [null], [1], [[]], [{}], { a: null }, { a: { b: 1 } }, true, 'RAW{', 'RAWundefined', 'RAW{"__proto__":{"x":1}}', '<img src=x onerror=alert(1)>', { constructor: { prototype: { y: 1 } } }, 1e308, -1, [{ id: {}, name: {} }], [{ name: 'x', days: 'كل', created: 'امس', time: '99:99', slips: 5 }]];
const keys = [...new Set([...Object.keys(g).map((k) => k.slice(P.length)), 'my-habits:habits', 'my-habits:bad', 'my-habits:checks', 'my-habits:muhasaba', 'my-habits:program', 'review', 'third-law:game', 'first-law:quiz'])];
keys.forEach((k) => junk.forEach((j) => { let x; try { x = readBackup(file({ [k]: j, 'index:goal': 'هدف' })); } catch (e) { ok(`يطيح: ${k} ${JSON.stringify(j)}`, false, e.message); return; } ok('الباجي يرجع', x && x.data[`${P}index:goal`] === '"هدف"', k); if (/habits:(habits|bad)$/.test(k) && x.data[P + k]) JSON.parse(x.data[P + k]).forEach((h) => ok('عادة بشكلها الصح', typeof h.name === 'string' && typeof h.id === 'string' && /^\d{4}-\d\d-\d\d$/.test(k.endsWith('bad') ? h.started : h.created))); }));
ok('ما يلوث __proto__', ({}).x === undefined && ({}).y === undefined);
const deep = `{"app":"habits-academy","data":{"${P}review":${JSON.stringify('['.repeat(20000) + ']'.repeat(20000))},"${P}index:goal":"\\"ه\\""}}`; let d; try { d = readBackup(deep); } catch (e) { d = null; } ok('تداخل عميق', d && Object.keys(d.data).length === 1);
// 5: الكود السري
const src = readFileSync(`${REPO}/src/cloud.js`, 'utf8'), ALPHA = /const ALPHA = '([A-Z0-9]+)'/.exec(src)[1];
const newCode = new Function('crypto', `const ALPHA='${ALPHA}'; return ${/export const newCode = (\(\) => \{[\s\S]*?\n\});/.exec(src)[1]}`)(globalThis.crypto);
const S = new Set(), freq = {}; for (let i = 0; i < 200000; i++) { const c = newCode(); S.add(c); if (i < 20000) for (const x of c.replace(/-/g, '')) freq[x] = (freq[x] || 0) + 1; }
const tot = Object.values(freq).reduce((a, b) => a + b, 0), H = -Object.values(freq).reduce((a, c) => a + (c / tot) * Math.log2(c / tot), 0) * 20;
ok('ولا كود تكرر من 200 ألف', S.size === 200000); ok('شكل الكود', /^([A-Z0-9]{4}-){4}[A-Z0-9]{4}$/.test([...S][0])); ok('أكثر من 95 بت عشوائية', H > 95, H.toFixed(1)); ok('العشوائية من crypto', /crypto\.getRandomValues/.test(src) && !/Math\.random/.test(src));
console.log(`ملف النسخة والكود: ${n - bad} من ${n} (عشوائية الكود ${H.toFixed(0)} بت)`); process.exit(bad ? 1 : 0);
