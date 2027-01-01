import React, { useEffect } from 'react';

// قالب الخطوة اليديد: عنوان، فكرة، رسمة، تطبيق، حديث، الياي. كل قانون بلونه.
export const Step = ({ law, title, idea, art, more, onEnter, onLeave, children }) => {
    useEffect(() => { if (onEnter) onEnter(); return () => { if (onLeave) onLeave(); }; }, []);
    return (
        <article className={`lx lx-${law}`}>
            <section className="lx-hero"><header><h2>{title}</h2>{idea && <p>{idea}</p>}</header>{art && <div className="lx-art">{art}</div>}{more}</section>
            {children}
        </article>
    );
};
export const Try = ({ title = 'طبّقها على عادتك', children }) => <section className="lx-try"><h3>{title}</h3>{children}</section>;
// نص واحد، أو روايات منفصلة: [[النص، رقمه]، ...]
export const Saying = ({ text, by, src, full, children }) => (
    <figure className="lx-say">
        {Array.isArray(text) ? text.map(([t, n]) => <blockquote key={n}>{t} <small className="lx-num">{n}</small></blockquote>) : <blockquote>{text}</blockquote>}
        <figcaption>{by}<span>{src}</span></figcaption>
        <details><summary>{full ? 'الحديث كامل وشرحه' : 'شنو يعني؟'}</summary>{full && <blockquote className="lx-full">{full}</blockquote>}<p>{children}</p></details>
    </figure>
);
// إضافة اختيارية: مسكرة لين يضغطها، عشان الخطوة ما تطول
export const Extra = ({ title, done, children }) => (
    <details className="lx-try lx-ex">
        <summary><span><b>{title}</b><small>{done || 'إضافة اختيارية'}</small></span><i className="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
        {children}
    </details>
);
export const Coming = ({ children }) => <p className="lx-next"><b>الياي</b>{children}</p>;
export const Chips = ({ items, value, onPick }) => <div className="lx-chips">{items.map(([label, v]) => <button key={label} type="button" aria-pressed={value === v} onClick={() => onPick(v, label)}>{label}</button>)}</div>;
export const MoreSayings = ({ label, children }) => <details className="lx-more"><summary>{label}</summary>{children}</details>;

// خطة الدرس: كل صف [أيقونة، اسم، جملة، رقم الخطوة]، والناقص يوديه مكانه
export const Plan = ({ rows, goTo }) => (
    <ol className="pl">
        {rows.map(([ic, name, v, to], i) => (
            <li key={name} style={{ '--d': `${i * 0.16}s` }} data-on={v ? '' : undefined}>
                <button type="button" onClick={() => goTo(to)} aria-label={`${name}: ${v ? `${v} عدّلها` : 'كمّلها'}`}>
                    <span className="pl-i"><i className={`fa-solid ${ic}`} aria-hidden="true"></i></span>
                    <span className="pl-t"><small>{name}</small><b>{v || 'كمّلها'}</b></span>
                    <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true"></i>
                </button>
            </li>
        ))}
    </ol>
);
