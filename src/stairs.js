// One shared coordinate frame per visit. Movement updates foot level, never warps at a landing.
let flight=-1,feet=0,eyeBase=0
const mainSite=find('main'), towerCache=new Map()
const originX=()=>!room||room.key==='main'?0:330
const originZ=()=>!room||room.key==='main'?-3:0
const campusFloor=()=>!room||room.key==='main'&&floorNo===0
const wingKey=()=>room?.key||'main'
const levelRise=(key,i)=>key==='main'?3.9:rooms[levels[key][i]].height
function yLevel(key,i){let y=0;for(let j=0;j<i;j++)y+=levelRise(key,j);return y}
function makeTower(key){
 let root=group(scene,key==='main'?0:330,0,key==='main'?-3:0)
 const acc=[],temp=new T.Object3D()
 function B(c,x,y,z,w,h,d,angle=0){temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.z=angle;temp.updateMatrix();acc.push([temp.matrix.clone(),new T.Color(c)])}
 const h=yLevel(key,levels[key].length-1)+3.72
 for(let side of [-1,1]){
  B(0xf9e9cd,16.82,h/2,side*3,9.94,h,.15)
  B(0x9d5446,16.82,.55,side*2.9,9.86,1.11,.11)
 }
 B(0xf1e4d0,21.79,h/2,0,.17,h,6.08)
 B(cream,16.82,h,0,10,.18,6.16)
 let top=levels[key].length-1
 for(let i=0;i<=top;i++){
  let y=yLevel(key,i),rise=levelRise(key,i),n=Math.ceil(rise/.36),run=5.78/n,step=rise/(2*n)
  B(0xbdb4a6,12.73,y-.079,0,1.65,.16,5.96)
  if(i===0||i===top){
   if(i===top)B(0xe6d4be,16.75,y+1.78,1.42,6.5,3.65,2.81)
   else B(0xe6d4be,16.75,y+.87,-1.42,6.5,1.76,2.81)
   B(iron,13.46,y+1.31,i===0?-1.42:1.42,.07,.1,2.7)
  }
  if(i===top)break
  B(0xbbafa0,20.53,y+rise*.5-.107,0,2.46,.21,5.95)
  B(white,18.93,y+rise*.5+2.54,0,2.24,.1,.27)
  B(0x365e67,21.66,y+rise*.5+1.45,0,.13,2.32,4.82)
  for(let k=-3;k<=3;k++)B(white,21.54,y+rise*.5+1.45,k*.71,.08,2.37,.066)
  for(let side of [-1,1]){
   for(let j=0;j<n;j++){
    const x=13.54+(j+.5)*run,Y=y+(side===1?j+1:2*n-j)*step
    B(0xc39e83,x,Y-step*.62,side*1.46,run+.018,step*1.25,2.82)
    B(0x928f86,x,Y-.026,side*1.46,run+.037,.052,2.84)
    B(0xe7d59c,x-side*run*.403,Y+.003,side*1.46,.041,.013,2.76)
    if(j%2===0)B(0x28594e,x,Y+.49,side*.126,.053,1,.053)
   }
   const angle=side*Math.atan2(rise*.5,5.78)
   for(let dz of [.12,2.82])for(let dh of [.43,1.03])B(0x28594e,16.43,y+rise*(side===1?.25:.75)+dh,side*dz,Math.hypot(5.78,rise*.5),.069,.069,angle)
  }
 }
 const m=new T.InstancedMesh(shapes.b,new T.MeshLambertMaterial(),acc.length);acc.forEach(([a,c],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,c)});root.add(m);towerCache.set(key,root)
}
makeTower('main')
function roomFrame(key,index){
 const r=rooms[levels[key][index]],main=key==='main',ox=main?0:330,oz=main?-3:0,S=main?.76:1
 const pt=p=>({...p,x:ox+p.x-r.x,z:oz+p.z*S})
 return {...r,x:ox,z:oz+5.8*S,actionX:ox+r.actionX-r.x,actionZ:oz+r.actionZ*S,spots:r.spots.map(pt),ox,oz,S,
 solids:solids(r.x).map(([x,z,w,d])=>[ox+x-r.x,oz+z*S,w,d*S])}
}
function configureFloors(){
 for(let r of Object.values(rooms))r.root.visible=false
 const key=wingKey()
 if(!towerCache.has(key)&&levels[key].length>1)makeTower(key)
 for(let [k,t] of towerCache)t.visible=k===key
 // Show both ends of a flight. Repeated hostel rooms are separate mesh instances.
 const seen=new Set()
 for(let j=0;j<levels[key].length;j++){
  if(key==='main'&&!j)continue
  const r=rooms[levels[key][j]]
  if(seen.has(r)&&j!==floorNo)continue
  seen.add(r)
  r.root.visible=true;r.root.position.set(key==='main'?0:330,yLevel(key,j),key==='main'?-3:0)
  r.root.scale.set(1,key==='main'?3.9/r.height:1,key==='main'?.76:1)
 }
 indoors=room?roomFrame(key,floorNo):null
}
configureFloors()
function activate(i){
 floorNo=i
 if(room?.key==='main'&&!i)room=null
 let key=wingKey()
 configureFloors()
 if(i)visit(room.name+' · '+i+' · '+indoors.title)
}
function setLevel(i,unused=false,rear=false){
 flight=-1;seated=false;activate(i)
 if(room)warp(indoors.x,rear?indoors.oz-7.1:indoors.z)
 else warp(6.1,-8.84)
 feet=eyeBase=yLevel(wingKey(),i)
 if(rear){yaw=PI;hero.root.rotation.y=0}
}
function goInside(p){
 if(p.key==='main'){goal=mainSite;return}
 room=p;gesture='';pose=0;setLevel(0,false,p.rear);visit(p.name)
}
function goOutside(rear=false){
 let p=room
 if(!p)return
 if(p.key==='hitech')p=targets.find(o=>o.key==='hitech'&&!!o.rear===rear)
 room=null;seated=false;floorNo=0;flight=-1;feet=eyeBase=0;configureFloors()
 const a=p.face||0;warp(p.x+Math.sin(a),p.z+Math.cos(a));yaw=PI-a;hero.root.rotation.y=a;goal=null
}
function lift(){
 const key=wingKey()
 panel('Choose a floor','<p>'+esc(room?.name||'Main Block')+' · '+(floorNo?'Floor '+floorNo:'Ground floor')+'</p>',levels[key].map((k,i)=>[(i||'G')+' · '+rooms[k].title,()=>{if(key==='main')room=mainSite;setLevel(i)}]))
}
function inTower(x,z){
 return x-originX()>11.65&&x-originX()<22.01&&Math.abs(z-originZ())<3.24
}
function towerAllowed(x,z){
 const u=x-originX(),v=z-originZ(),last=levels[wingKey()].length-1
 if(!last)return false
 if(u>=21.35||Math.abs(v)>2.57)return false
 if(Math.abs(Z-originZ())>3.19&&X-originX()>11.64)return false
 if(u<=13.51)return true
 if(u<19.53&&Math.abs(v)<.44)return false
 if(flight<0)return v>0?floorNo<last:floorNo>0
 return true
}
function collisions(x,z){
 if(inTower(x,z))return !towerAllowed(x,z)
 if(inTower(X,Z)&&X-originX()>11.94&&x-originX()>11.6)return true
 const all=room?indoors.solids:solids(x)
 return all.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}
