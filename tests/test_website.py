"""Static and end-to-end checks for the subdirectory deployment."""
from pathlib import Path
import sys, os, threading, json, collections, subprocess, shutil, traceback
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit,parse_qs
import re
from datetime import datetime,timedelta,timezone

root=Path(__file__).resolve().parents[1]
os.chdir(root)
sys.path.insert(0,str(root/'.qa'))
pages='index about services portfolio project living-rooms bedrooms kitchens offices cost-estimator favourites contact'.split()
widths=[320,375,425,768,1024,1440,1920]
images=Path('assets/images')
projects=json.loads(Path('assets/data/projects.json').read_text())
results=collections.Counter()
def record(status,name):
    results[status]+=1
    print(status,name,flush=True)
def check(name,ok,detail=''):
    record('PASS' if ok else 'FAIL',name+('' if ok else ' '+str(detail)[:700]))
check('HTML inventory',{p.stem for p in Path('.').glob('*.html')}==set(pages))
check('60 unique IDs and names',len(projects)==len({p['name'] for p in projects})==60 and {p['id'] for p in projects}=={f'SI{i:03}' for i in range(1,61)})
check('Category distribution',collections.Counter(p['category'] for p in projects)==dict.fromkeys(['Living Rooms','Bedrooms','Modular Kitchens','Office Interiors'],15))
check('Project schema, values and assets',all(all(p.get(k) for k in 'name category style location area budget weeks description details concept palette materials features image gallery'.split()) and isinstance(p['featured'],bool) and min(p['area'],p['budget'],p['weeks'])>0 and len(p['palette'])==3 and p['image']==p['gallery'][0] and all((images/i).is_file() for i in p['gallery']) for p in projects) and len({p['location'] for p in projects})==10 and len({p['style'] for p in projects})==8)
credits=Path('IMAGE_CREDITS.md').read_text()
check('Documented images',all(p.name in credits for p in images.iterdir()))
if shutil.which('node'):
    for script in Path('assets/js').glob('*.js'):
        check(str(script),subprocess.run(['node','--check',script]).returncode==0)
