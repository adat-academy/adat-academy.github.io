// ===== Supabase: مزامنة بين الأجهزة بكود سري (بدون حسابات) =====
export const SB_URL = 'https://walixuktutraviixqmdp.supabase.co';
export const SB_KEY = 'sb_publishable_gZGkBtC8905CqS_cNtw2CA_q2RIIYqH';
const NS = 'habits-v2';
const META = `${NS}:syncMeta`;
const BASE = `${NS}:syncBase`; // آخر نسخة اتفق عليها الجهازين، عشان نعرف منو غيّر شنو
const FROM = `${NS}:syncFrom`; // مكتوب داخل النسخة: آخر نسخة شافها الجهاز اللي كتبها
const SKIP = new Set([META, BASE, FROM, `${NS}:theme`, `${NS}:noTrack`, `${NS}:vid`]);
const online = () => typeof window !== 'undefined' && /^https?:$/.test(window.location.protocol);

export const rpc = async (fn, body, token) => {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
        method: 'POST',
        headers: { apikey: SB_KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(body || {}),
    });
    const txt = await r.text();
    const data = txt ? JSON.parse(txt) : null;
    if (!r.ok) { const e = new Error((data && data.message) || `HTTP ${r.status}`); e.status = r.status; throw e; }
    return data;
};

const readMeta = () => { try { return JSON.parse(localStorage.getItem(META)) || null; } catch (e) { return null; } };
const writeMeta = (m) => { try { if (m) localStorage.setItem(META, JSON.stringify(m)); else localStorage.removeItem(META); } catch (e) { /* */ } };
export const syncMeta = readMeta;

const snapshot = () => {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(`${NS}:`) && !SKIP.has(k)) out[k] = localStorage.getItem(k); }
    return out;
};
const applySnapshot = (data) => {
    const del = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(`${NS}:`) && !SKIP.has(k)) del.push(k); }
    del.forEach((k) => localStorage.removeItem(k));
    Object.entries(data || {}).forEach(([k, v]) => { if (k.startsWith(`${NS}:`) && !SKIP.has(k) && typeof v === 'string') localStorage.setItem(k, v); });
};


// ===== تشفير من طرف لطرف: السيرفر ما يشوف الكود ولا البيانات =====
const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
const lookupId = async (code) => hex(await crypto.subtle.digest('SHA-256', enc.encode(`adat-lookup-v2:${code}`)));
const cryptoKey = async (code) => {
    const base = await crypto.subtle.importKey('raw', enc.encode(code), 'HKDF', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('adat-academy'), info: enc.encode('sync-enc-v2') }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
};
const seal = async (code, obj) => {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await cryptoKey(code), enc.encode(JSON.stringify(obj)));
    return { v: 2, iv: b64(iv), ct: b64(ct) };
};
const unseal = async (code, box) => {
    if (!box || box.v !== 2) return box; // نسخة قديمة غير مشفّرة
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, await cryptoKey(code), unb64(box.ct));
    return JSON.parse(new TextDecoder().decode(pt));
};
// يجيب البيانات المشفّرة. الكود نفسه ما يطلع من الجهاز أبداً، اللي يروح للسيرفر بصمته بس
const fetchRemote = async (code) => {
    const rows = await rpc('sync_load', { p_key: await lookupId(code) });
    if (rows && rows.length) { const { [FROM]: from, ...data } = (await unseal(code, rows[0].data)) || {}; return { data, from, at: Date.parse(rows[0].updated_at) }; }
    return null;
};

// كود سهل يتكتب: ٥ مجموعات × ٤ (بدون حروف تتلخبط)
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = () => {
    const a = new Uint8Array(20); crypto.getRandomValues(a);
    const s = Array.from(a, (x) => ALPHA[x % ALPHA.length]).join('');
    return s.match(/.{4}/g).join('-');
};
export const normCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/(.{4})(?=.)/g, '$1-');

let timer = null;
let listeners = [];
export const onSync = (fn) => { listeners.push(fn); return () => { listeners = listeners.filter((x) => x !== fn); }; };
const emit = (s) => listeners.forEach((f) => { try { f(s); } catch (e) { /* */ } });

// ===== الدمج: كل جهاز يحتفظ باللي غيّره، وما أحد يمسح شغل الثاني =====
const J = JSON.stringify, isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const idOf = (x) => (isObj(x) && x.id !== undefined && x.id !== null ? `#${x.id}` : J(x));
const byId = (l) => new Map((Array.isArray(l) ? l : []).map((x) => [idOf(x), x]));
export const merge3 = (b, l, r) => {
    if (J(l) === J(r) || J(r) === J(b)) return l;
    if (J(l) === J(b)) return r;
    if (l === undefined || r === undefined) return l === undefined ? r : l; // واحد مسحه والثاني غيّره: نخليه
    if (isObj(l) && isObj(r)) {
        const o = {}, bb = isObj(b) ? b : {};
        [...new Set([...Object.keys(l), ...Object.keys(r)])].forEach((k) => { const v = merge3(bb[k], l[k], r[k]); if (v !== undefined) o[k] = v; });
        return o;
    }
    if (Array.isArray(l) && Array.isArray(r)) {
        const B = byId(b), L = byId(l), R = byId(r);
        return [...new Set([...L.keys(), ...R.keys()])].map((k) => merge3(B.get(k), L.get(k), R.get(k))).filter((v) => v !== undefined);
    }
    return l; // نفس الخانة تغيرت بالجهازين: اللي بإيده الحين
};
const parse = (v) => { try { return v === undefined ? undefined : JSON.parse(v); } catch (e) { return undefined; } };
export const mergeSnap = (base, local, remote) => {
    const out = {};
    [...new Set([...Object.keys(local), ...Object.keys(remote)])].forEach((k) => { const v = merge3(parse((base || {})[k]), parse(local[k]), parse(remote[k])); if (v !== undefined) out[k] = J(v); });
    return out;
};
// نحتفظ بآخر 4 نسخ اتفقنا عليها. إذا الجهاز الثاني كتب فوقنا وهو ما شاف آخر حفظ لنا، نقارن بالنسخة اللي شافها اهو، فما يضيع شي
const bases = () => { try { const x = JSON.parse(localStorage.getItem(BASE)); return Array.isArray(x) ? x : []; } catch (e) { return []; } };
const readBase = (from) => { const l = bases(), x = from === undefined ? l[0] : l.find((b) => b.at <= from); return (x && x.d) || {}; };
const writeBase = (d, at) => { const l = bases().filter((b) => b.at < at); for (let n = 3; n >= 0; n--) { try { localStorage.setItem(BASE, J([{ at, d }, ...l.slice(0, n)])); return; } catch (e) { localStorage.removeItem(BASE); } } };
// الصفحة المفتوحة تاخذ اليديد وهي مفتوحة. وإذا انمسح شي كامل نفتحها من يديد
const refresh = (was, now) => {
    const keys = [...new Set([...Object.keys(was), ...Object.keys(now)])].filter((k) => was[k] !== now[k]);
    if (!keys.length) return;
    if (keys.some((k) => now[k] === undefined)) { window.location.reload(); return; }
    window.dispatchEvent(new CustomEvent('habit-sync', { detail: keys.map((k) => k.slice(NS.length + 1)) }));
};