function checkFeet(dt){
 const u=X-originX(),v=Z-originZ()
 let key=wingKey()
 if(inTower(X,Z)&&u>13.51){
  if(flight<0)flight=floorNo-(v<0?1:0)
  const rise=levelRise(key,flight),n=Math.ceil(rise/.36),step=rise/(2*n)
  let j=clamp(Math.ceil((u-13.54)*n/5.78),0,n)
  feet=yLevel(key,flight)+(v<0?2*n-j:j)*step
 }else{
  if(flight>=0){
   let next=flight+(v<0?1:0);flight=-1
   if(next!==floorNo){
    if(key==='main'&&next)room=mainSite
    activate(next);toast(next?'Floor '+next+' · '+indoors.title:'Ground floor')
   }
  }
  feet=room?yLevel(key,floorNo):stageHeight(X,Z)
 }
 eyeBase=T.MathUtils.damp(eyeBase,feet,13,dt)
}
function stairsPrompt(){
 const key=wingKey(),up=Z-originZ()>0
 let turn=X-originX()>19.23,txt
 if(flight<0)txt=!floorNo?"Walk up the right flight":floorNo===levels[key].length-1?"Walk down the left flight":"Right flight up · Left flight down"
 else if(turn)txt='Cross the landing and turn back'
 else txt=(up?'Lower flight':'Upper flight')+' · Use the landing to turn'
 return {near:null,step:'STAIRS   /   '+(flight<0?(floorNo||'G'):(flight||'G')+' ↔ '+(flight+1)),task:txt,focus:null,verb:''}
}
function insideFrame(dt){
 let r=indoors,key=levels[room.key][floorNo],out={x:r.x,z:r.oz+8.65*r.S,name:floorNo?'Lift to ground':'Exit to campus',kind:'hotspot',code:'out'}
 let act={x:r.actionX,z:r.actionZ,key,name:badgeMap[key]||'Explore '+r.title,kind:'activity'}
 let pts=[out,act,...r.spots]
 let near=pts.filter(q=>D(q)<(q===act?2.21:q===out?1.52:1.48)).sort((a,b)=>D(a)-D(b))[0]
 r.host?.update(dt,0,elapsed,near===act?'wave':'')
 if(seated)near={kind:'hotspot',name:'Stand up',code:'stand'}
 return {near,focus:near===act?out:act,verb:near?.name,step:(floorNo?'FLOOR '+floorNo:'GROUND')+' / '+room.name,task:r.title}
}
