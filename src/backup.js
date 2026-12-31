// ملف النسخة الاحتياطية: ياي من برا، فما ينكتب منه شي إلا بشكله الصح. أي شي خربان أو غريب ينشال، والباجي يرجع
const NS = 'habits-v2:', NO = /^(syncMeta|syncBase|vid|noTrack|theme)$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/, isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v), str = (v) => typeof v === 'string';
const okDate = (v) => str(v) && DATE.test(v) && !Number.isNaN(Date.parse(`${v}T12:00:00`));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const deep = (v, n = 0) => {
    if (v === null || v === undefined || n > 6) return undefined;
    if (str(v)) return v.slice(0, 4000);
    if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
    if (typeof v === 'boolean') return v;
    if (Array.isArray(v)) return v.slice(0, 3000).map((x) => deep(x, n + 1)).filter((x) => x !== undefined);
    const o = {}; Object.keys(v).slice(0, 5000).forEach((k) => { if (/^(__proto__|constructor|prototype)$/.test(k)) return; const x = deep(v[k], n + 1); if (x !== undefined) o[k] = x; }); return o;
};
const mapObj = (v, f) => { const o = {}; Object.entries(v).forEach(([k, x]) => { const y = f(x, k); if (y !== undefined) o[k] = y; }); return o; };
// كائن بسيط: كلام أو رقم أو قائمة كلام، بدون شي داخل شي
const flat = (v) => mapObj(v, (x) => (isObj(x) ? undefined : Array.isArray(x) ? x.filter((y) => !isObj(y) && !Array.isArray(y)) : x));
const strings = (v, keep = []) => mapObj(v, (x, k) => (keep.includes(k) || str(x) ? x : undefined));
const uid = (x, i) => (str(x.id) || typeof x.id === 'number' ? String(x.id) : `r${i}`);
const habit = (h, i) => {
    if (!isObj(h) || !str(h.name) || !h.name.trim()) return undefined;
    const o = strings(h, ['days', 'lead', 'remAsked', 'stops']);
    o.id = uid(h, i); o.created = okDate(h.created) ? h.created : today();
    o.days = [...new Set((Array.isArray(h.days) ? h.days : []).filter((d) => Number.isInteger(d) && d >= 0 && d < 7))]; if (!o.days.length) o.days = [0, 1, 2, 3, 4, 5, 6];
    if (o.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(o.time)) o.time = '';
    if (typeof o.lead !== 'number') delete o.lead;
    if (o.stops !== undefined) o.stops = (Array.isArray(h.stops) ? h.stops : []).filter((s) => isObj(s) && okDate(s.d)).map((s) => strings(s));
    return o;
};
const bad = (b, i) => {
    if (!isObj(b) || !str(b.name) || !b.name.trim()) return undefined;
    return { ...strings(b), id: uid(b, i), started: okDate(b.started) ? b.started : today(), slips: (Array.isArray(b.slips) ? b.slips : []).filter((s) => isObj(s) && okDate(s.d)).map((s) => ({ ...strings(s), h: Number.isInteger(s.h) && s.h >= 0 && s.h < 24 ? s.h : null })) };
};
const list = (f) => (v) => (Array.isArray(v) ? v.map(f).filter((x) => x !== undefined) : undefined);
const obj = (f) => (v, k) => (isObj(v) ? f(v, k) : undefined);
const type = (t) => (v) => (typeof v === t ? v : undefined); // eslint-disable-line valid-typeof
const RULES = [
    [/^done:|:prayer5$/, type('boolean')],
    [/:(active|temp|loopMax|loopStep)$|^khitta:q$/, type('number')],
    [/:(visited|auto|circle)$/, list((x) => (typeof x === 'number' ? x : undefined))],
    [/^index:(firstHabit|firstStep|system|goal)$|^second-law:(nice|buddy|buddyHow)$|^third-law:(bigGoal|smallGoal)$|^fourth-law:(comeback|recovery|trackerName)$|^advanced-tactics:focus$|^my-habits:(certName|add)$|^summary:activeTab$/, type('string')],
    [/^my-habits:muhTime$/, (v) => (str(v) && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : undefined)],
    [/^my-habits:habits$/, list(habit)],
    [/^my-habits:bad$/, list(bad)],
    [/^my-habits:checks$/, obj((v) => mapObj(v, (c) => (isObj(c) ? mapObj(c, (x, d) => (x === true && okDate(d) ? true : undefined)) : undefined)))],
    [/^my-habits:(muhasaba|weekly)$/, obj((v) => mapObj(v, (x, d) => (isObj(x) && okDate(d) ? flat(x) : undefined)))],
    [/^my-habits:program$/, obj((v) => ({ ...(okDate(v.start) ? { start: v.start } : {}), ...(isObj(v.done) ? { done: flat(v.done) } : {}) }))],
    [/^review$/, obj((v) => mapObj(v, (x) => (isObj(x) && Number.isInteger(x.box) && x.box >= 0 && x.box < 5 && okDate(x.due) ? { box: x.box, due: x.due } : undefined)))],
    [/:quiz$/, obj((v) => mapObj(v, (x, k) => (/^\d+$/.test(k) && Number.isInteger(x) ? x : undefined)))],
    [/^first-law:habits$/, list((h) => (isObj(h) && str(h.text) ? { id: h.id, text: h.text, type: /^[+=-]$/.test(h.type) ? h.type : '' } : undefined))],
    [/^third-law:game$/, obj((v) => ([v.i, v.pos, v.right].every((n) => Number.isInteger(n) && n >= 0 && n < 9) ? { i: v.i, pos: v.pos, right: v.right, ans: v.ans === 0 || v.ans === 1 ? v.ans : null } : undefined))],
    [/^third-law:(easy|invert)$/, obj((v, k) => ({ ...strings(v), ...(/easy$/.test(k) ? { picks: (Array.isArray(v.picks) ? v.picks : []).filter(str) } : { devices: (Array.isArray(v.devices) ? v.devices : []).filter(str) }) }))],
];
// يرجع { data, habits, date } أو null إذا الملف مو نسخة من الموقع
export const readBackup = (text) => {
    let f; try { f = JSON.parse(text); } catch (e) { return null; }
    if (!isObj(f) || f.app !== 'habits-academy' || !isObj(f.data)) return null;
    const data = {};
    Object.entries(f.data).forEach(([k, raw]) => {
        const key = k.slice(NS.length);
        if (!k.startsWith(NS) || !/^[\w-]{1,40}(:[\w-]{1,40})?$/.test(key) || NO.test(key) || !str(raw) || raw.length > 2e6) return;
        let v; try { v = deep(JSON.parse(raw)); } catch (e) { return; }
        const rule = RULES.find(([re]) => re.test(key));
        v = rule ? rule[1](v, key) : isObj(v) ? flat(v) : undefined;
        if (v !== undefined) data[k] = JSON.stringify(v);
    });
    if (!Object.keys(data).length) return null;
    const hs = data[`${NS}my-habits:habits`];
    return { data, habits: hs ? JSON.parse(hs).length : 0, date: str(f.exported) && !Number.isNaN(Date.parse(f.exported)) ? new Date(f.exported) : null };
};
