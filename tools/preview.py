import re,os,shutil,glob
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=R+'/dist';O='/tmp/try';shutil.rmtree(O,ignore_errors=True);os.makedirs(O)
BAR='''<div style="background:#1E1B3A;color:#fff;font:700 14px/1.6 Tajawal,sans-serif;padding:8px 14px;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap" dir="rtl"><span>نسخة تجريبية، ما نزلت على الموقع</span><button type="button" id="try-reset" style="font:inherit;color:#1E1B3A;background:#FCD34D;border:0;border-radius:10px;padding:6px 12px;min-height:36px">ابدأ كزاير يديد</button><button type="button" id="try-miss" style="font:inherit;color:#fff;background:#6D28D9;border:0;border-radius:10px;padding:6px 12px;min-height:36px">مثّل: أمس طافتني</button></div>'''
JS='''<script>document.getElementById('try-reset').addEventListener('click',function(){try{Object.keys(localStorage).forEach(function(k){if(k.indexOf('habits-v2:')===0)localStorage.removeItem(k)});localStorage.setItem('habits-v2:noTrack','1')}catch(e){}location.href='index.html'});document.getElementById('try-miss').addEventListener('click',function(){try{var P='habits-v2:',g=function(k,d){try{var v=JSON.parse(localStorage.getItem(P+k));return v==null?d:v}catch(e){return d}},w=function(k,v){localStorage.setItem(P+k,JSON.stringify(v))},D=function(n){var d=new Date();d.setDate(d.getDate()-n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};var h=g('my-habits:habits',[]);if(!h.length)h=[{id:'try',name:'أقرا كل يوم',emoji:'\\u2B50',twoMin:'أقرا صفحة وحدة',reward:'أشرب شي أحبه',days:[0,1,2,3,4,5,6],remAsked:true}];if(!h[0].reward&&!g('fourth-law:reward',{}).gift)h[0].reward='أشرب شي أحبه';h[0].created=D(4);h[0].days=[0,1,2,3,4,5,6];w('my-habits:habits',h);var c=g('my-habits:checks',{});c[h[0].id]={};c[h[0].id][D(2)]=true;c[h[0].id][D(3)]=true;w('my-habits:checks',c);w('my-habits:missHide',{});w('done:first-law',true)}catch(e){}if(/my-habits/.test(location.pathname)){location.hash='tab=today';location.reload()}else location.href='my-habits.html#tab=today'});</script>'''
for f in glob.glob(D+'/*.html'):
    n=os.path.basename(f)
    if n=='admin.html':continue
    t=open(f).read()
    t=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',t)
    t=re.sub(r'https://[a-z]+\.supabase\.co','about:blank#off',t);t=re.sub(r'https://formspree\.io','about:blank#off',t)
    t=re.sub(r'<link rel="(canonical|manifest|apple-touch-icon)"[^>]*>','',t);t=re.sub(r'<meta (property="og:|name="twitter:)[^>]*>','',t)
    if n=='index.html':
        t=re.sub(r'<title>[^<]*</title>','<title>تجربة الرئيسية اليديدة</title><meta name="claude:search" content="نسخة تجريبية من موقع أكاديمية العادات باللهجة الكويتية: الصفحة الرئيسية بترتيب وكلام يديد، وإطار بنفسجي على كل شي تفاعلي، وأسهم على الروابط، مع كل دروس الدورة.">',t,count=1)
    t=re.sub(r'(<body[^>]*>)',lambda m:m[1]+BAR,t,count=1)
    i=t.rindex('</body>');t=t[:i]+JS+t[i:]
    open(f'{O}/{n}','w').write(t)
for x in('favicon.png','icon-192.png','icon-512.png'):shutil.copy(f'{D}/{x}',O)