let running = null, last = 0, verify = null;
const run = async () => {
    const m = readMeta(); if (!m || !m.key || !online()) return null;
    emit({ state: 'saving' });
    try {
        const r = m.force ? null : await fetchRemote(m.key);
        const started = Date.now(), local = snapshot(), cur = readMeta();
        if (!cur || cur.key !== m.key) return null; // وقّف الحفظ واحنا ننطر
        let next = local;
        if (r && r.at > (cur.pushedAt || 0)) {
            next = mergeSnap(readBase(r.from), local, r.data);
            applySnapshot(next); refresh(local, next);
        }
        let at = r ? r.at : 0;
        if (!r || J(sorted(next)) !== J(sorted(r.data))) {
            at = Date.parse(await rpc('sync_save', { p_key: await lookupId(m.key), p_data: await seal(m.key, r ? { ...next, [FROM]: r.at } : next) }));
            clearTimeout(verify); verify = setTimeout(pushNow, 4000); // نتأكد إن الجهاز الثاني ما كتب فوقنا بنفس اللحظة
        }
        const end = readMeta(); if (!end || end.key !== m.key) return null;
        writeBase(next, at); last = Date.now();
        writeMeta({ key: m.key, pushedAt: at, changedAt: (end.changedAt || 0) >= started ? end.changedAt : 0 });
        emit({ state: 'saved', at });
        return at;
    } catch (e) { emit({ state: 'error' }); return null; }
};
const sorted = (o) => Object.keys(o).sort().map((k) => [k, o[k]]);
export const pushNow = () => {
    if (!running) running = run().then((at) => { running = null; if (at && (readMeta() || {}).changedAt > 0) { clearTimeout(timer); timer = setTimeout(pushNow, 1200); } return at; });
    return running;
};
export const markChanged = () => {
    const m = readMeta(); if (!m || !m.key) return;
    writeMeta({ ...m, changedAt: Date.now() });
    clearTimeout(timer); timer = setTimeout(pushNow, 1200);
};
// «امسح كل بياناتي»: المسح يوصل للنسخة الأونلاين بدون دمج
export const markWiped = () => { const m = readMeta(); if (m && m.key) writeMeta({ ...m, changedAt: Date.now(), force: true }); };

// الكود ما يطلع للزاير إلا بعد ما تنحفظ النسخة فعلاً
export const enableSync = async () => {
    const key = newCode(), data = snapshot();
    const at = Date.parse(await rpc('sync_save', { p_key: await lookupId(key), p_data: await seal(key, data) }));
    writeBase(data, at); writeMeta({ key, pushedAt: at, changedAt: 0 });
    emit({ state: 'saved', at });
    return key;
};
export const linkDevice = async (code) => {
    const key = normCode(code);
    const r = await fetchRemote(key);
    if (!r) { const e = new Error('notfound'); e.notFound = true; throw e; }
    applySnapshot(r.data);
    writeBase(snapshot(), r.at); writeMeta({ key, pushedAt: r.at, changedAt: 0 });
    return r.at;
};
export const disableSync = () => { writeMeta(null); localStorage.removeItem(BASE); };
export const deleteOnline = async () => { const m = readMeta(); if (!m || !m.key) return; await rpc('sync_delete', { p_key: await lookupId(m.key) }); disableSync(); };

if (typeof window !== 'undefined') {
    const wake = () => { const m = readMeta(); if (m && m.key && ((m.changedAt || 0) > 0 || Date.now() - last > 15000)) pushNow(); };
    setTimeout(wake, 300); setInterval(() => { if (document.visibilityState === 'visible') wake(); }, 120000); // جهازه الثاني سجل شي وهالصفحة مفتوحة
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' || ((readMeta() || {}).changedAt || 0) > 0) wake(); });
    window.addEventListener('online', wake);
    // تبويبين بنفس الجهاز: اللي مفتوح من قبل ياخذ اليديد وما يكتب فوقه
    window.addEventListener('storage', (e) => { if (e.key && e.key.startsWith(`${NS}:`) && !SKIP.has(e.key)) window.dispatchEvent(new CustomEvent('habit-sync', { detail: [e.key.slice(NS.length + 1)] })); });
}
