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
export const Saying = ({ text, by, src, full, children }) => (
    <figure className="lx-say">
        <blockquote>{text}</blockquote>
        <figcaption>{by}<span>{src}</span></figcaption>
        <details><summary>{full ? 'الحديث كامل وشرحه' : 'شنو يعني؟'}</summary>{full && <blockquote className="lx-full">{full}</blockquote>}<p>{children}</p></details>
    </figure>
);
export const Coming = ({ children }) => <p className="lx-next"><b>الياي</b>{children}</p>;
export const Chips = ({ items, value, onPick }) => <div className="lx-chips">{items.map(([label, v]) => <button key={label} type="button" aria-pressed={value === v} onClick={() => onPick(v, label)}>{label}</button>)}</div>;
export const MoreSayings = ({ label, children }) => <details className="lx-more"><summary>{label}</summary>{children}</details>;
