// Headless logic tests. Real geometry and animations, stub DOM/canvas. No GPU required.
const fs=require('fs'), vm=require('vm'),assert=require('assert')
const mock=()=>new Proxy({style:{},classList:{toggle(){},remove(){}},width:320,hidden:true,children:[],firstChild:{style:{}},append(b){this.children.push(b)},getContext(){return ctx},value:'',checked:false,animate(){},focus(){},reset(){},addEventListener(){},setAttribute(){},querySelectorAll(){return []}}, {get:(t,p)=>p in t?t[p]:()=>null})
const ctx=new Proxy({canvas:{height:160},measureText(){return {width:300}}},{get:(t,k)=>t[k]||(()=>ctx)})
let els={}
const document={createElement:mock,getElementById:id=>els[id]??=mock(),querySelectorAll:()=>[],documentElement:mock(),body:mock()}
const sandbox={require,console,document,localStorage:{},window:{},innerWidth:1280,innerHeight:720,devicePixelRatio:1,matchMedia:()=>({matches:false}),performance,requestAnimationFrame(){},setTimeout(){},clearTimeout(){},THREE:require('./phase1/three.min.js'),assert,fs}
sandbox.THREE.WebGLRenderer=class{shadowMap={};render(){}setSize(){}setPixelRatio(){}}
const src=fs.readFileSync('../index.html','utf8').split('<script>').pop().split('</script>')[0]
vm.createContext(sandbox)
vm.runInContext(src,sandbox,{displayErrors:false})
vm.runInContext(`
let ev={preventDefault(){}}
$('reg').value='bad';$('student').onsubmit(ev);assert(!ready)
$('example').onclick();$('student').onsubmit(ev);assert(studentMode);$('alias').value='Zoe';$('identity').onsubmit(ev);assert(!ready)
$('alias').value='Arjun';$('look').selectedIndex=$('outfit').selectedIndex=0;$('identity').onsubmit(ev);assert(ready)
ready=false;$('guest').onclick();$('alias').value='Guest';$('identity').onsubmit(ev);assert(ready&&!studentMode)
keys.KeyW=keys.ShiftLeft=1;for(let i=0;i<280;i++)frameState(.05);keys={};
assert(Z>=gateZ+1&&Z<gateZ+1.5&&near===guard,'guard walk '+Z);use();$('actions').children.at(-2).onclick();assert(passed);gate=1
for(let dx of [0,2.18,-2.18]){
 warp(dx,17);keys.KeyW=keys.ShiftLeft=1
 for(let j=0;j<120;j++)frameState(.05)
 assert(Z< -18,'Door blocked '+dx+' z='+Z)
}
warp(0,32)
let seen=new Set(['0,32']),q=[[0,32]];for(let [x,z] of q)for(let [a,b] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]])if(!seen.has(a+','+b)&&valid(a,b)){seen.add(a+','+b);q.push([a,b])}
let errors=[]
for(let p of targets){
 if(!valid(p.x,p.z)||!q.some(([x,z])=>Math.hypot(x-p.x,z-p.z)<2))errors.push([p.name,'blocked target',p.x,p.z])
 let a=p.face||0;warp(p.x+Math.sin(a)*.65,p.z+Math.cos(a)*.65);frameState(.01)
 if(!valid(X,Z)||p!==near)errors.push([p.name,'map landing',near?.name])
 if(p.kind!=='door')continue
 enter(p)
 for(let i=0;i<levels[p.key].length;i++){
 setLevel(i);let r=indoors;if(!valid(X,Z))errors.push([p.name,i,'spawn']);X=r.actionX;Z=r.actionZ;frameState(.01);if(!near||!valid(X,Z))errors.push([p.name,i,near?.name,valid(X,Z)]);use();hide();seated=false
 if(levels[p.key].length>1){for(let sign of [-1,1]){X=r.x+sign*3.66;Z=r.oz+9.12*r.S;frameState(.01);if(near?.code!=="lift")errors.push([p.name,i,"lift",near?.code]);use();hide()}}
 }
 leave()
}
console.log('Destinations:',targets.length,'Reachable grid points:',q.length,'Errors:',errors)
enter(find('store'));shop(false);$('actions').children.at(-10).onclick();assert(data.coins<250);assert(data.bag.Puff===1)
bag();hide();leave();study();hide();innovate();hide();showMap();hide()
$('ts').value='3';$('tn').value='ECE';innovate();$('actions').children.at(-1).onclick()
$('idea').value='Build a campus tour';for(let i=0;i<3;i++)$('member'+i).value='Member '+i
$('actions').children.at(-2).onclick();assert(data.project.members.length===3)
function climb(reverse){
 const at=originX(),az=originZ(),before=floorNo,side=reverse?-1:1
 function walk(a,b){
  let n=Math.ceil(Math.hypot(a-X,b-Z)/.073)
  for(;n>0;n--){
   const x=X+(a-X)/n,z=Z+(b-Z)/n,prev=feet
   assert(valid(x,z),wingKey()+' floor '+floorNo+' blocked at '+x+' '+z)
   X=x;Z=z;checkFeet(.03)
   assert(Math.abs(feet-prev)<.19,wingKey()+' step '+prev+' to '+feet)
  }
 }
 walk(at+11.13,az+side*1.45);walk(at+20.58,az+side*1.45)
 walk(at+20.58,az-side*1.45);walk(at+11.13,az-side*1.45)
 assert(floorNo===before+side)
}
for(let key of Object.keys(levels)){
 let n=levels[key].length
 if(n===1)continue
 if(key!=='main')enter(find(key))
 warp(originX()+11.13,originZ()+1.45)
 for(let j=1;j<n;j++)climb(false)
 for(let j=1;j<n;j++)climb(true)
 assert(floorNo===0&&feet===0)
 if(room)leave()
}
function drive(dir,done){
 yaw=dir;keys={KeyW:1,ShiftLeft:1};let i=0
 while(!done()&&i++<220){let y=feet;elapsed+=.032;frameState(.032);assert(Math.abs(feet-y)<.2,'Height spike')}
 keys={};assert(done(),'Stuck at '+[X,feet,Z]);for(let j=0;j<15;j++)frameState(.032)
}
warp(0,14)
drive(0,()=>Z< -1.26)
drive(PI/2,()=>X>20)
drive(0,()=>Z< -4.15)
drive(-PI/2,()=>X<11.1)
assert(room?.key==='main'&&floorNo===1)
drive(PI/2,()=>X>20.05)
drive(PI,()=>Z> -2.12)
drive(-PI/2,()=>X<10)
assert(!room&&floorNo===0&&feet===0)
console.log('Continuous run from the forecourt to floor one and back passed.')
enter(find('hitech'));X=indoors.x;Z=-9.1;frameState(.01);assert(near.code==='rear');use();assert(!room&&valid(X,Z))
let routeTest=pathTo([-2,17],[-2,-22]);assert(routeTest.length>0&&routeTest.every(([x,z])=>Math.abs(x)<5),'Side door navigation '+JSON.stringify(routeTest))
let visitors=[...parties,...critters.filter(c=>c.roam).map(c=>c.roam)]
let beforePos=visitors.map(({x,z})=>[x,z])
for(let j=0;j<210;j++)for(let w of visitors)advance(w,.05)
let moved=visitors.filter((w,i)=>Math.hypot(w.x-beforePos[i][0],w.z-beforePos[i][1])>2).length
console.log('Groups and monkeys with >2m displacement in sample',moved,'of',visitors.length)
assert(moved>=visitors.length-2)
console.log('Pass: student/guest login, watchman, doors, lifts, stair, store, bag, project, rear exits')
for(let j=0;j<195;j++)monitorFrame(.05)
assert(scaleFactor<1)
for(let j=0;j<2100;j++)monitorFrame(.016)
assert(scaleFactor===1)
environment();hide()
assert(canopies.length===2&&treeSites.length>0)
for(let [name,n] of [['rain',10],['snow',27],['gold',15],['evening',10],['sun',15]]){
 chooseSky(name)
 for(let j=0;j<n*10;j++){elapsed+=.1;cycleWeather(.1)}
 if(name==='rain'){assert(drizzle.obj.visible&&climate.wet.value>.95&&splashes.visible);enter(find('library'));cycleWeather(.05);assert(!drizzle.obj.visible);leave()}
 if(name==='snow')assert(flakes.obj.visible&&climate.snow.value>.95)
 if(name==='evening')assert(lum.opacity>.9&&porch.intensity>20)
 if(name==='sun')assert(!drizzle.obj.visible&&!flakes.obj.visible&&climate.snow.value<.01)
}
console.log('Trees',treeSites.length,'PBR surfaces',finishes.size,'Weather transitions OK')
if(errors.length)throw Error('Check above')
`,sandbox)

