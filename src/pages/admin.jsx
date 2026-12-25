import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { SB_URL, SB_KEY, rpc } from '../cloud.js';

const SKEY = 'adat-admin-session';
const auth = async (body, grant) => {
    const r = await fetch(`${SB_URL}/auth/v1/token?grant_type=${grant}`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error_description || d.msg || d.error || 'login failed');
    return d;
};
const saveSess = (d) => { const s = { access: d.access_token, refresh: d.refresh_token, exp: Date.now() + (d.expires_in - 60) * 1000, email: d.user && d.user.email }; localStorage.setItem(SKEY, JSON.stringify(s)); return s; };
const loadSess = () => { try { return JSON.parse(localStorage.getItem(SKEY)); } catch (e) { return null; } };
const fresh = async (s) => (s && s.exp > Date.now() ? s : s && s.refresh ? saveSess(await auth({ refresh_token: s.refresh }, 'refresh_token')) : null);

const api = async (path, method, token, body) => {
    const r = await fetch(`${SB_URL}/auth/v1/${path}`, { method, headers: { apikey: SB_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); const d = t ? JSON.parse(t) : {};
    if (!r.ok) throw new Error(d.msg || d.message || d.error_description || d.error || `HTTP ${r.status}`);
    return d;
};
const aalOf = (tok) => { try { return JSON.parse(atob(tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).aal; } catch (e) { return 'aal1'; } };

// ===== التحقق بخطوتين (تطبيق Authenticator) =====
const Mfa = ({ sess, onDone, onCancel }) => {
    const [stage, setStage] = useState('loading'); // enroll | verify
    const [factor, setFactor] = useState(null);
    const [qr, setQr] = useState(null);
    const [code, setCode] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);
    useEffect(() => { (async () => {
        try {
            const u = await api('user', 'GET', sess.access);
            const fs = (u.factors || []).filter((f) => f.factor_type === 'totp');
            const ok = fs.find((f) => f.status === 'verified');
            if (ok) { setFactor(ok.id); setStage('verify'); return; }
            for (const f of fs) await api(`factors/${f.id}`, 'DELETE', sess.access).catch(() => {});
            const e = await api('factors', 'POST', sess.access, { factor_type: 'totp', friendly_name: `admin-${Date.now()}`, issuer: 'Adat Academy' });
            setFactor(e.id); setQr(e.totp); setStage('enroll');
        } catch (x) { setErr(x.message); setStage('error'); }
    })(); }, []);
    const verify = async (e) => {
        e.preventDefault(); setBusy(true); setErr('');
        try {
            const ch = await api(`factors/${factor}/challenge`, 'POST', sess.access, {});
            const d = await api(`factors/${factor}/verify`, 'POST', sess.access, { challenge_id: ch.id, code: code.replace(/\D/g, '') });
            onDone(saveSess(d));
        } catch (x) { setErr('الكود غلط أو انتهى وقته. جرّب الكود اللي بعده.'); setCode(''); }
        setBusy(false);
    };
    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <form onSubmit={verify} className="bg-white rounded-3xl shadow-xl p-6 md:p-8 w-full max-w-sm space-y-4">
                <h1 className="text-2xl font-black text-slate-800">🔐 التحقق بخطوتين</h1>
                {stage === 'loading' && <p className="text-slate-500 font-bold">لحظة…</p>}
                {stage === 'enroll' && qr && (<>
                    <p className="text-sm text-slate-600 font-medium leading-relaxed">أول مرة بس: افتح تطبيق <strong>Google Authenticator</strong> أو <strong>Microsoft Authenticator</strong> (أو كلمات السر بالآيفون)، وصوّر هالكود. بعدها اكتب الأرقام الست اللي تطلع لك.</p>
                    <img src={qr.qr_code} alt="رمز QR للتحقق بخطوتين" className="mx-auto w-48 h-48 bg-white p-2 rounded-xl border" />
                    <details className="text-xs text-slate-500"><summary className="cursor-pointer font-bold">ما تقدر تصوّر؟ اكتب المفتاح يدوي</summary><p dir="ltr" className="font-mono break-all mt-2 select-all">{qr.secret}</p></details>
                    {/iPhone|iPad|Mac/.test(navigator.userAgent) && qr.uri && <a href={qr.uri} className="block text-center text-sm font-bold text-indigo-600 underline">أو اضغط هني عشان تضيفه بجهازك مباشرة</a>}
                </>)}
                {stage === 'verify' && <p className="text-sm text-slate-600 font-medium">اكتب الكود اللي بتطبيق التحقق (Authenticator).</p>}
                {(stage === 'enroll' || stage === 'verify') && (<>
                    <input dir="ltr" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="123456" className="w-full p-3 rounded-xl border-2 border-slate-200 focus:border-indigo-500 outline-none font-mono font-black text-2xl text-center tracking-[0.4em]" aria-label="كود التحقق" />
                    <button type="submit" disabled={busy || code.length !== 6} className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black py-3.5 rounded-xl">{busy ? 'لحظة…' : 'تحقق'}</button>
                </>)}
                {err && <p className="text-rose-600 font-bold text-sm" role="alert">{err}</p>}
                <button type="button" onClick={onCancel} className="w-full text-sm font-bold text-slate-400">خروج</button>
            </form>
        </div>
    );
};

const FROM = { ig: 'بايو انستقرام', tt: 'بايو تيك توك', sc: 'سناب شات', x: 'إكس', wa: 'واتساب', yt: 'يوتيوب' };
const fromName = (c) => FROM[c] || (/^s\d+$/.test(c) ? `ستوري يوم ${+c.slice(1)}` : c);
const PAGE_NAMES = { home: 'الرئيسية', khitta: 'خطتك بدقيقة', index: 'المقدمة', 'first-law': 'القانون الأول', 'second-law': 'القانون الثاني', 'third-law': 'القانون الثالث', 'fourth-law': 'القانون الرابع', 'advanced-tactics': 'شلون تستمر', summary: 'الملخص', 'my-habits': 'عاداتي', about: 'المراجع' };
const fmtD = (t) => new Date(t).toLocaleString('ar-KW-u-nu-latn', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const ago = (t) => { const m = Math.round((Date.now() - new Date(t)) / 60000); return m < 1 ? 'الحين' : m < 60 ? `قبل ${m} د` : m < 1440 ? `قبل ${Math.round(m / 60)} س` : `قبل ${Math.round(m / 1440)} يوم`; };

const Kpi = ({ n, l, c }) => <div className={`rounded-2xl p-4 text-center ${c}`}><p className="text-3xl font-black">{n}</p><p className="text-xs font-bold opacity-80 mt-1">{l}</p></div>;

// ===== رابط الدعوة أو استرجاع كلمة السر: اختار كلمة سر =====
const linkSess = (() => {
    try {
        const h = new URLSearchParams((window.location.hash || '').slice(1));
        const t = h.get('type');
        if (!h.get('access_token') || !['invite', 'recovery', 'signup', 'magiclink'].includes(t)) return null;
        history.replaceState(null, '', window.location.pathname);
        return { access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') || 3600 };
    } catch (e) { return null; }
})();
const SetPassword = ({ link, onDone }) => {
    const [pw, setPw] = useState('');
    const [pw2, setPw2] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);
    const go = async (e) => {
        e.preventDefault(); setErr('');
        if (pw.length < 10) return setErr('خلها 10 أحرف أو أكثر.');
        if (pw !== pw2) return setErr('الكلمتين مو نفس بعض.');
        setBusy(true);
        try {
            const u = await api('user', 'PUT', link.access_token, { password: pw });
            setPw(''); setPw2('');
            onDone(saveSess({ ...link, user: u }));
        } catch (x) { setErr('ما ضبط. يمكن الرابط انتهى، اطلب رابط يديد.'); }
        setBusy(false);
    };
    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <form onSubmit={go} className="bg-white rounded-3xl shadow-xl p-6 md:p-8 w-full max-w-sm space-y-4">
                <h1 className="text-2xl font-black text-slate-800">🔑 اختار كلمة سر</h1>
                <p className="text-sm text-slate-500 font-medium">هذي اللي بتدخل فيها لوحة الإحصائيات بعدين.</p>
                <label className="block"><span className="font-bold text-slate-700 text-sm">كلمة السر</span><input dir="ltr" type="password" autoComplete="new-password" required value={pw} onChange={(e) => setPw(e.target.value)} className="mt-1 w-full border-2 border-slate-200 rounded-xl px-4 py-3 font-bold outline-none focus:border-indigo-500" /></label>
                <label className="block"><span className="font-bold text-slate-700 text-sm">عيدها</span><input dir="ltr" type="password" autoComplete="new-password" required value={pw2} onChange={(e) => setPw2(e.target.value)} className="mt-1 w-full border-2 border-slate-200 rounded-xl px-4 py-3 font-bold outline-none focus:border-indigo-500" /></label>
                {err && <p className="text-rose-600 font-bold text-sm" role="alert">{err}</p>}
                <button type="submit" disabled={busy} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3.5 rounded-xl">{busy ? 'لحظة…' : 'احفظ وكمّل'}</button>
            </form>
        </div>
    );
};

const App = () => {
    const [sess, setSess] = useState(loadSess);
    const [link, setLink] = useState(linkSess);
    const [email, setEmail] = useState('');
    const [pw, setPw] = useState('');
    const [err, setErr] = useState('');
    const [data, setData] = useState(null);
    const [days, setDays] = useState(30);
    const [loading, setLoading] = useState(false);
    const [noTrack, setNoTrack] = useState(() => !!localStorage.getItem('habits-v2:noTrack'));

    const load = async (s = sess, d = days) => {
        setLoading(true); setErr('');
        try { const f = await fresh(s); if (!f) { setSess(null); return; } setSess(f); setData(await rpc('admin_stats', { p_days: d }, f.access)); }
        catch (e) { setErr(/not admin/.test(e.message) ? 'هالحساب مو مسجل كأدمن.' : 'صار خطأ: ' + e.message); if (e.status === 401) { localStorage.removeItem(SKEY); setSess(null); } }
        setLoading(false);
    };
    useEffect(() => { if (sess && aalOf(sess.access) === 'aal2') load(); }, []);

    if (link) return <SetPassword link={link} onDone={(s2) => { setLink(null); setSess(s2); }} />;
    if (sess && aalOf(sess.access) !== 'aal2') {
        return <Mfa sess={sess} onDone={(s2) => { setSess(s2); load(s2); }} onCancel={() => { localStorage.removeItem(SKEY); setSess(null); }} />;
    }
    if (!sess) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <form onSubmit={async (e) => { e.preventDefault(); setErr(''); setLoading(true); try { const s = saveSess(await auth({ email, password: pw }, 'password')); setPw(''); setSess(s); if (aalOf(s.access) === 'aal2') load(s); } catch (x) { setErr('الإيميل أو كلمة السر غلط.'); } setLoading(false); }}
                    className="bg-white rounded-3xl shadow-xl p-6 md:p-8 w-full max-w-sm space-y-4">
                    <h1 className="text-2xl font-black text-slate-800">🔒 لوحة الإحصائيات</h1>
                    <p className="text-sm text-slate-500 font-medium">للأدمن بس.</p>
                    <label className="block"><span className="font-bold text-slate-700 text-sm">الإيميل</span><input dir="ltr" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full p-3 rounded-xl border-2 border-slate-200 focus:border-indigo-500 outline-none font-bold" /></label>
                    <label className="block"><span className="font-bold text-slate-700 text-sm">كلمة السر</span><input dir="ltr" type="password" autoComplete="current-password" required value={pw} onChange={(e) => setPw(e.target.value)} className="mt-1 w-full p-3 rounded-xl border-2 border-slate-200 focus:border-indigo-500 outline-none font-bold" /></label>
                    {err && <p className="text-rose-600 font-bold text-sm" role="alert">{err}</p>}
                    <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3.5 rounded-xl">{loading ? 'لحظة…' : 'دخول'}</button>
                </form>
            </div>
        );
    }

    const daily = (data && data.daily) || [];
    const all = (data && data.pages) || [], from = all.filter((p) => p.page.startsWith('from:')).sort((a, b) => b.visitors - a.visitors), seen = all.filter((p) => !p.page.startsWith('from:'));
    const maxV = Math.max(1, ...daily.map((x) => x.sessions));
    return (
        <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6 pb-16">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div><h1 className="text-2xl md:text-3xl font-black text-slate-800">📊 إحصائيات الموقع</h1><p className="text-sm text-slate-500 font-bold">{sess.email}</p></div>
                <div className="flex gap-2 flex-wrap">
                    {[7, 30, 90].map((d) => <button key={d} type="button" onClick={() => { setDays(d); load(sess, d); }} className={`px-3 py-2 rounded-xl font-bold text-sm ${days === d ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{d} يوم</button>)}
                    <button type="button" onClick={() => load()} className="px-3 py-2 rounded-xl font-bold text-sm bg-white border border-slate-200 text-slate-600"><i className={`fa-solid fa-rotate ${loading ? 'fa-spin' : ''}`} aria-hidden="true"></i> حدّث</button>
                    <button type="button" onClick={() => { localStorage.removeItem(SKEY); setSess(null); setData(null); }} className="px-3 py-2 rounded-xl font-bold text-sm text-slate-400">خروج</button>
                </div>
            </header>
            {err && <p className="bg-rose-50 text-rose-700 font-bold rounded-xl p-3" role="alert">{err}</p>}
            {!data ? <p className="text-slate-500 font-bold">{loading ? 'قاعد يحمّل…' : ''}</p> : (<>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <Kpi n={data.today_visitors} l="زوار اليوم" c="bg-indigo-600 text-white" />
                    <Kpi n={data.today_sessions} l="زيارات اليوم" c="bg-indigo-100 text-indigo-900" />
                    <Kpi n={data.total_visitors} l="كل الزوار" c="bg-emerald-100 text-emerald-900" />
                    <Kpi n={data.total_sessions} l="كل الزيارات" c="bg-amber-100 text-amber-900" />
                    <Kpi n={data.app_users} l="مثبتين التطبيق" c="bg-violet-100 text-violet-900" />
                </div>
                <p className="text-xs font-bold text-slate-400">«زائر» = جهاز. «زيارة» = جلسة (إذا رجع بعد أكثر من ٣٠ دقيقة تنحسب زيارة يديدة). «مشاهدات» = عدد الصفحات اللي فتحها.</p>

                <section className="bg-white rounded-3xl border border-slate-200 p-5">
                    <h2 className="font-black text-slate-800 mb-4">الزيارات كل يوم (آخر {days} يوم)</h2>
                    {daily.length === 0 ? <p className="text-slate-400 font-bold">ما فيه زيارات للحين.</p> : (
                        <div className="flex items-end gap-1 h-44 overflow-x-auto" dir="ltr">
                            {daily.map((x) => (
                                <div key={x.d} className="flex flex-col items-center justify-end h-full min-w-[22px] flex-1" title={`${x.d}: ${x.visitors} زائر، ${x.sessions} زيارة، ${x.views} مشاهدة`}>
                                    <span className="text-[10px] font-black text-slate-500">{x.sessions}</span>
                                    <div className="w-full rounded-t-md bg-indigo-500 relative" style={{ height: `${(x.sessions / maxV) * 100}%`, minHeight: 4 }}>
                                        <div className="absolute bottom-0 inset-x-0 bg-emerald-400 rounded-t-md" style={{ height: `${(x.visitors / Math.max(x.sessions, 1)) * 100}%` }}></div>
                                    </div>
                                    <span className="text-[9px] font-bold text-slate-400 mt-1">{x.d.slice(8)}/{x.d.slice(5, 7)}</span>
                                </div>
                            ))}
                        </div>
                    )}
                    <p className="text-xs font-bold text-slate-400 mt-2"><span className="inline-block w-3 h-3 bg-indigo-500 rounded-sm align-middle"></span> زيارات &nbsp; <span className="inline-block w-3 h-3 bg-emerald-400 rounded-sm align-middle"></span> زوار</p>
                </section>

                <section className="bg-white rounded-3xl border border-slate-200 p-5 overflow-x-auto">
                    <h2 className="font-black text-slate-800 mb-3">كل زائر شكثر يزور</h2>
                    <table className="w-full text-sm min-w-[640px]">
                        <thead><tr className="text-slate-500 text-xs border-b border-slate-200"><th className="text-right py-2">الزائر</th><th>اليوم</th><th>معدل باليوم</th><th>أيام</th><th>زيارات</th><th>صفحات</th><th className="text-right">أول مرة</th><th className="text-right">آخر مرة</th></tr></thead>
                        <tbody>{(data.visitors || []).map((v) => (
                            <tr key={v.id} className="border-b border-slate-100 font-bold text-slate-700 text-center">
                                <td className="text-right py-2 font-mono" dir="ltr">#{v.id} {v.app ? '📱' : ''}</td>
                                <td className={v.today ? 'text-emerald-600' : 'text-slate-300'}>{v.today}</td>
                                <td>{v.per_day}</td><td>{v.days}</td><td>{v.sessions}</td><td className="text-slate-400">{v.views}</td>
                                <td className="text-right text-xs text-slate-500">{fmtD(v.first)}</td>
                                <td className="text-right text-xs text-slate-500">{ago(v.last)}</td>
                            </tr>
                        ))}</tbody>
                    </table>
                    <p className="text-xs font-bold text-slate-400 mt-2">📱 = فاتح من التطبيق المثبت. الأرقام مجهولة: ما نعرف منو الشخص.</p>
                </section>

                <section className="bg-white rounded-3xl border border-slate-200 p-5">
                    <h2 className="font-black text-slate-800 mb-1">من وين يايين</h2>
                    <p className="text-xs font-bold text-slate-400 mb-3">ينحسب بس اللي دش من رابط فيه علامة، مثل adat-academy.github.io/?f=ig للبايو و ‎?f=s05‎ لستوري يوم 5.</p>
                    {from.length === 0 ? <p className="text-slate-400 font-bold">ما في أحد دش من رابط فيه علامة للحين.</p> : (
                        <ul className="space-y-2">{from.map((p) => (
                            <li key={p.page} className="flex items-center gap-3"><span className="w-28 font-bold text-slate-700 text-sm">{fromName(p.page.slice(5))}</span><span className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden"><span className="block h-full bg-emerald-500" style={{ width: `${(p.visitors / Math.max(1, ...from.map((x) => x.visitors))) * 100}%` }}></span></span><span className="w-14 text-left font-black text-slate-700 text-sm">{p.visitors}</span></li>
                        ))}</ul>)}
                </section>

                <section className="bg-white rounded-3xl border border-slate-200 p-5">
                    <h2 className="font-black text-slate-800 mb-3">أكثر الصفحات</h2>
                    <ul className="space-y-2">{seen.map((p) => {
                        const max = Math.max(1, ...seen.map((x) => x.views));
                        return <li key={p.page} className="flex items-center gap-3"><span className="w-28 font-bold text-slate-700 text-sm">{PAGE_NAMES[p.page] || p.page}</span><span className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden"><span className="block h-full bg-indigo-500" style={{ width: `${(p.views / max) * 100}%` }}></span></span><span className="text-xs font-black text-slate-500 w-24 text-left">{p.views} / {p.visitors} زائر</span></li>;
                    })}</ul>
                </section>

                <label className="flex items-center gap-2 font-bold text-slate-600 text-sm bg-white rounded-2xl border border-slate-200 p-4">
                    <input type="checkbox" checked={noTrack} onChange={(e) => { setNoTrack(e.target.checked); if (e.target.checked) localStorage.setItem('habits-v2:noTrack', '1'); else localStorage.removeItem('habits-v2:noTrack'); }} className="w-5 h-5 accent-indigo-600" />
                    لا تحسب زياراتي من هالجهاز (عشان الأرقام تكون للزوار بس)
                </label>
            </>)}
        </div>
    );
};

createRoot(document.getElementById('root')).render(<App />);
