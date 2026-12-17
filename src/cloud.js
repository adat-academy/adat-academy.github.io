// ===== Supabase: مزامنة بين الأجهزة بكود سري (بدون حسابات) =====
export const SB_URL = 'https://walixuktutraviixqmdp.supabase.co';
export const SB_KEY = 'sb_publishable_gZGkBtC8905CqS_cNtw2CA_q2RIIYqH';
const NS = 'habits-v2';
const META = `${NS}:syncMeta`;
const SKIP = new Set([META, `${NS}:theme`, `${NS}:noTrack`]);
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
// يجيب البيانات؛ وإذا لقاها بالشكل القديم (غير مشفّر) يحولها للمشفّر ويمسح القديم
const fetchRemote = async (code) => {
    const rows = await rpc('sync_load', { p_key: await lookupId(code) });
    if (rows && rows.length) return { data: await unseal(code, rows[0].data), at: Date.parse(rows[0].updated_at) };
    const old = await rpc('sync_load', { p_key: code });
    if (old && old.length) {
        const data = old[0].data;
        const ts = await rpc('sync_save', { p_key: await lookupId(code), p_data: await seal(code, data) });
        await rpc('sync_delete', { p_key: code }).catch(() => {});
        return { data, at: Date.parse(ts) };
    }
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

export const pushNow = async () => {
    const m = readMeta(); if (!m || !m.key || !online()) return null;
    emit({ state: 'saving' });
    const started = Date.now();
    try {
        const ts = await rpc('sync_save', { p_key: await lookupId(m.key), p_data: await seal(m.key, snapshot()) });
        const t = Date.parse(ts);
        const cur = readMeta() || m;
        writeMeta({ ...cur, pushedAt: t, changedAt: (cur.changedAt || 0) > started ? cur.changedAt : 0 });
        emit({ state: 'saved', at: t });
        return t;
    } catch (e) { emit({ state: 'error' }); return null; }
};
export const markChanged = () => {
    const m = readMeta(); if (!m || !m.key) return;
    writeMeta({ ...m, changedAt: Date.now() });
    clearTimeout(timer); timer = setTimeout(pushNow, 2500);
};

export const enableSync = async () => {
    const key = newCode();
    writeMeta({ key, pushedAt: 0, changedAt: Date.now() });
    const t = await pushNow();
    if (!t) { writeMeta(null); throw new Error('push failed'); }
    return key;
};
export const linkDevice = async (code) => {
    const key = normCode(code);
    const r = await fetchRemote(key);
    if (!r) { const e = new Error('notfound'); e.notFound = true; throw e; }
    applySnapshot(r.data);
    writeMeta({ key, pushedAt: r.at, changedAt: 0 });
    return r.at;
};
export const disableSync = () => writeMeta(null);

// أول ما تنفتح أي صفحة: إذا فيه نسخة أحدث بالسحابة نجيبها
export const pullOnLoad = async () => {
    const m = readMeta(); if (!m || !m.key || !online()) return;
    try {
        const r = await fetchRemote(m.key);
        if (!r) { await pushNow(); return; }
        const pushed = m.pushedAt || 0, changed = m.changedAt || 0;
        if (changed > 0) {
            await pushNow(); // عندك تغييرات ما انرفعت: نرفعها
        } else if (r.at > pushed) {
            if (sessionStorage.getItem('habits-sync-reloaded') === String(r.at)) return;
            applySnapshot(r.data);
            writeMeta({ ...m, pushedAt: r.at, changedAt: 0 });
            sessionStorage.setItem('habits-sync-reloaded', String(r.at));
            window.location.reload();
        } else emit({ state: 'saved', at: pushed });
    } catch (e) { emit({ state: 'error' }); }
};
if (typeof window !== 'undefined') {
    setTimeout(pullOnLoad, 300);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { const m = readMeta(); if (m && m.key && (m.changedAt || 0) > 0) pushNow(); } });
}
