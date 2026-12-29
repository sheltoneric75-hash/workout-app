const headers={'User-Agent':'ForgeFuel/1.0 (personal food diary, '+'forge-fit-workout-app.netlify.app'+')'}
async function get(url){
 const r=await fetch(url,{headers,signal:AbortSignal.timeout(6000)})
 if(!r.ok)throw Error('Lookup unavailable')
 return r.json()
}
async function lookup(req,res){
 const q=String(req.query.q||'').trim().slice(0,100)
 const code=/^\d{8,14}$/.test(q)
 if(!q)return res.status(400).json([])
 if(code)try{
 const {product:p}=await get('https://world.openfoodfacts.org/api/v2/product/'+q+'.json?fields=product_name,brands,nutriments,serving_size,nutrition_data_per')
 if(p?.product_name&&p.nutriments){
 const n=p.nutriments, serving=n['energy-kcal_serving']!=null
 const suffix=serving?'_serving':'_100g'
 const values={}
 for(const [k,v] of Object.entries(n))if(k.endsWith(suffix)&&Number.isFinite(v)){
 const key=k.slice(0,-suffix.length)
 const unit=n[key+'_unit']||'g'
 values[({'energy-kcal':'Calories',proteins:'Protein',carbohydrates:'Carbs',fat:'Fat'})[key]||key+' ('+(/^(energy|energy-kj)$/.test(key)?'kJ':unit==='%'?'%':'g')+')']=v
 }
 if(['Calories','Protein','Carbs','Fat'].every(k=>k in values))return res.json([{name:[p.brands,p.product_name].filter(Boolean).join(' · '),unit:serving?p.serving_size||'serving':'100 g / ml',values,code:q,source:'Open Food Facts'}])
 }
 }catch{}
 try{
 const data=await get('https://api.nal.usda.gov/fdc/v1/foods/search?api_key='+encodeURIComponent(globalThis.Netlify?.env?.get('USDA_API_KEY')||process.env.USDA_API_KEY||'DEMO_KEY')+'&pageSize=24&query='+encodeURIComponent(q))
 const norm=x=>String(x).replace(/^0+/,'')
 res.json((data.foods||[]).filter(f=>!code||norm(f.gtinUpc)===norm(q)).map(f=>{
 const values={}
 for(const n of f.foodNutrients||[]){
 const key=({1008:'Calories',2047:'Calories',2048:'Calories',1003:'Protein',1005:'Carbs',1004:'Fat'})[n.nutrientId]||n.nutrientName+' ('+n.unitName+')'
 if(Number.isFinite(n.value))values[key]=n.value
 }
 return {name:[f.brandOwner,f.description].filter(Boolean).join(' · '),values,unit:'100 g',source:'USDA',code:code?q:f.gtinUpc||''}
 }))
 }catch{res.status(503).json([])}
}

export const config = { path: '/api/foods', method: 'GET' }
export default async function foods(request) {
  const q = new URL(request.url).searchParams.get('q') || '';
  let status=200,result=[];
  const response={status(code){status=code;return this},json(data){result=data;return this}};
  await lookup({query:{q}},response);
  return Response.json(result,{status,headers:{'Cache-Control':'no-store'}});
}