else:record('SKIP','Node syntax')
public={p.as_posix() for p in [*Path('.').glob('*.html'),*Path('assets').rglob('*')] if p.is_file()}
check('Release inventory',public=={x+'.html' for x in pages}|{'assets/css/style.css','assets/data/projects.json','assets/js/config.js','assets/js/main.js','assets/js/forms.js'}|{'assets/images/'+x for x in ['logo.svg','hero.webp','walnut.webp',*(f'{i}{j}.webp' for i in range(4) for j in range(4))]})
check('Documentation captures',all((root/x).is_file() and x in credits for x in ['docs/home.png','docs/mobile.png']))
check('Runtime privacy directives',all(all(v in Path(x).read_text(encoding='utf8') for v in ['no-referrer',"form-action 'none'","script-src 'self'"]) for x in public if x.endswith('.html')))
class Handler(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        prefix='/SaurabhInteriors/'
        route=urlsplit(path).path
        if not route.startswith(prefix):return str(root/'__missing__')
        rel=route[len(prefix):] or 'index.html'
        if rel=='qa-axe.js':return str(axe)
        if rel not in public:return str(root/'__missing__')
        return str(root/rel)
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/SaurabhInteriors/'
axe=Path('.qa/node_modules/axe-core/axe.min.js')
if not axe.exists():record('SKIP','axe-core')
def exercise(browser,name):
    print(name,browser.version,flush=True)
    context=browser.new_context()
    p=context.new_page()
    p.set_default_timeout(4000)
    errors=set()
    requests=[]
    context.on('request',lambda r:requests.append((r.url,r.method,r.post_data)))
    p.on('pageerror',lambda e:errors.add(str(e)))
    p.on('console',lambda m:errors.add(m.text) if m.type=='error' else None)
    p.on('response',lambda r:errors.add(r.url) if r.status>=400 else None)
    def go(target):
        page,_,query=target.partition('?')
        p.goto(base+page+'.html'+('?' +query if query else ''))
        p.wait_for_selector('#heart[aria-label]')
    loc=p.locator
    def field(n):return loc('[name="'+n+'"]')
    def count():return int(loc('#count').inner_text().split()[0])
    def ids():return loc('.card .save').evaluate_all('els=>els.map(e=>e.dataset.id)')
    links=set()
    for page in pages:
        go(page+('?id=SI001' if page=='project' else ''))
        links.update(loc('a').evaluate_all('els=>els.map(e=>e.href)'))
        missing=p.evaluate('''async()=>{const imgs=[...document.images];await Promise.all(imgs.map(i=>{i.loading="eager";return i.decode().catch(()=>{})}));return imgs.filter(i=>!i.naturalWidth).map(i=>i.src)}''')
        check(page+' images',not missing,missing)
        bad=[]
        for w in widths:
            p.set_viewport_size({'width':w,'height':900})
            overflow=p.evaluate("""()=>document.documentElement.scrollWidth>innerWidth||[...document.querySelectorAll('input,select,button,img')].some(e=>e.getBoundingClientRect().right>innerWidth+1)""")
            if overflow:bad.append(w)
            if page=='index' and w==1440 and name=='chrome':
                p.screenshot(path='.qa/home.png')
        check(page+' seven widths',not bad,bad)
        check(page+' landmarks',loc('h1').count()==loc('header').count()==loc('main').count()==loc('footer').count()==1 and not loc('img:not([alt])').count())
        if axe.exists():
            p.add_script_tag(url=base+'qa-axe.js')
            issues=p.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary])""")
            check(page+' axe',not issues,issues)
    bad=[u for u in links if not u.startswith(base) or urlsplit(u).path.removeprefix('/SaurabhInteriors/') not in public]
    check('Internal navigation and subdirectory',not bad,bad)
    for item in projects:
        go('project?id='+item['id'])
        check(item['id'],loc('h1').inner_text()==item['name'] and loc('#gallery img').get_attribute('src').endswith(item['image']))
    loc('#gallery button').first.press('ArrowRight')
    check('Keyboard gallery',loc('#gallery span').inner_text()=='2 / 3')
    loc('#detail .btn').click()
    check('Project enquiry',field('Location').input_value()==item['location'] and field('Design category').input_value()==item['category'])
    for url in ['project','project?id=%3Cscript%3E']:
        go(url)
        check(url,'unavailable' in loc('#detail').inner_text())
    for i,page in enumerate(pages[5:9]):
        go(page)
        check(page+' catalogue',count()==15 and set(ids())<={x['id'] for x in projects[i*15:i*15+15]})
    go('portfolio?sort=invalid&page=-3&min=-9&style=bad')
    check('URL normalization',count()==60 and urlsplit(p.url).query=='sort=Featured')
    go('portfolio?q=%3Cb%3Etest%3C%2Fb%3E')
    check('Literal search input',field('q').input_value()=='<b>test</b>' and count()==0 and not loc('#cards b').count())
    field('q').fill('Amber Salon')
    check('Search',ids()==['SI001'])
    field('q').fill('zzzz')
    check('Empty state',count()==0)
    loc('[type=reset]').click()
    p.wait_for_function("document.querySelector('#count').textContent.startsWith('60')")
    for k,v in [('category','Bedrooms'),('style','Luxury'),('location','Wakad')]:
        field(k).select_option(v)
        check(k,count()==sum(x[k]==v for x in projects))
        field(k).select_option('')
    for k,v in [('min',300000),('max',500000)]:
        field(k).fill(str(v))
        check(k,count()==sum(300000<=x['budget']<=(v if k=='max' else 1e9) for x in projects))
    go('portfolio')
    for sort,k,reverse in [('Featured','featured',True),('Budget','budget',False),('Highest budget','budget',True),('Area','area',False),('Largest area','area',True),('Name','name',False)]:
        field('sort').select_option(sort)
        check(sort,ids()==[x['id'] for x in sorted(projects,key=lambda x:x[k],reverse=reverse)[:9]])
    loc('#pages button').last.click()
    check('Pagination',len(ids())==6 and 'page=7' in p.url)
    for i in range(4):
        slider=loc('.compare input').nth(i)
        slider.press('ArrowRight')
        check('Slider '+str(i),slider.evaluate("e=>e.parentNode.style.getPropertyValue('--split')")=='51%')
    r=loc('.compare input').first
    r.click(position={'x':125,'y':60})
    check('Pointer slider',int(r.input_value())<25)
    p.evaluate("localStorage.setItem('si-favourites','bad')")
    go('portfolio')
    check('Malformed storage',loc('#heart sup').inner_text()=='')
    p.evaluate("""localStorage.setItem('si-favourites','["SI001","SI001","unknown"]')""")
    go('favourites')
    check('Deduplication',ids()==['SI001'])
    other=context.new_page()
    other.goto(base+'portfolio.html')
    other.locator('.save').nth(1).click()
    p.wait_for_selector('.card:nth-child(2)')
    check('Cross tab',len(ids())==2)
    p.reload()
    p.wait_for_selector('.save')
    check('Persistence',len(ids())==2)
    loc('.save').first.press('Enter')
    check('Removal focus',len(ids())==1 and loc('.save:focus').count()==1)
    p.once('dialog',lambda d:d.accept())
    loc('#clear').click()
    check('Clear collection',ids()==[])
    touch=browser.new_page(viewport={'width':375,'height':812},has_touch=True)
    touch.goto(base+'offices.html')
    slider=touch.locator('.compare input')
    slider.tap(position={'x':70,'y':55})
    check('Touch slider',int(slider.input_value())<30)
    touch.close()
    go('cost-estimator')
    check('Base and INR',loc('#result h2').inner_text()=='₹3,85,000')
    field('Bedrooms').fill('2')
    field('Modular kitchen').check()
    field('Furniture').check()
    field('Package').select_option('Premium')
    field('Custom allowance (₹)').fill('10000')
    check('Independent estimate',(350000+130000+120000)*1.4+250000+10000==1100000 and loc('#result h2').inner_text()=='₹12,10,000')
    loc('#result a').click()
    check('Estimate handoff','Premium' in loc('#brief').inner_text() and field('Area (sq ft)').input_value()=='1000')
    go('cost-estimator')
    for v in ['-1','','999999','1.2']:
        field('Area (sq ft)').fill(v)
        check('Area '+repr(v),not loc('#result h2').count())
    loc('[type=reset]').click()
    p.wait_for_selector('#result h2')
    check('Reset',loc('#result h2').inner_text()=='₹3,85,000')
    field('Package').select_option('Luxury')
    for option in ['Furniture','Painting','Flooring','False ceiling','Lighting','Office interior','Living room']:
        field(option).check()
    field('Bathrooms').fill('2')
    expected=((350000+95000+70000+60000)*2+1000*(250+28+110+85+55))*11//10
    check('Luxury and finishes',int(loc('#result h2').inner_text()[1:].replace(',',''))==expected)
    field('Bedrooms').fill('20')
    check('Impossible room area',not loc('#result h2').count())
    go('contact?service=4')
    check('Office service defaults',field('Property').input_value()=='Office' and field('Design category').input_value()=='Office Interiors')
    go('contact?property=Office&area=900&package=Essential&total=450000')
    check('Office estimate defaults',field('Design category').input_value()=='Office Interiors')
    go('contact')
    start=len(requests)
    check('Required fields',not loc('form').evaluate('f=>f.checkValidity()'))
    today=datetime.now(timezone(timedelta(hours=5,minutes=30))).date()
    for n,v in [('Email','bad'),('Indian mobile (10 digits)','1234567890'),('Preferred date',str(today-timedelta(days=1)))]:
        field(n).fill(v)
        check(n,not field(n).evaluate('e=>e.validity.valid'))
    for n,v in [('Full name','Demo User'),('Email','demo@example.org'),('Location','Ravet'),('Indian mobile (10 digits)','9876543210'),('Area (sq ft)','800'),('Preferred date',str(today)),('Requirements','A & B + #1')]:
        field(n).fill(v)
    check('Valid contact and IST',loc('form').evaluate('f=>f.checkValidity()') and field('Preferred date').get_attribute('min')==str(today))
    p.evaluate("HTMLAnchorElement.prototype.click=function(){window.draft=this.href}")
    loc('form button').click()
    url=urlsplit(p.evaluate('window.draft'))
    check('Encoded mail draft',url.scheme=='mailto' and url.path=='studio@example.invalid' and 'A & B + #1' in parse_qs(url.query)['body'][0] and not url.fragment)
    state=p.evaluate('JSON.stringify([localStorage,sessionStorage,document.cookie,location.href])')
    check('Draft privacy',not requests[start:] and all(v not in state for v in ['demo@example.org','Demo User','9876543210','A & B']))
    go('index')
    p.keyboard.press('Tab')
    check('Skip link focus',loc('.skip:focus').count()==1)
    p.set_viewport_size({'width':320,'height':740})
    loc('#menu').press('Enter')
    check('Mobile menu',loc('nav').is_visible())
    p.keyboard.press('Escape')
    check('Escape',not loc('nav').is_visible())
    check('Local GET requests only',all(u.startswith(base) and method=='GET' and not body for u,method,body in requests))
    check('Console and HTTP',not errors,errors)
    context.close()
try:
    from playwright.sync_api import sync_playwright
except ImportError:record('SKIP','Playwright')
else:
    with sync_playwright() as pw:
        for name in ('chrome','msedge','chromium','firefox','webkit'):
            engine=getattr(pw,name,pw.chromium)
            if name in ['chromium','firefox','webkit'] and not Path(engine.executable_path).exists():
                record('SKIP',name+' unavailable')
                continue
            try:browser=engine.launch(**({'channel':name} if name in ['chrome','msedge'] else {}))
            except Exception as e:
                record('SKIP' if 'not found' in str(e) else 'FAIL',str(e)[:300])
                continue
            try:exercise(browser,name)
            except Exception:
                traceback.print_exc()
                record('FAIL',name+' interrupted')
            finally:browser.close()
server.shutdown()
print(dict(results))
sys.exit(int(bool(results['FAIL'])))
