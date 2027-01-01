/* Versioned, local-only Forge OS backups. No page or module storage keys are changed. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ForgeBackup = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const FORMAT = 'forge-os-full', VERSION = 3;
  const FIT = 'forge.rebuild.v1', OLY = 'forge.olympus.v1', HEALTH = 'forge.os.health.v1',
    CHECK = 'forge.os.checkins.v1', FUEL = 'forgeV1', LEGACY = 'workout_logs_v2';
  const KEYS = Object.freeze([FIT, OLY, HEALTH, CHECK, FUEL, LEGACY]);
  const LABELS = {[FIT]:'Fit', [OLY]:'Olympus', [HEALTH]:'Apple Health', [CHECK]:'Recovery', [FUEL]:'Fuel', [LEGACY]:'Legacy training'};
  const LAST_EXPORT = 'forge.os.backup.lastExport.v1';
  const MAX_BYTES = 20_000_000;
  const own = (x,k) => Object.prototype.hasOwnProperty.call(x,k);
  const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const text = x => typeof x === 'string';
  const number = x => typeof x === 'number' && Number.isFinite(x);
  const range = (x,min=0,max=Number.MAX_SAFE_INTEGER) => number(x) && x>=min && x<=max;
  const integer = (x,min,max) => Number.isInteger(x) && range(x,min,max);
  const date = x => text(x) && /^\d{4}-\d{2}-\d{2}$/.test(x) && Number.isFinite(Date.parse(x));
  const id = x => text(x) && /^[\w-]{1,100}$/.test(x);
  const nonempty = x => text(x) && x.trim().length>0;
  const optional = (x,k,test) => !own(x,k) || test(x[k]);
  const isScalar = x => text(x) || number(x) || typeof x === 'boolean' || x===null;
  const metricKeys = ['steps','exercise','energy','workouts','rhr','hrv','vo2'];
  const clone = x => JSON.parse(JSON.stringify(x));

  function clean(x,depth=0) {
    if (depth>20) throw Error('Unexpected backup structure.');
    if (typeof x==='number' && !Number.isFinite(x)) throw Error('Invalid numeric value.');
    if (Array.isArray(x)) {
      if (x.length>200000) throw Error('Backup array is too large.');
      x.forEach(v=>clean(v,depth+1));
    } else if (obj(x)) {
      for (const [k,v] of Object.entries(x)) {
        if (['__proto__','prototype','constructor'].includes(k)) throw Error('Invalid backup key.');
        clean(v,depth+1);
      }
    } else if (!isScalar(x)) throw Error('Invalid backup value.');
  }

  const safeSetValue = x => x==='' || ((number(x)||text(x)) && Number.isFinite(Number(x)) &&
    !/[<>"'&]/.test(String(x)));
  const strength = x => obj(x.logs) && optional(x,'count',n=>integer(n,0,1e9)) &&
    Object.entries(x.logs).every(([d,l])=>/^(0|[1-9]\d?)$/.test(d) && +d<=55 &&
      obj(l) && obj(l.sets) && optional(l,'r',n=>integer(n,0,3)) &&
      optional(l,'f',n=>integer(n,0,3)) && optional(l,'finished',n=>typeof n==='boolean') &&
      optional(l,'plan',text) && Object.values(l.sets).every(a=>Array.isArray(a) &&
        a.length<=1000 && a.every(s=>obj(s) && optional(s,'lb',safeSetValue) &&
          optional(s,'rep',safeSetValue) && optional(s,'ok',n=>typeof n==='boolean'))));
  const moves = x => Array.isArray(x) && x.length>0 && x.length<=30 &&
    x.every(m=>Array.isArray(m) && m.length===2 && m.every(nonempty));
  const mode = x => x==='amrap'||x==='rounds';
  const session = x => obj(x) && id(x.workout) && nonempty(x.name) && mode(x.mode) &&
    range(x.weight,1,200) && range(x.target,1,30) && range(x.minutes,1,90) &&
    range(x.rest,0,600) && integer(x.rounds,0,100000) && range(x.elapsed) &&
    optional(x,'note',text);
  const custom = x => obj(x) && id(x.id) && nonempty(x.name) && mode(x.mode) &&
    range(x.rounds,1,30) && range(x.minutes,1,90) && range(x.rest,0,600) && moves(x.moves) &&
    optional(x,'weight',n=>range(n,1,200)) && optional(x,'source',s=>text(s)&&(!s||/^https?:\/\//i.test(s))) &&
    optional(x,'origin',text) && optional(x,'risk',s=>['Low','Moderate','High'].includes(s));
  const active = x => x===null || (session(x) && moves(x.moves) &&
    optional(x,'runningSince',n=>n===null||range(n)) && optional(x,'restEnd',n=>range(n)) &&
    optional(x,'restLeft',n=>range(n)) && optional(x,'done',n=>typeof n==='boolean'));
  const distinct = a => new Set(a.map(x=>x.id)).size===a.length;
  const olympus = x => Array.isArray(x.logs) && Array.isArray(x.custom) &&
    x.logs.every(l=>session(l)&&id(l.id)&&text(l.date)&&Number.isFinite(Date.parse(l.date))) &&
    x.custom.every(custom) && distinct(x.logs) && distinct(x.custom) &&
    optional(x,'active',active) && optional(x,'complaints',n=>integer(n,0,1e9));
  const health = x => obj(x.days) && Object.entries(x.days).every(([d,v])=>date(d)&&obj(v)&&
    metricKeys.every(k=>optional(v,k,n=>range(n))) &&
    optional(v,'_manual',a=>Array.isArray(a)&&a.every(k=>metricKeys.includes(k))));
  const checkins = x => Object.entries(x).every(([d,v])=>date(d)&&obj(v)&&
    optional(v,'energy',n=>integer(n,1,5)) && optional(v,'soreness',n=>integer(n,1,5)) &&
    optional(v,'sleep',n=>n===null||range(n,0,24)) && optional(v,'note',text));
  const food = x => obj(x)&&text(x.name)&&obj(x.values)&&Object.values(x.values).every(n=>range(n))&&
    number(x.qty)&&x.qty>0&&optional(x,'unit',text)&&optional(x,'code',text)&&
    optional(x,'meal',n=>n===null||integer(n,0,4))&&optional(x,'source',text);
  const profile = x => obj(x)&&Array.isArray(x.goal)&&x.goal.every(n=>range(n))&&
    Array.isArray(x.foods)&&x.foods.every(food)&&obj(x.log)&&obj(x.weight)&&
    Object.entries(x.log).every(([d,a])=>date(d)&&Array.isArray(a)&&a.every(food))&&
    Object.entries(x.weight).every(([d,v])=>date(d)&&range(v)) &&
    optional(x,'split',a=>a===null||Array.isArray(a)&&a.length===3&&a.every(n=>range(n,0,100)));
  const fuel = x => ['Eric','Natalie'].includes(x.active)&&profile(x.Eric)&&profile(x.Natalie);
  const legacy = x => Object.values(x).every(w=>obj(w)&&Object.values(w).every(e=>obj(e)&&Object.values(e).every(isScalar)));
  const validators = {[FIT]:strength,[OLY]:olympus,[HEALTH]:health,[CHECK]:checkins,[FUEL]:fuel,[LEGACY]:legacy};

  function validateSection(k,x) {
    if (!obj(x)) throw Error('Invalid '+LABELS[k]+' data.');
    clean(x);
    if (!validators[k](x)) throw Error('Invalid '+LABELS[k]+' data.');
    return x;
  }
  function validate(raw) {
    if (!obj(raw)) throw Error('Not a Forge OS backup.');
    let data;
    if (raw.format===FORMAT && [2,VERSION].includes(raw.version) && obj(raw.data)) data=raw.data;
    else if (raw.version===1 && obj(raw.health) && obj(raw.checkins)) data={[HEALTH]:raw.health,[CHECK]:raw.checkins};
    else throw Error('Unsupported backup format or version. Choose a full Forge OS JSON backup.');
    // Reject unknown sections in newer files instead of silently discarding data.
    for (const k of Object.keys(data)) if (!KEYS.includes(k)) throw Error('Backup contains an unsupported data section.');
    const out={};
    for (const k of KEYS) if (own(data,k)) out[k]=validateSection(k,data[k]);
    if (!Object.keys(out).length) throw Error('Backup contains no saved Forge data.');
    return out;
  }
  function readLocal(storage) {
    const out={};
    for (const k of KEYS) {
      const raw=storage.getItem(k);
      if (raw!==null) {
        try { out[k]=validateSection(k,JSON.parse(raw)); }
        catch (e) { throw Error(LABELS[k]+' could not be read safely. Existing data has not been changed. '+e.message); }
      }
    }
    return out;
  }
  function snapshot(storage,now=new Date()) {
    const data=readLocal(storage);
    if (!Object.keys(data).length) throw Error('No saved Forge records on this device yet.');
    return {format:FORMAT,version:VERSION,createdAt:now.toISOString(),data};
  }
  const hasFit = l => l && (l.finished||l.r||l.f||Object.values(l.sets).some(a=>a.some(x=>x.ok||x.lb||x.rep)));
  const mergeIds = (local,remote) => {
    const ids=new Set(local.map(x=>x.id));
    return [...local,...remote.filter(x=>!ids.has(x.id))];
  };
  const sig = f => f.code?'code:'+f.code:'food:'+String(f.name).toLowerCase()+'|'+String(f.unit).toLowerCase();
  function mergeProfile(l,r) {
    const ids=new Set(l.foods.map(sig));
    const log={...r.log,...l.log}; // even an intentionally empty local day is authoritative
    return {...r,...l,log,foods:[...l.foods,...r.foods.filter(f=>!ids.has(sig(f)))],
      weight:{...r.weight,...l.weight},goal:l.goal.length?l.goal:r.goal,
      ...(l.goal.length?{split:l.split}: {split:r.split})};
  }
  function paused(a,at) {
    if (!a) return a;
    const elapsed=a.elapsed+(a.runningSince?Math.max(0,at-a.runningSince):0);
    const cap=a.mode==='amrap'?a.minutes*60000:Infinity;
    return {...a,elapsed:Math.min(elapsed,cap),runningSince:0,restEnd:0,
      restLeft:elapsed>=cap?0:a.runningSince?Math.max(0,(a.restEnd||0)-at):a.restLeft||0,
      done:!!a.done||elapsed>=cap};
  }
  // Existing local records win conflicts. A fresh device restores the complete section.
  // A running circuit is paused as of the export time, not the later import time.
  function merge(local,remote,createdAt) {
    const at=Number.isFinite(Date.parse(createdAt))?Date.parse(createdAt):Date.now();
    const next={};
    for (const [k,r] of Object.entries(remote)) {
      const l=local[k];
      if (!l) {
        next[k]=clone(r);
        if (k===OLY && next[k].active) next[k].active=paused(next[k].active,at);
        continue;
      }
      if (k===FIT) {
        const logs={...l.logs};
        for (const [d,v] of Object.entries(r.logs)) if (!hasFit(logs[d])) logs[d]=v;
        next[k]={...r,...l,logs,count:Math.max(r.count||0,l.count||0)};
      } else if (k===OLY) {
        next[k]={...r,...l,logs:mergeIds(l.logs,r.logs),custom:mergeIds(l.custom,r.custom),
          complaints:Math.max(r.complaints||0,l.complaints||0),
          active:own(l,'active')?l.active:paused(r.active,at)||null};
      } else if (k===HEALTH) {
        const days={...r.days};
        for (const [d,v] of Object.entries(l.days)) {
          const old=days[d]||{};
          const combined={...old,...v};
          if (own(old,'_manual')||own(v,'_manual')) combined._manual=[...new Set([...(old._manual||[]),...(v._manual||[])])];
          days[d]=combined;
        }
        next[k]={...r,...l,days};
      } else if (k===CHECK) next[k]={...r,...l};
      else if (k===FUEL) next[k]={...r,...l,Eric:mergeProfile(l.Eric,r.Eric),Natalie:mergeProfile(l.Natalie,r.Natalie)};
      else if (k===LEGACY) {
        next[k]={...r,...l};
        for (const [wk,records] of Object.entries(l)) next[k][wk]={...(r[wk]||{}),...records};
      }
    }
    // Drop undefined optional properties from JSON serialization before validation.
    return JSON.parse(JSON.stringify(next));
  }
  function restore(storage,raw,expectedLocal) {
    const remote=validate(raw),local=readLocal(storage);
    if (expectedLocal!==undefined&&JSON.stringify(local)!==expectedLocal)
      throw Error('Data changed since preview. Choose the backup again to review the latest records.');
    const next=merge(local,remote,raw.createdAt);
    const writes=Object.entries(next).map(([k,v])=>[k,JSON.stringify(validateSection(k,v))]);
    const previous=new Map(writes.map(([k])=>[k,storage.getItem(k)]));
    const written=[];
    try {
      for (const [k,v] of writes) {
        if (v===previous.get(k)) continue;
        storage.setItem(k,v); written.push(k);
      }
    } catch {
      let rollbackFailed=false;
      for (const k of written.reverse()) {
        try { const old=previous.get(k); if (old===null) storage.removeItem(k); else storage.setItem(k,old); }
        catch { rollbackFailed=true; }
      }
      throw Error(rollbackFailed?'Storage error; rollback could not be confirmed. Keep your backup and close other Forge tabs before retrying.':'Restore could not be saved. Previous data was restored; check available browser storage.');
    }
    return readLocal(storage);
  }
  function inventory(data) {
    const f=data[FIT],o=data[OLY],h=data[HEALTH],c=data[CHECK],u=data[FUEL],l=data[LEGACY];
    const n=x=>x.toLocaleString();
    const nutrition=p=>n(Object.values(p.log).filter(a=>a.length).length)+' diary days · '+n(p.foods.length)+' saved foods · '+n(Object.keys(p.weight).length)+' weigh-ins'+(p.goal.length?' · targets saved':'');
    return [
      {label:'Forge Fit',detail:f?n(Object.values(f.logs).filter(x=>x.finished).length)+' completed · '+n(Object.values(f.logs).filter(x=>hasFit(x)&&!x.finished).length)+' in progress · '+n(f.count||0)+' grievances':'No saved records',present:!!f},
      {label:'Olympus',detail:o?n(o.logs.length)+' sessions · '+n(o.custom.length)+' custom circuits'+(o.active?' · active session':''):'No saved records',present:!!o},
      {label:'Forge Fuel · Eric',detail:u?nutrition(u.Eric):'No saved records',present:!!u},
      {label:'Forge Fuel · Natalie',detail:u?nutrition(u.Natalie):'No saved records',present:!!u},
      {label:'Apple Health',detail:h?n(Object.keys(h.days).length)+' days of summaries':'No saved records',present:!!h},
      {label:'Recovery',detail:c?n(Object.keys(c).length)+' check-ins':'No saved records',present:!!c},
      {label:'Legacy training',detail:l?n(Object.keys(l).length)+' weeks with saved logs':'No saved records',present:!!l}
    ];
  }
  return {FORMAT,VERSION,KEYS,LAST_EXPORT,MAX_BYTES,validate,readLocal,snapshot,merge,restore,inventory};
});
