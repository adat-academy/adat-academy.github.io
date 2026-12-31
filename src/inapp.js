// اللي يفتح الموقع من داخل انستقرام أو تيك توك أو سناب: تخزين المتصفح الداخلي منفصل عن سفاري وكروم،
// يعني اللي يكتبه هناك ما يلقاه إذا فتح الموقع بعدين. نقترح عليه يفتحه بالمتصفح، وننقل معاه اللي كتبه.
(function () {
    var P = 'habits-v2:', SKIP = /^(theme|syncMeta|syncBase|syncFrom|vid|noTrack|installHint|inapp)$/;
    var ua = navigator.userAgent || '';
    var app = /Barcelona/i.test(ua) ? 'ثريدز' : /Instagram/i.test(ua) ? 'انستقرام' : /musical_ly|Bytedance|ByteLocale|TikTok/i.test(ua) ? 'تيك توك' : /Snapchat/i.test(ua) ? 'سناب شات' : /FBAN|FBAV|FB_IAB/i.test(ua) ? 'فيسبوك' : /Twitter/i.test(ua) ? 'إكس' : '';
    function answers() {
        var o = {}, n = 0;
        for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (!k || k.indexOf(P) !== 0 || SKIP.test(k.slice(P.length))) continue;
            o[k.slice(P.length)] = localStorage.getItem(k); n++;
        }
        return n ? o : null;
    }
    // نحسبه كاتب شي بس إذا خلص درس أو كتب كلام بالعربي، مو بس فتح صفحة (قائمة القانون الأول فيها أمثلة جاهزة)
    function wrote(o) { for (var k in o) if ((k.indexOf('done:') === 0 && o[k] === 'true') || (k === 'first-law:habits' ? /"type":"[^"]/ : /[\u0621-\u064A]/).test(o[k])) return true; return false; }
    function pack(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    function unpack(s) { return JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))); }

    // ---- الوصول للمتصفح ومعاه اللي كتبه
    try {
        var m = location.hash.match(/^#nq=([\w-]+)$/);
        if (m) {
            history.replaceState(null, '', location.pathname + location.search);
            var got = unpack(m[1]), mine = answers();
            if (got && typeof got === 'object' && !(mine && wrote(mine))) window.adatMove = got;
        }
    } catch (e) { /* رابط ناقص: نتجاهله */ }

    function el(tag, cls, html) { var x = document.createElement(tag); if (cls) x.className = cls; if (html) x.innerHTML = html; return x; }
    function start() {
        var host = document.getElementById('inapp'); if (!host) return;
        if (window.adatMove) {
            var row = el('div', 'ia-row'), yes = el('button', 'ia-go', 'إي، انقله'), no = el('button', 'ia-no', 'لا');
            yes.type = no.type = 'button';
            yes.onclick = function () { // الرابط ممكن يكون متلاعب فيه، فيمر على نفس فحص ملف النسخة الاحتياطية
                var d = window.adatMove, o = {}, k, r; for (k in d) if (!SKIP.test(k)) o[P + k] = d[k];
                try { r = window.adatRead(JSON.stringify({ app: 'habits-academy', data: o })); for (k in r.data) localStorage.setItem(k, r.data[k]); } catch (e) { /* */ }
                location.reload();
            };
            no.onclick = function () { host.hidden = true; };
            row.appendChild(el('p', 'ia-t', 'لقينا اللي كتبته قبل شوي، ننقله هني؟')); row.appendChild(yes); row.appendChild(no); host.appendChild(row); host.hidden = false; return;
        }
        if (!app) return;
        window.adatInApp = app;
        try { if (sessionStorage.getItem(P + 'inapp')) return; } catch (e) { /* */ }
        var ios = /iphone|ipad|ipod/i.test(ua), droid = /android/i.test(ua);
        var r = el('div', 'ia-row'), a = el('a', 'ia-go', 'افتحه بالمتصفح'), x = el('button', 'ia-no', '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2 L12 12 M12 2 L2 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>');
        x.type = 'button'; x.setAttribute('aria-label', 'سكّر');
        var url = function () {
            var base = location.host + location.pathname, d = answers(), tail = '';
            if (d && wrote(d)) { var s = pack(d); if (s.length < 60000) tail = '#nq=' + s; }
            return ios ? 'x-safari-https://' + base + tail : droid ? 'intent://' + base + tail + '#Intent;scheme=https;action=android.intent.action.VIEW;end' : 'https://' + base + tail;
        };
        a.href = url();
        a.addEventListener('click', function () { a.href = url(); setTimeout(function () { if (!document.hidden) help.hidden = false; }, 1200); });
        x.onclick = function () { host.hidden = true; try { sessionStorage.setItem(P + 'inapp', '1'); } catch (e) { /* */ } };
        r.appendChild(el('p', 'ia-t', 'إنت فاتح الموقع من داخل ' + app + '، واللي تكتبه هني ممكن يضيع')); r.appendChild(a); r.appendChild(x); host.appendChild(r);
        var help = el('p', 'ia-h', 'ما انفتح؟ اضغط النقاط <b dir="ltr">•••</b> فوق، واختار فتحه بالمتصفح.'); help.hidden = true;
        host.appendChild(help); host.hidden = false;
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
