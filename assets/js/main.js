import {brand,rooms,rates} from './config.js'
import {estimate,contact} from './forms.js'
const $=s=>document.querySelector(s), page=document.body.dataset.page
const params=new URLSearchParams(location.search), cats=Object.values(rooms)
const heart='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 21 3 12C-3 4 7 0 12 6c5-6 15-2 9 6Z"/></svg>'
const link=(k,n)=>`<a href="${k}.html" ${page===k?'aria-current="page"':''}>${n}</a>`
const links=Object.entries(rooms).map(([k,n])=>link(k,n)).join('')
$('header').innerHTML=`<a class="logo" href="index.html"><img width="48" height="48" src="assets/images/logo.svg" alt=""><div>Saurabh<b>Interiors</b></div></a>
<button id="menu" aria-controls="nav" aria-expanded="false" aria-label="Menu">☰</button>
<nav id="nav">${Object.entries({index:'Home',about:'About',services:'Services',portfolio:'Portfolio','cost-estimator':'Cost Estimator'}).map(x=>link(...x)).join('')}<a class="mobile" href="contact.html">Book Consultation</a></nav>
<a href="favourites.html" id="heart">${heart}<sup></sup></a><a class="btn book" href="contact.html">Book Consultation <span>↗</span></a>`
$('footer').innerHTML=`<h2>Let’s plan your space.</h2><a class="btn gold" href="contact.html">Book Consultation ↗</a><div class="row">${links}${link('favourites','Favourites')}</div>${brand.name} V1.0 · ${brand.place}<br>Demonstration only · All projects, reviews and pricing are fictional. Demo email · ${brand.email}`
const menu=$('#menu')
$('header').addEventListener('focusout',e=>{
 if(!$('header').contains(e.relatedTarget))menu.setAttribute('aria-expanded','false')
})
menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){menu.click();menu.focus()}})
const data=await fetch('assets/data/projects.json').then(r=>r.json())
const money=x=>x.toLocaleString(brand.locale,{style:'currency',currency:brand.currency,maximumFractionDigits:0})
const img=(name,alt)=>`<img loading="lazy" src="assets/images/${name}" alt="${alt}">`
const key='si-favourites'
function read(){
 try{
 const a=JSON.parse(localStorage.getItem(key))
 if(Array.isArray(a)) return new Set(a.filter(id=>data.some(p=>p.id===id)))
 }catch{}
 return new Set()
}
let saved=read()
const save=p=>`<button class="save" data-id="${p.id}" aria-label="Favourite ${p.name}">${heart}</button>`
function sync(){
 $('#heart sup').textContent=saved.size||''
 $('#heart').ariaLabel='Favourites, '+saved.size+' saved'
 document.querySelectorAll('.save').forEach(b=>b.setAttribute('aria-pressed',saved.has(b.dataset.id)))
}
function cards(items){
 $('#cards').innerHTML=items.map(p=>`<article class="card"><a href="project.html?id=${p.id}">${img(p.image,p.category+' in '+p.style+' style')}<div><small>${p.location} · ${p.style}</small><h3>${p.name}</h3>${p.area} sq ft · ${money(p.budget)}</div></a>${save(p)}</article>`).join('')||'<p>No designs found. <a href="portfolio.html">Browse all designs</a></p>'
 sync()
}
function collection(){
 $('#saved').innerHTML=`<p role="status">${saved.size} saved designs</p>${saved.size?'<button id="clear">Clear all favourites</button>':''}<div class="grid" id="cards"></div>`
 cards(data.filter(p=>saved.has(p.id)))
}
document.addEventListener('click',e=>{
 const b=e.target.closest('.save,#clear')
 if(!b)return
 const i=[...document.querySelectorAll('.save')].indexOf(b),id=b.dataset.id
 if(id) saved.has(id)?saved.delete(id):saved.add(id)
 else if(confirm('Remove all saved designs?')) saved.clear()
 else return
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{alert('Storage unavailable. Changes last only on this page.')}
 if(page==='favourites'){
 collection()
 const buttons=document.querySelectorAll('.save')
 ;(buttons[Math.min(i,buttons.length-1)]||$('#cards a')).focus()
 }else sync()
})
function refreshSaved(){
 const next=read()
 if(next.size===saved.size&&[...next].every(id=>saved.has(id)))return
 saved=next
 page==='favourites'?collection():sync()
}
window.addEventListener('storage',event=>{
 if(event.key===key||event.key===null)refreshSaved()
})
window.addEventListener('pageshow',event=>{if(event.persisted)refreshSaved()})
sync()
if(page==='favourites')collection()
if(page==='index'){
 $('h1').innerHTML=brand.tagline.replace(' Dreams','<br><em>Dreams')+'</em>'
 $('.spaces').innerHTML=Object.entries(rooms).map(([k,n],i)=>`<a href="${k}.html">${img(i+'1.webp',n)}<h3>${n} ↗</h3></a>`).join('')
 cards(data.filter(p=>p.featured))
 let slide=0
 document.querySelectorAll('.controls button').forEach((b,i)=>b.onclick=()=>{
 slide=(slide+(i?1:3))%4
 $('.hero').style.backgroundImage='url(assets/images/'+['hero','11','21','31'][slide]+'.webp)'
 $('.controls span').textContent='0'+(slide+1)+'　 ━━━　04'
 })
}
const project=data.find(p=>p.id===params.get('id'))
if(page==='project'){
 const p=project
 if(!p)$('#detail').innerHTML='<p>Project unavailable. <a href="portfolio.html">Explore the portfolio</a></p>'
 else{
 $('h1').textContent=p.name
 document.title=p.name+' | '+brand.name
 $('#detail').innerHTML=`<div class="split"><div id="gallery">${img(p.image,p.category)}<div class="row"><button aria-label="Previous image">←</button><span role="status"></span><button aria-label="Next image">→</button>${save(p)}</div>Illustrative gallery with alternate concepts</div>
 <div><small>${p.category} · ${p.location}</small><h2>${money(p.budget)}</h2>${p.style} · ${p.area} sq ft · ${p.weeks} weeks<p>${p.description} ${p.details}</p><p>${p.concept}</p>
 <h3>Materials and palette</h3>${p.materials.join(', ')}<div class="row">${p.palette.map(c=>`<span><i style="background:${c}"></i>${c}</span>`).join('')}</div>
 <h3>Highlights</h3>${p.features.join(' · ')}<p><a class="btn" href="contact.html?id=${p.id}">Request a similar design ↗</a></p></div></div><h2>Related projects</h2><div id="cards" class="grid"></div>`
 let index=0
 function show(d){
 index=(index+d+3)%3
 $('#gallery img').src='assets/images/'+p.gallery[index]
 $('#gallery img').alt=p.category+' concept '+(index+1)
 $('#gallery span').textContent=(index+1)+' / 3'
 }
 show(0)
 document.querySelectorAll('#gallery button:not(.save)').forEach((b,i)=>b.onclick=()=>show(i?1:-1))
 $('#gallery').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))show(e.key==='ArrowLeft'?-1:1)}
 cards(data.filter(x=>x.category===p.category&&x!==p).slice(0,3))
 }
}
if($('#filters')){
 const f=$('#filters'),cat=rooms[page]
 const sorts={Featured:(a,b)=>b.featured-a.featured,Budget:(a,b)=>a.budget-b.budget,'Highest budget':(a,b)=>b.budget-a.budget,Area:(a,b)=>a.area-b.area,'Largest area':(a,b)=>b.area-a.area,Name:(a,b)=>a.name.localeCompare(b.name)}
 const fields={q:'Search',...(!cat&&{category:'Category'}),style:'Style',location:'Location',min:'Minimum ₹',max:'Maximum ₹',sort:'Sort by'}
 f.innerHTML=Object.entries(fields).map(([k,n])=>{
 const choices=k==='sort'?Object.keys(sorts):['category','style','location'].includes(k)?[...new Set(data.map(p=>p[k]))]:null
 return `<label>${n}${choices?`<select name="${k}">${k==='sort'?'':'<option value="">All</option>'}${choices.map(v=>'<option>'+v+'</option>').join('')}</select>`:`<input name="${k}" ${k==='q'?'type="search" maxlength="80"':'type="number" min="0" max="100000000"'}>`}</label>`
 }).join('')+'<button type="reset">Clear all filters</button>'
 for(const el of f.elements){
 if(!el.name||!params.has(el.name))continue
 el.value=params.get(el.name).slice(0,80)
 if(!el.validity.valid)el.value=''
 if(el.selectedIndex===-1)el.selectedIndex=0
 }
 function render(num=1){
 const url=new URLSearchParams(new FormData(f))
 for(const [k,v] of [...url])if(!v||!f.elements.namedItem(k).validity.valid)url.delete(k)
 const {q='',category=cat,style,location:place,min=0,max=Infinity,sort}=Object.fromEntries(url)
 const list=data.filter(p=>(!category||category===p.category)&&(!style||style===p.style)&&(!place||place===p.location)&&p.budget>=+min&&p.budget<=+max&&[p.name,p.style,p.category,p.location,p.description,p.id].join(' ').toLowerCase().includes(q.trim().toLowerCase())).sort(sorts[sort])
 const total=Math.ceil(list.length/9)
 if(!Number.isInteger(num)||num<1||num>total)num=1
 if(num>1)url.set('page',num)
 history.replaceState(null,'','?'+url)
 $('#count').textContent=list.length+' designs · Illustrative budgets'
 cards(list.slice(num*9-9,num*9))
 $('#pages').innerHTML=Array.from({length:total},(_,i)=>`<button aria-label="Page ${i+1}" ${num===i+1?'aria-current="page"':''}>${i+1}</button>`).join('')
 }
 f.oninput=()=>render()
 f.onsubmit=e=>e.preventDefault()
 f.onreset=()=>setTimeout(()=>render())
 $('#pages').onclick=e=>{if(e.target.matches('button')){render(+e.target.textContent);$('#count').tabIndex=-1;$('#count').focus()}}
 render(Number(params.get('page')))
 $('#compare').innerHTML='<h2>Conceptual transformations</h2><p>Drag or use the arrow keys to compare each imagined space.</p>'+cats.map((c,i)=>cat&&cat!==c?'':`<h3>${c}</h3><div class="compare">${img(i+'1.webp','Furnished '+c)}${img(i+'0.webp','Empty room')}<b>Before</b><b>After</b><input type="range" aria-label="Before and after · ${c}"></div>`).join('')
 document.querySelectorAll('.compare input').forEach(el=>el.oninput=()=>el.parentNode.style.setProperty('--split',el.value+'%'))
}
if(page==='cost-estimator')estimate(money)
if(page==='contact')contact(project,params,money)
