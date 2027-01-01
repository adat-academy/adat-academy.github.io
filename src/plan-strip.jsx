import React, { useEffect, useState } from 'react';
import { store, seen } from './shared.jsx';

// اللي سوا خطته بـ«خطة بدقيقة» وطلع قبل لا يسجلها: نقول له إنها محفوظة ونوديه لها
const S = (v) => (typeof v === 'string' ? v.trim() : '');
const O = (k) => { const v = store.get(k, {}); return v && typeof v === 'object' ? v : {}; };
const KINDS = {
    good: { draft: 'khitta:draft', q: 'khitta:q', href: 'khitta.html', rest: ['time', 'place', 'stack', 'tiny', 'gift'] },
    bad: { draft: 'khitta:quit', q: 'khitta:qq', href: 'khitta.html#tark', rest: ['hide', 'lose', 'hard', 'swap'] },
};
// الصفحة تعبي العادة بروحها من الدروس أول ما تنفتح. هذي مو خطة، لين يجاوب على سؤال ويمشي
const isMine = (kind, d, name) => {
    if (Number(store.get(KINDS[kind].q, 0)) > 0) return true;
    const own = kind === 'bad' || seen(S(O('first-law:intention').action) || S(store.get('index:firstHabit', ''))) !== name;
    return own && KINDS[kind].rest.some((k) => S(d[k]));
};
const waiting = (kind, mine) => {
    const d = O(KINDS[kind].draft), name = seen(S(d.habit));
    if (!name || O('khitta:off')[kind] === name || !isMine(kind, d, name)) return null;
    return (Array.isArray(mine) ? mine : []).some((h) => h && seen(S(h.name)) === name) ? null : { kind, name, href: KINDS[kind].href };
};
// سكره: ما يرجع حق نفس الخطة. وإذا بدا خطة من يديد، name فاضي ويرجع عادي
export const planOff = (kind, name = '') => { const o = O('khitta:off'); if (name || o[kind]) store.set('khitta:off', { ...o, [kind]: name }); };
// شريط واحد بس، حتى لو عنده خطتين: اللي يبنيها أول، وبصفحة «أتركها» اللي يتركها أول
export const usePlanStrip = (habits, bads, badFirst = false) => {
    const [closed, setClosed] = useState(false), [, again] = useState(0);
    useEffect(() => { const f = (e) => e.persisted && again((n) => n + 1); window.addEventListener('pageshow', f); return () => window.removeEventListener('pageshow', f); }, []);
    if (closed) return null;
    const all = [waiting('good', habits), waiting('bad', bads)], plan = (badFirst ? all.reverse() : all).find(Boolean);
    return plan ? { ...plan, close: () => { planOff(plan.kind, plan.name); setClosed(true); } } : null;
};
export const PlanStrip = ({ plan }) => plan && (
    <aside className="pl-strip" aria-label="خطة ما سجلتها">
        <p>عندك خطة ما سجلتها: <b><bdi>{plan.name}</bdi></b></p>
        <a href={plan.href}>كمّلها</a>
        <button type="button" onClick={plan.close} aria-label="سكّر الشريط"><i className="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </aside>
);
