const {test}=require('node:test'),assert=require('node:assert/strict'), B=require('../shared/backup.js');
const [FIT,OLY,HEALTH,CHECK,FUEL,LEGACY]=B.KEYS;
const d='2026-12-29',d2='2026-12-30', time='2027-01-01T12:00:00.000Z';
const food={name:'Yogurt',unit:'cup',values:{Calories:100,Protein:13},qty:1,meal:1,code:'123'};
const profile={goal:[2000,150,200,66],split:[30,40,30],log:{[d]:[food,food]},weight:{[d]:195},foods:[{...food,meal:null}]};
const session={id:'log-1',workout:'atlas',name:'Atlas',date:time,mode:'amrap',weight:35,target:3,minutes:20,rest:60,rounds:2,elapsed:600000,note:'Test'};
const fixture={
  [FIT]:{logs:{1:{r:0,f:0,sets:{'Neutral grip pulldown':[{lb:'75',rep:'12',ok:true}]},finished:true}},count:5},
  [OLY]:{logs:[session],custom:[{id:'custom-1',name:'Custom',mode:'amrap',rounds:3,minutes:20,rest:0,moves:[['Swing','10']],risk:'Low',origin:'Your custom circuit'}],complaints:1,active:null},
  [HEALTH]:{days:{[d]:{steps:5000,rhr:67,_manual:['rhr']}},imported:'12/29/2026'},
  [CHECK]:{[d]:{energy:4,soreness:2,sleep:null,note:'Good'}},
  [FUEL]:{active:'Eric',Eric:profile,Natalie:{...profile,log:{[d2]:[food]},goal:[],split:undefined}},
  [LEGACY]:{foundation_w1:{mon_bench:{sets:'3',reps:'10',weight:'50',notes:'Easy'}}}
};
const raw=data=>({format:B.FORMAT,version:B.VERSION,createdAt:time,data:JSON.parse(JSON.stringify(data))});
class Storage {
  constructor(data={}){this.m=new Map(Object.entries(data).map(([k,v])=>[k,JSON.stringify(v)]));}
  getItem(k){return this.m.has(k)?this.m.get(k):null;}
  setItem(k,v){this.m.set(k,String(v));}
  removeItem(k){this.m.delete(k);}
}
test('all six sections export read-only and round-trip into empty storage',()=>{
  const current=new Storage(fixture), before=new Map(current.m);
  const b=B.snapshot(current,new Date(time)); assert.equal(b.version,3);assert.equal(Object.keys(b.data).length,6);
  assert.deepEqual(current.m,before);
  const blank=new Storage();assert.deepEqual(B.restore(blank,b),b.data);
  B.restore(blank,b);assert.deepEqual(B.readLocal(blank),b.data);assert.equal(B.readLocal(blank)[FUEL].Eric.log[d].length,2);
});
test('conflicts retain existing records, missing records added, both Fuel profiles and legacy retained',()=>{
  const r=raw(fixture),local=new Storage({[FIT]:{logs:{1:{r:0,f:0,sets:{'Neutral grip pulldown':[{lb:'80',rep:'12',ok:true}]},finished:true}},count:8},
    [FUEL]:{active:'Natalie',Eric:{...profile,log:{[d]:[],[d2]:[food]}},Natalie:{...profile,log:{}}},[HEALTH]:{days:{[d]:{steps:9000}}},[LEGACY]:{foundation_w1:{mon_row:{sets:'3',reps:'8',weight:'70'}}}});
  const next=B.restore(local,r);
  assert.equal(next[FIT].logs[1].sets['Neutral grip pulldown'][0].lb,'80');assert.equal(next[FIT].count,8);
  assert.equal(next[FUEL].active,'Natalie');assert.deepEqual(next[FUEL].Eric.log[d],[]);assert.equal(next[FUEL].Eric.log[d2].length,1);assert.equal(next[FUEL].Natalie.log[d2].length,1);
  assert.equal(next[HEALTH].days[d].steps,9000);assert.equal(next[HEALTH].days[d].rhr,67);
  assert.equal(Object.keys(next[LEGACY].foundation_w1).length,2);assert.equal(next[OLY].logs.length,1);
});
test('old version 1 and 2 files are accepted; future versions and unknown sections rejected',()=>{
  assert.deepEqual(B.validate({version:1,health:fixture[HEALTH],checkins:fixture[CHECK]}),{[HEALTH]:fixture[HEALTH],[CHECK]:fixture[CHECK]});
  assert.deepEqual(B.validate({...raw({[FIT]:fixture[FIT]}),version:2}),{[FIT]:fixture[FIT]});
  assert.throws(()=>B.validate({...raw(fixture),version:99}));
  assert.throws(()=>B.validate(raw({'surprise':{}})));
});
test('invalid values, prototype injection, malformed structure fail before writing',()=>{
  const storage=new Storage(fixture),before=new Map(storage.m);
  for(const bad of [raw({[FIT]:{logs:{1:{sets:{row:[{lb:'" onclick="alert(1)'}]}}}}}),raw({[OLY]:{logs:[],custom:[],active:{name:'bad'}}}),raw({[HEALTH]:{days:{[d]:{rhr:'bad'}}}}),raw({[FUEL]:{active:'Eric',Eric:{},Natalie:{}}}),JSON.parse('{"format":"forge-os-full","version":3,"data":{"forge.os.checkins.v1":{"__proto__":{}}}}')]){
    assert.throws(()=>B.restore(storage,bad));assert.deepEqual(storage.m,before);
  }
});
test('failed local validation never overwrites corrupt keys',()=>{
  const s=new Storage(fixture);s.m.set(FIT,'bad JSON');const before=new Map(s.m);
  assert.throws(()=>B.snapshot(s));assert.throws(()=>B.restore(s,raw(fixture)));assert.deepEqual(s.m,before);
});
test('a quota failure rolls back earlier written sections',()=>{
  const s=new Storage({[FIT]:{logs:{},count:0}});
  const before=new Map(s.m),orig=s.setItem.bind(s);
  s.setItem=(k,v)=>{if(k===OLY)throw Error('quota');orig(k,v);};
  assert.throws(()=>B.restore(s,raw(fixture)),/Previous data was restored/);
  assert.deepEqual(s.m,before);
});
test('stale preview stops restore if storage changes',()=>{
  const s=new Storage(fixture),before=JSON.stringify(B.readLocal(s));
  s.setItem(CHECK,JSON.stringify({[d2]:{energy:3,soreness:2}}));
  const changed=new Map(s.m);assert.throws(()=>B.restore(s,raw(fixture),before),/changed since preview/);assert.deepEqual(s.m,changed);
});
test('active Olympus session pauses at export timestamp on restore',()=>{
  const {id,date,...common}=session, runningSince=Date.parse(time)-5000;
  const o={...fixture[OLY],active:{...common,moves:[['Swing','10']],runningSince,restEnd:Date.parse(time)+3000,restLeft:0,done:false}};
  const s=new Storage(); const next=B.restore(s,raw({[OLY]:o}));
  assert.equal(next[OLY].active.runningSince,0);assert.equal(next[OLY].active.elapsed,605000);assert.equal(next[OLY].active.restLeft,3000);
});
test('same record is not duplicated on repeated restore; absent section left alone',()=>{
  const s=new Storage(fixture),r=raw({[OLY]:fixture[OLY]});
  B.restore(s,r);B.restore(s,r);
  assert.equal(B.readLocal(s)[OLY].logs.length,1);assert.equal(B.readLocal(s)[OLY].custom.length,1);assert.deepEqual(B.readLocal(s)[FIT],fixture[FIT]);
});
