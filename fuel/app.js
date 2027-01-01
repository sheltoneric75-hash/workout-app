const $=s=>document.querySelector(s), modal=$('dialog'), person=$('#person')
const keys=['Calories','Protein','Carbs','Fat'], meals=['Pre-workout','Breakfast','Lunch','Dinner','Snacks']
const blank=()=>({log:{},foods:[],weight:{},goal:[]})
function loadFuel(){try{const x=JSON.parse(localStorage.forgeV1||'null');if(x&&x.Eric&&x.Natalie&&['Eric','Natalie'].includes(x.active))return x}catch{}return {Eric:blank(),Natalie:blank(),active:'Eric'}}
const db=loadFuel()
person.value=db.active
let p=db[db.active],date=new Date(),page='Today',meal=1,parts=null,stop,epoch=0
const day=d=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
const entries=()=>p.log[day(date)]||[]
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=n=>Math.round(n*100)/100
const sum=list=>{
 const out={}
 for(const f of list)for(const [k,v] of Object.entries(f.values))out[k]=(out[k]||0)+v*f.qty
 return out
}
const field=(name,value='',type='number',id=name)=>'<label>'+esc(name)+'<input required '+(type==='number'?'min="0" step="any" ':'')+'type="'+type+'" id="'+id+'" value="'+esc(value)+'"></label>'
const btn=(label,fn,cls='')=>'<button type=button class="'+cls+'" onclick="'+fn+'">'+label+'</button>'
const submit=t=>'<button class="wide primary">'+t+'</button>'
const stats=v=>keys.map((k,i)=>fmt(v[k]||0)+(i?'g '+k.toLowerCase():' kcal')).join(' · ')
function save(){
 try{localStorage.forgeV1=JSON.stringify(db)}catch{alert('Storage full or disabled. Export a backup before closing.')}
 render()
}
function closeSheet(){epoch++;stop?.();stop=null;modal.close()}
modal.oncancel=closeSheet
function sheet(title,body,fn){
 closeSheet()
 modal.innerHTML='<div class=row><h2>'+esc(title)+'</h2>'+btn('✕','closeSheet()')+'</div>'+body
 modal.showModal();modal.scrollTop=0
 if(fn)modal.querySelector('form').onsubmit=e=>{e.preventDefault();fn()}
}
function go(x){page=x;parts=null;render();scrollTo(0,0)}
person.onchange=()=>{db.active=person.value;p=db[db.active];go('Today');save()}
function shift(n){date.setDate(date.getDate()+n);render()}
function render(){
 $('#fuel-tabs').innerHTML=['Today','Diary','Scan','Trends','Profile'].map(x=>btn(x==='Scan'?'▥ Scan':x,x==='Scan'?'parts=null;scan()':"go('"+x+"')",x==='Scan'?'scan':page===x?'active':'')).join('')
 const list=entries(),v=sum(list),g=p.goal,c=Math.round(v.Calories||0)
 const pct=i=>(g[i]>0?Math.max(0,Math.min(100,(v[keys[i]]||0)*100/g[i])):0)+'%'
 const header='<div class=row>'+btn('‹','shift(-1)')+'<h1>'+(day(date)===day(new Date())?'Today':date.toLocaleDateString('en-US',{month:'short',day:'numeric'}))+'</h1>'+btn('›','shift(1)')+'</div>'
 const hero='<div class=hero><div class=row><div><small>ENERGY · KCAL</small><div class=big>'+c+'</div>'+(g.length?Math.abs(g[0]-c)+(c>g[0]?' over':' left')+' of '+g[0]:btn('Set targets →','go(\'Profile\')'))+'</div><div class=ring style="--p:'+pct(0)+'">'+(g[0]>0?Math.round(c*100/g[0])+'%':'kcal')+'</div></div><div class=grid>'+keys.slice(1).map((k,i)=>'<div>'+k+'<div class=track><div style="--p:'+pct(i+1)+';--c:'+['#e5be74','#c7a2e5','#8fb6da'][i]+'"></div></div>'+fmt(v[k]||0)+'<small> / '+(g[i+1]??'–')+'g</small></div>').join('')+'</div></div>'
 const diary=meals.map((m,i)=>{
 const a=list.filter(f=>f.meal===i)
 return '<section><div class=row><b>'+m+'</b><small>'+fmt(sum(a).Calories||0)+' kcal</small>'+btn('＋','add('+i+')')+'</div>'+a.map(f=>btn(esc(f.name)+'<br><small>'+f.qty+' × '+esc(f.unit)+' · '+fmt(f.qty*(f.values.Calories||0))+' kcal</small>','edit('+list.indexOf(f)+')','wide item')).join('')+'</section>'
 }).join('')
 $('main').innerHTML=page==='Profile'?profile():page==='Trends'?trends():header+hero+'<details><summary>All logged nutrients</summary>'+Object.entries(v).map(([k,n])=>esc(k)+' · '+fmt(n)+'<br>').join('')+'<p>Only reported values count. Missing nutrients can make totals incomplete. Units are listed separately.</p></details><div class=row><h2>Meals</h2>'+btn('Copy yesterday','copyDay()')+'</div>'+diary+(page==='Diary'?btn('Build a recipe','recipe()','wide'):'')
}
function copyDay(){
 const d=new Date(date);d.setDate(d.getDate()-1)
 const a=p.log[day(d)]
 if(!a?.length)return alert('No entries the previous day.')
 if(confirm('Append '+a.length+' entries?')){p.log[day(date)]=entries().concat(structuredClone(a));save()}
}
function edit(i){food(entries()[i],i)}
let results=[]
function add(i,keep=false){
 meal=i;if(!keep)parts=null
 sheet(parts?'Add ingredient':meals[i],'<form><label>Food name or barcode<input id=q required type=search></label>'+submit('Search foods')+'</form><div class=wrap>'+btn('▥ Scan','scan()')+btn('Manual entry','food()')+(parts?btn('Back to recipe','recipe(true)'):btn('New recipe','recipe()'))+'</div><div id=hits></div><p>Data from <a href="https://world.openfoodfacts.org" target=_blank>Open Food Facts</a> (ODbL) and USDA FoodData Central.</p>',()=>lookup($('#q').value.trim()))
 show(p.foods,'Saved foods')
}
function show(a,title){
 results=a
 $('#hits').innerHTML='<h2>'+esc(title)+'</h2>'+a.map((f,i)=>btn(esc(f.name)+'<br><small>'+esc(f.unit)+' · '+(f.values.Calories??'–')+' kcal</small>','food(results['+i+'])','wide item')).join('')
}
async function lookup(q){
 const local=p.foods.filter(f=>f.code===q||f.name.toLowerCase().includes(q.toLowerCase()))
 if(/^\d{8,14}$/.test(q)&&local.some(f=>f.code===q))return food(local.find(f=>f.code===q))
 const id=++epoch;show(local,'Searching…')
 try{
 const r=await fetch('/api/foods?q='+encodeURIComponent(q))
 if(!r.ok)throw Error()
 const a=await r.json()
 if(id!==epoch)return
 if(a.length===1&&/^\d+$/.test(q))return food(a[0])
 show(local.concat(a),a.length||local.length?'Matches':'No match · enter manually')
 }catch{if(id===epoch)show(local,'Online search unavailable · saved foods')}
}
function food(f={},index=-1){
 const v=f.values||{},code=f.code||($('#q')?.value.match(/^\d{8,14}$/)?.[0]||'')
 const extras=[...new Set([...Object.keys(v),'fiber (g)','sugars (g)','sodium (g)'])].filter(k=>!keys.includes(k))
 sheet(parts?'Ingredient':'Review food','<form>'+field('Food',f.name,'text','name')+field('One unit',f.unit||'serving','text','unit')+'<p>'+esc(f.source||'Personal entry')+' · Check values per unit against the label. Macros in grams.</p><div class=row>'+keys.map(k=>field(k,v[k])).join('')+'</div><details><summary>Barcode & other nutrients</summary>'+field('Barcode',code,'text','code').replace('required','')+extras.map((k,i)=>field(k,v[k],'number','x'+i).replace('required','')).join('')+'</details>'+field('Number of units',f.qty??1,'number','qty')+(parts?'':'<select id=meal>'+meals.map((m,i)=>'<option '+(i===(f.meal??meal)?'selected':'')+'>'+m+'</option>').join('')+'</select>')+'<p id=total></p>'+submit(parts?'Add ingredient':index<0?'Log food':'Save changes')+'</form>'+(index>=0?btn('Delete entry','removeEntry('+index+')','wide'):''),()=>{
 if(!+$('#qty').value||!$('#name').value.trim())return alert('Enter a name and positive quantity.')
 const values=read()
 const item={...f,name:$('#name').value.trim(),unit:$('#unit').value,code:$('#code').value.trim(),values,qty:+$('#qty').value,meal:$('#meal')?.selectedIndex??meal}
 if(parts){parts.items.push(item);return recipe(true)}
 const list=entries();list[index<0?list.length:index]=item;p.log[day(date)]=list
 p.foods=[{...item,meal:null,qty:1},...p.foods.filter(x=>item.code?x.code!==item.code:x.name!==item.name||x.unit!==item.unit)]
 closeSheet();save()
 })
 function read(){return Object.fromEntries([...keys.map(k=>[k,+$('#'+k).value]),...extras.flatMap((k,i)=>$('#x'+i).value===''?[]:[[k,+$('#x'+i).value]])])}
 const form=$('dialog form');form.oninput=()=>$('#total').textContent=stats(sum([{values:read(),qty:+$('#qty').value}]))
 form.oninput()
}
function removeEntry(i){entries().splice(i,1);closeSheet();save()}
function recipe(back=false){
 if(!back)parts={items:[],name:'',unit:'serving',n:1}
 const a=parts,v=sum(a.items)
 sheet('Recipe','<form>'+field('Name',a.name,'text','recipeName')+a.items.map((f,i)=>'<div class=row>'+esc(f.name)+' × '+f.qty+btn('−','parts.items.splice('+i+',1);recipe(true)')+'</div>').join('')+btn('＋ Ingredient','add(meal,true)','wide')+'<p>'+stats(v)+'</p>'+field('Total servings or finished grams',a.n,'number','yieldN')+field('Unit (serving or g)',a.unit,'text','yieldUnit')+submit('Review per unit')+'</form>',()=>{
 if(!a.items.length||!a.n)return alert('Add ingredients and a positive yield.')
 parts=null;food({name:a.name,unit:a.unit,values:Object.fromEntries(Object.entries(v).map(([k,n])=>[k,n/a.n])),source:'Recipe'})
 })
 $('dialog form').oninput=()=>Object.assign(a,{name:$('#recipeName').value,n:+$('#yieldN').value,unit:$('#yieldUnit').value})
}
async function scan(){
 sheet('Scan a barcode','<video muted playsinline autoplay></video><p id=status>Starting rear camera…</p>'+btn('Enter barcode instead','add(meal,!!parts)','wide'))
 const id=epoch
 try{
 if(!window.ZXingBrowser)await new Promise((ok,fail)=>{
 const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/zxing-browser.min.js';s.onload=ok;s.onerror=fail;document.head.append(s)
 })
 if(epoch!==id)return
 const reader=new ZXingBrowser.BrowserMultiFormatReader()
 const controls=await reader.decodeFromConstraints({video:{facingMode:{ideal:'environment'}},audio:false},$('video'),(result,error,c)=>{
 if(epoch!==id)return c.stop()
 if(result&&/^\d{8,14}$/.test(result.getText())){
 c.stop();add(meal,!!parts);$('#q').value=result.getText();lookup(result.getText())
 }
 })
 if(epoch!==id)return controls.stop()
 stop=()=>controls.stop()
 $('#status').textContent='Center the entire barcode in the frame.'
 }catch{if(epoch===id)$('#status').textContent='Camera unavailable. Check HTTPS, camera permission and internet access, or type the code.'}
}
function profile(){
 return '<h1>'+db.active+'’s targets</h1><section>'+targetForm()+'</section><section><h2>On this device</h2><p>Profiles share this browser and have no passcode. Clearing site data removes both diaries. <a href="/settings/">Back up all Forge OS data in Settings</a>. The standalone Fuel diary stays independent.</p>'+btn('Export both profiles','backup()','wide')+'<label>Import '+db.active+' from existing Fuel backup<input type=file accept=".json,application/json" onchange="restore(this.files[0])"></label><p>For migration, open the <a href="https://forge-fuel.netlify.app/">standalone Fuel app</a>, export a backup under Profile, then select that JSON here.</p><p>Imports only the selected profile. Existing logged days and goals are kept; missing days and saved foods are added. The original Fuel app is unchanged.</p></section>'
}
const factors=[4,4,9]
function initialSplit(){
 if(Array.isArray(p.split)&&p.split.length===3&&p.split.every(x=>Number.isInteger(x)&&x>=0&&x<=100&&x%5===0)&&p.split.reduce((a,b)=>a+b,0)===100)return p.split
 const energy=factors.map((k,i)=>k*p.goal[i+1])
 const total=energy.reduce((a,b)=>a+b,0)
 if(!(total>0))return [40,40,20]
 // Allocate twenty 5% steps by largest remainder for older gram targets.
 const raw=energy.map(x=>20*x/total),steps=raw.map(Math.floor)
 const order=[0,1,2].sort((a,b)=>(raw[b]-steps[b])-(raw[a]-steps[a]))
 const remaining=20-steps[0]-steps[1]-steps[2]
 for(let i=0;i<remaining;i++)steps[order[i]]++
 return steps.map(n=>5*n)
}
function grams(c,s){return s.map((n,i)=>Math.round(c*n/factors[i])/100)}
function targetForm(){
 const s=initialSplit(),c=p.goal[0],g=grams(c,s)
 return `<form oninput="updateSplit()" onchange="updateSplit()" onsubmit="event.preventDefault();targets()">
 ${field('Daily calories (kcal)',c,'number','g0')}
 ${btn('Estimate my calories','estimate()','wide')}
 <h2>Macro split</h2>
 <p>Choose each share of daily calories in 5% steps.</p>
 ${c&&!p.split?'<p>Your current targets are '+p.goal.slice(1).map(x=>esc(x)+' g').join(' / ')+'. This rounded split applies only after saving.</p>':''}
 ${keys.slice(1).map((k,i)=>`<div class="macro row"><label for="g${i+1}">${k}</label>
 <select id="g${i+1}">${Array.from({length:21},(_,j)=>'<option value="'+j*5+'" '+(j*5===s[i]?'selected':'')+'>'+j*5+'%</option>').join('')}</select>
 <b id="grams${i}">${c?g[i]+' g':'–'}</b></div>`).join('')}
 <div class="splitbar">${s.map((n,i)=>'<span id="bar'+i+'" style="width:'+n+'%"></span>').join('')}</div>
 <p id="balance" aria-live="polite">100% allocated${c?'':' · Enter daily calories to see grams'}</p>
 <button id="saveGoals" class="wide primary" ${c?'':'disabled'}>Save daily targets</button></form>`
}
function updateSplit(){
 const c=+$('#g0').value,s=factors.map((_,i)=>+$('#g'+(i+1)).value)
 const total=s.reduce((a,b)=>a+b,0),g=grams(c,s)
 g.forEach((v,i)=>{
  $('#grams'+i).textContent=c>0?v+' g':'–'
  $('#bar'+i).style.width=s[i]+'%'
 })
 $('#balance').textContent=total+'% allocated'+(total!==100?' · '+(total>100?'Remove ':'Add ')+Math.abs(100-total)+' percentage points':c>0?'':' · Enter daily calories to see grams')
 $('#balance').style.color=total===100?'':'#ae3617'
 $('#saveGoals').disabled=total!==100||!(c>0)
 return {c,s,g}
}
function targets(){
 const {c,s,g}=updateSplit()
 if($('#saveGoals').disabled)return
 p.split=s;p.goal=[c,...g];go('Today');save()
}
function estimate(){
 sheet('Estimate daily targets','<form><p>Adult maintenance estimate using Mifflin–St Jeor. Adjust before saving.</p>'+field('Age','','number','age')+field('Height (inches)','','number','height')+field('Weight (lb)','','number','lb')+'<label>Equation<select id=sex><option value=5>Male</option><option value=-161>Female</option></select></label><label>Activity<select id=activity><option value=1.2>Sedentary</option><option value=1.375>Light</option><option value=1.55>Moderate</option><option value=1.725>Very active</option></select></label><p>This is an estimated maintenance amount, not a weight-loss prescription.</p><p>Your selected macro split stays the same.</p>'+submit('Use calorie estimate')+'</form>',()=>{
 const n=k=>+$('#'+k).value
 const c=Math.round((10*n('lb')/2.20462+6.25*n('height')*2.54-5*n('age')+n('sex'))*n('activity'))
 if(n('age')<18||n('age')>100||n('height')<48||n('height')>96||n('lb')<85||n('lb')>700||!Number.isFinite(c)||c<=0)return alert('Check adult measurements. The calculator is limited to typical adult inputs.')
 closeSheet();$('#g0').value=c;updateSplit()
 })
}
function trends(){
 const days=Object.keys(p.log).filter(k=>p.log[k].length).sort().reverse()
 return '<h1>Trends</h1>'+[7,30].map(n=>{
 const d=new Date();d.setDate(d.getDate()-n+1)
 const a=days.filter(k=>k>=day(d)&&k<=day(new Date()))
 const v=sum(a.flatMap(k=>p.log[k]))
 return '<section><b>Last '+n+' days</b><p>'+a.length+' logged days · daily average</p>'+(a.length?stats(Object.fromEntries(keys.map(k=>[k,(v[k]||0)/a.length]))):'No entries yet')+'</section>'
 }).join('')+'<section><form onsubmit="event.preventDefault();p.weight[day(date)]=+document.querySelector(\'#weight\').value;save()">'+field('Weight (lb) · '+day(date),p.weight[day(date)],'number','weight')+submit('Log weight')+'</form>'+Object.keys(p.weight).sort().reverse().map(k=>'<p>'+esc(k)+' · '+esc(p.weight[k])+' lb</p>').join('')+'</section><h2>Daily totals</h2>'+days.map(k=>'<section>'+esc(k)+'<p>'+stats(sum(p.log[k]))+'</p></section>').join('')
}
function backup(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='ForgeFuel-'+day(new Date())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function validateProfile(x){
 if(!x||typeof x!=='object'||!Array.isArray(x.goal)||!Array.isArray(x.foods)||!x.weight||!x.log||Array.isArray(x.log)||Array.isArray(x.weight))throw Error('Invalid profile')
 const safeObj=o=>o&&typeof o==='object'&&!Array.isArray(o)&&!Object.keys(o).some(k=>['__proto__','constructor','prototype'].includes(k))
 const goodFood=f=>safeObj(f)&&typeof f.name==='string'&&f.name.length<=1000&&safeObj(f.values)&&Object.values(f.values).every(v=>Number.isFinite(v)&&v>=0)&&Number.isFinite(f.qty)&&f.qty>0
 if(!safeObj(x.log)||!safeObj(x.weight)||x.foods.some(f=>!goodFood(f))||Object.entries(x.log).some(([d,a])=>!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Array.isArray(a)||a.some(f=>!goodFood(f)))||Object.entries(x.weight).some(([d,v])=>!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(v)||v<0)||x.goal.some(v=>!Number.isFinite(v)||v<0))throw Error('Invalid food or measurement records')
 return x
}
function mergeProfile(local,remote){
 const signature=f=>f.code?'code:'+f.code:'food:'+String(f.name).toLowerCase()+'|'+String(f.unit).toLowerCase()
 const foods=new Map(remote.foods.map(f=>[signature(f),f]));for(const f of local.foods)foods.set(signature(f),f)
 const log={...remote.log};for(const [d,a] of Object.entries(local.log))if(a.length||!(d in log))log[d]=a
 return {...remote,...local,log,foods:[...foods.values()],weight:{...remote.weight,...local.weight},goal:local.goal.length?local.goal:remote.goal,split:local.goal.length?local.split:remote.split}
}
async function restore(file){
 if(!file)return
 try{
 if(file.size>10000000)throw Error('Backup too large')
 const b=JSON.parse(await file.text()),remote=validateProfile(b.format==='forge-os-full'?b.data?.forgeV1?.[db.active]:b[db.active])
 const who=db.active,days=Object.values(remote.log).filter(a=>a.length).length
 if(!confirm('Import '+who+'’s '+days+' logged days? Existing entries and targets will be kept.'))return
 const next=mergeProfile(p,remote)
 const merged={...db,[who]:next}
 localStorage.forgeV1=JSON.stringify(merged)
 db[who]=next;p=next;go('Today');alert('Imported '+who+'’s profile. Your standalone Fuel app is unchanged.')
 }catch(e){alert('Unable to restore: '+e.message)}
}
render()
