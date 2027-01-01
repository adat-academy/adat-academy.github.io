import React from 'react';
import { store } from './shared.jsx';

// اللي سوا خطته بروحها وما يدري إن فيه دروس. تطلع بنهاية الخطة، وبعاداتي تحت أول عادة
const PAGES = ['index', 'first-law', 'second-law', 'third-law', 'fourth-law', 'advanced-tactics'];
const at = (p) => ({ p, href: p === 'index' ? 'intro.html' : `${p}.html`, done: store.get(`done:${p}`, false) === true, open: store.get(`${p}:active`, null) !== null, steps: (store.get(`${p}:visited`, []) || []).length });
// بدا؟ ووين مكانه: الدرس اللي بنصه، وإذا ما فيه اللي فتحه، وإذا ما فيه أول درس ما خلصه
export const lessonsAt = () => {
    const all = PAGES.map(at), left = all.filter((x) => !x.done), to = left.find((x) => x.steps > 1) || left.find((x) => x.open) || left[0];
    return { started: all.some((x) => x.done || x.open || x.steps > 1), finished: !left.length, href: to ? to.href : '' };
};
export const LessonsCard = ({ ready = false, quit = false, onGo, onClose }) => {
    const { started, finished, href } = lessonsAt();
    if (finished) return null;
    return (
        <aside className="les-card" aria-labelledby="les-t">
            {onClose && <button type="button" className="les-x" onClick={onClose} aria-label="سكّر البطاقة"><i className="fa-solid fa-xmark" aria-hidden="true"></i></button>}
            <h2 id="les-t">خطتك جاهزة. {quit ? 'تبي تكمّل عليها؟' : 'تبي تثبت عليها؟'}</h2>
            <p>6 دروس قصيرة تعلّمك {quit ? 'شلون ما ترجع لها' : 'شلون ما توقف بعد أسبوع'}.{ready ? ' وأجوبتك بتلقاها جاهزة هناك.' : ''}</p>
            <a href={href} onClick={onGo}>{started ? 'كمّل الدرس' : 'ابدأ أول درس'} <i className="fa-solid fa-chevron-left" aria-hidden="true"></i></a>
        </aside>
    );
};
