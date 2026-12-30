import os,base64,sys,shutil
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d);from faq import html as faq
rd=lambda f:open(os.path.join(d,f)).read()
def make(live,out):
    u=lambda f,m:'/art/'+f if live else 'data:%s;base64,%s'%(m,base64.b64encode(open(os.path.join(d,'../art',f),'rb').read()).decode())
    js=('const LIVE='+('true' if live else 'false')+';\n'+rd('app.js')).replace('/*SCENE*/',rd('orb-scene.js')).replace('/*FEED*/',rd('live.js' if live else 'preview.js'))
    h=rd('index.html').replace('/*LENIS*/',rd('lenis.min.js')).replace('/*ENGINE*/',rd('engine.js')).replace('/*ICE*/',rd('orb.js')).replace('/*JS*/',js).replace('/*LOGO*/',u('logo.webp','image/webp')).replace('/*FONT*/',u('font.woff2','font/woff2')).replace('<!--FAQ-->',faq).replace('/*RING*/',u('ring.webp','image/webp'))
    h=h.replace('<!--META-->','<meta name="description" content="Launch a coin on pump.fun and write a few rules for its trading fees. The coin gets its own blockchain, and the chain follows them."><link rel="icon" href="/icon.png">' if live else '<meta name="claude:search" content="Preview of Lucid, a Solana launchpad where the launcher writes rules for a coin&#39;s trading fees and the coin&#39;s own blockchain follows them. Dark graphite page with a live folded ring of ice, a practice market, and example chains.">')
    p=os.path.join(d,out);os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w').write(h)
make(False,'../preview.html');make(True,'../public/index.html');a=os.path.join(d,'../public/art');os.makedirs(a,exist_ok=True)
for f in('font.woff2','logo.webp','ring.webp'):shutil.copy(os.path.join(d,'../art',f),a)
