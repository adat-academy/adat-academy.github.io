# مشترك بين الفحوصات: متصفح بدون أي طلب برا الجهاز، عشان ما يلمس عداد الزوار
import mimetypes, os
FA = '/tmp/fa640/package/'  # اختياري: أيقونات 6.4.0 نفس اللي بالموقع
def route(ctx, log=None):
    def h(r):
        u = r.request.url
        if u.startswith('http://localhost:8765/'): return r.continue_()
        if 'font-awesome/6.4.0/' in u:
            f = FA + u.split('/6.4.0/')[1].split('?')[0]
            if os.path.exists(f): return r.fulfill(status=200, body=open(f, 'rb').read(), headers={'content-type': mimetypes.guess_type(f)[0] or 'font/woff2', 'access-control-allow-origin': '*'})
        if 'fonts.googleapis.com' in u: return r.fulfill(status=200, body='', headers={'content-type': 'text/css', 'access-control-allow-origin': '*'})
        if log is not None: log.append((r.request.method, u))
        return r.abort()
    ctx.route('**/*', h)
def launch(p, **k):
    return p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--font-render-hinting=none', '--disable-lcd-text', '--hide-scrollbars'], **k)
