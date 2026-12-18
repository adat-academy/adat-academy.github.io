/* أوقات الصلاة للكويت: تنحسب على الجهاز، ما ينرسل أي شي لأي مكان */
(function () {
  var LAT = 29.3759, LNG = 47.9774, TZ = 3;
  var METHODS = {
    awqaf: { fajr: 18, isha: 17.5, maghrib: 0 },   // وزارة الأوقاف الكويتية
    jafari: { fajr: 16, isha: 14, maghrib: 4 }      // التوقيت الجعفري
  };
  var NAMES = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  var ORDER = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  var KEY = 'habits-v2:prayerMethod';
  var D = Math.PI / 180;
  function fix(a, b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; }
  function sun(jd) {
    var d = jd - 2451545.0, g = fix(357.529 + 0.98560028 * d, 360), q = fix(280.459 + 0.98564736 * d, 360);
    var L = fix(q + 1.915 * Math.sin(g * D) + 0.020 * Math.sin(2 * g * D), 360), e = 23.439 - 0.00000036 * d;
    var RA = Math.atan2(Math.cos(e * D) * Math.sin(L * D), Math.cos(L * D)) / D / 15;
    return { decl: Math.asin(Math.sin(e * D) * Math.sin(L * D)) / D, eqt: q / 15 - fix(RA, 24) };
  }
  function jdOf(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  function times(date, methodKey) {
    var mth = METHODS[methodKey] || METHODS.awqaf;
    var jd = jdOf(date.getFullYear(), date.getMonth() + 1, date.getDate()) - LNG / 360;
    function noon(t) { return fix(12 - sun(jd + t).eqt, 24); }
    function angleTime(angle, t, before) {
      var s = sun(jd + t), n = noon(t);
      var x = (-Math.sin(angle * D) - Math.sin(s.decl * D) * Math.sin(LAT * D)) / (Math.cos(s.decl * D) * Math.cos(LAT * D));
      var T = Math.acos(Math.max(-1, Math.min(1, x))) / D / 15;
      return n + (before ? -T : T);
    }
    function asrTime(t) {
      var s = sun(jd + t), a = -Math.atan(1 / (1 + Math.tan(Math.abs(LAT - s.decl) * D))) / D;
      return angleTime(a, t, false);
    }
    var r = {
      fajr: angleTime(mth.fajr, 5 / 24, true),
      dhuhr: noon(12 / 24),
      asr: asrTime(13 / 24),
      maghrib: angleTime(0.833 + mth.maghrib, 18 / 24, false),
      isha: angleTime(mth.isha, 18 / 24, false)
    };
    var adj = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
    var out = {};
    ORDER.forEach(function (k) {
      var h = r[k] + TZ - LNG / 15;
      var mins = Math.round(h * 60) + adj[k];
      out[k] = mins;
    });
    return out;
  }
  function hhmm(mins) { mins = ((mins % 1440) + 1440) % 1440; return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'); }
  function method() { try { var v = JSON.parse(localStorage.getItem(KEY) || '"awqaf"'); return METHODS[v] ? v : 'awqaf'; } catch (e) { return 'awqaf'; } }
  function dateFrom(d) { if (!d) return new Date(); if (typeof d === 'string') { var p = d.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); } return d; }
  window.AdatPrayer = {
    order: ORDER,
    name: function (k) { return NAMES[k] || ''; },
    method: method,
    chosen: function () { try { return localStorage.getItem(KEY) !== null; } catch (e) { return false; } },
    setMethod: function (m) { try { localStorage.setItem(KEY, JSON.stringify(METHODS[m] ? m : 'awqaf')); } catch (e) {} },
    times: function (d, m) { var t = times(dateFrom(d), m || method()), o = {}; ORDER.forEach(function (k) { o[k] = hhmm(t[k]); }); return o; },
    at: function (k, off, d, m) { if (!NAMES[k]) return ''; var t = times(dateFrom(d), m || method()); return hhmm(t[k] + (Number(off) || 0)); }
  };
})();
