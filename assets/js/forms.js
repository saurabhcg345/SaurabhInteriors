import {brand,rooms,rates} from './config.js'
const properties=['Apartment','Villa','Office','Other']
const select=(name,list)=>`<label>${name}<select required name="${name}">${list.map(v=>'<option>'+v+'</option>').join('')}</select></label>`
const field=(name,attrs='')=>`<label>${name}<input required name="${name}" ${attrs}></label>`
const area=field('Area (sq ft)','type="number" min="50" max="20000"')
const property=select('Property',properties)
export function estimate(money){
 const box=document.querySelector('#estimate')
 const checks=table=>Object.entries(table).map(([n,v])=>['Bedrooms','Bathrooms'].includes(n)?field(n,'type="number" min="0" max="20" value="0"'):`<label><input type="checkbox" name="${n}"> ${n}</label>`).join('')
 box.innerHTML=`<form><div class="grid">${property+area+select('Package',Object.keys(rates.packages))}</div>
 <h2>Rooms</h2>${checks(rates.rooms)}<h2>Finishes</h2>${checks(rates.extras)}
 ${field('Custom allowance (₹)','type="number" min="0" max="10000000" value="0"')}<label>Custom work (optional)<textarea maxlength="300"></textarea></label>
 <button type="reset">Reset estimate</button></form><div><div id="result" role="status"></div>
 <details><summary>Rates and assumptions</summary>Base planning and coordination ₹${rates.base}/sq ft. Room fit-outs per unit exclude optional finishes. Each finish covers the full property area once. Property type is descriptive. Package multiplier applies to base and room fit-outs only. Custom work uses your allowance. Add ${rates.contingency*100}% contingency, rounded to rupees.
 ${[rates.packages,rates.rooms,rates.extras].map((t,i)=>'<p>'+Object.entries(t).map(([n,v])=>n+' '+(i?'₹':'×')+v+(i===2?'/sq ft':'')).join(' · ')+'</p>').join('')}</details></div>`
 const f=box.querySelector('form'),out=document.querySelector('#result')
 f.querySelector('input').defaultValue=1000
 function calculate(){
 const d=Object.fromEntries(new FormData(f)),a=+d['Area (sq ft)'],m=rates.packages[d.Package]
 if(!f.checkValidity()||!m||(+d.Bedrooms*70 + +d.Bathrooms*20 + (d['Living room']?80:0)+(d['Modular kitchen']?40:0)+(d['Office interior']?50:0))>a){
 out.textContent='Check the input limits and allow enough area for the selected rooms.';return
 }
 const costs={'Base interiors':Math.round(a*rates.base*m)}
 for(const [n,v] of Object.entries(rates.rooms))costs[n]=Math.round((d[n]==='on'?1:+d[n]||0)*v*m)
 for(const [n,v] of Object.entries(rates.extras))costs[n]=d[n]?v*a:0
 costs.Customization=+d['Custom allowance (₹)']
 const subtotal=Object.values(costs).reduce((x,y)=>x+y)
 costs.Contingency=Math.round(subtotal*rates.contingency)
 const total=subtotal+costs.Contingency
 const query=new URLSearchParams({property:d.Property,area:a,package:d.Package,total})
 out.innerHTML=`<small>Illustrative estimate</small><h2>${money(total)}</h2>${money(total/a)} per sq ft<p>Demo only. Rates are unverified and this estimate is non-binding.</p>
 ${Object.entries(costs).map(([n,v])=>`<div>${n} · ${money(v)}<meter aria-label="${n}" value="${v}" max="${total}"></meter></div>`).join('')}
 <div class="row"><button type="button">Print / Save PDF</button><a class="btn" href="contact.html?${query}">Discuss estimate ↗</a></div>`
 out.querySelector('button').onclick=()=>window.print()
 }
 f.oninput=calculate
 f.onsubmit=e=>e.preventDefault()
 f.onreset=()=>setTimeout(calculate)
 calculate()
}
export function contact(p,params,money){
 const box=document.querySelector('#contact')
 const categories=['Full home',...Object.values(rooms),'Furniture and storage','Lighting','Space planning','Renovation','Materials and colour']
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:brand.zone}).format(new Date())
 box.innerHTML=`<p>Demo address · ${brand.email}. Prepare a draft in your email app. Nothing is sent or booked here. Use sample details only.</p>
 <form autocomplete="off"><div class="grid">${field('Full name','maxlength="80" pattern=".*\\S.*"')+field('Email','type="email" maxlength="120" pattern=".+@.+[.].+"')+field('Indian mobile (10 digits)','type="tel" inputmode="numeric" pattern="[6-9][0-9]{9}"')+field('Location','maxlength="80" pattern=".*\\S.*"')+property+select('Design category',categories)+area+select('Budget range',['Under ₹5 lakh','₹5–10 lakh','₹10–25 lakh','₹25 lakh and above'])+field('Preferred date','type="date" min="'+today()+'"')}</div>
 <label>Additional requirements (optional)<textarea name="Requirements" maxlength="600"></textarea></label>
 <p id="brief"></p><p role="alert"></p><button>Prepare email draft ↗</button></form>`
 const f=box.querySelector('form'),get=n=>f.elements.namedItem(n)
 const a=Number(params.get('area')),t=Number(params.get('total')),pkg=params.get('package'),prop=params.get('property')
 let summary='',budget=0
 if(p){
 get('Design category').value=p.category
 get('Location').value=p.location
 get('Area (sq ft)').value=p.area

 summary='Inspired by '+p.id+' · '+p.name
 budget=p.budget
 }else if(Number.isInteger(a)&&a>=50&&a<=20000&&Number.isInteger(t)&&t>0&&t<=1e8&&Object.hasOwn(rates.packages,pkg)&&properties.includes(prop)){
 get('Area (sq ft)').value=a
 get('Property').value=prop
 if(prop==='Office')get('Design category').value=categories[4]
 budget=t
 summary='Illustrative '+pkg+' estimate · '+money(t)
 }else if(/^[0-9]$/.test(params.get('service')))get('Design category').selectedIndex=Number(params.get('service'))
 if(get('Design category').value===categories[4])get('Property').value='Office'
 get('Budget range').selectedIndex=[500000,1000000,2500000,Infinity].findIndex(v=>budget<v)
 box.querySelector('#brief').textContent=summary
 const alert=box.querySelector('[role=alert]')
 f.addEventListener('invalid',e=>{
 if(e.target===f.querySelector(':invalid'))alert.textContent=e.target.name+' — '+e.target.validationMessage
 },true)
 f.oninput=()=>{alert.textContent=''}
 f.onsubmit=e=>{
 e.preventDefault()
 get('Preferred date').min=today()
 if(!f.reportValidity())return
 alert.textContent='Draft requested. Check your email application.'
 const body=[summary,...Array.from(new FormData(f),([n,v])=>n+' — '+v)].join('\r\n')
 const draft='mailto:'+brand.email+'?subject='+encodeURIComponent(brand.name+' consultation')+'&body='+encodeURIComponent(body)
 const a=document.createElement('a')
 a.href=draft
 a.click()
 }
}
