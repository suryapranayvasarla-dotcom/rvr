// Walkable grid rasterized from the actual campus obstacles. Groups choose a new
// destination at each stop. No position is driven by a sine/cosine loop.
const navN=291,navMid=145,navMask=new Uint8Array(navN**2),navId=(x,z)=>(Math.round(z)+navMid)*navN+Math.round(x)+navMid,navPt=k=>[k%navN-navMid,Math.floor(k/navN)-navMid]
for(let z=-128;z<=113;z++)for(let x=-134;x<=134;x++)navMask[navId(x,z)]=1
function cut(x,z,w,d){for(let a=Math.max(-142,Math.ceil(x-w));a<=Math.min(142,x+w);a++)for(let b=Math.max(-142,Math.ceil(z-d));b<=Math.min(142,z+d);b++)navMask[navId(a,b)]=0}
for(let [x,z,w,d] of solids(0))cut(x,z,w+.41,d+.41)
cut(0,gateZ,9,1.1);cut(16,-3,5,4);cut(theatre.X-14,theatre.Z,6,17)
// Keep the central sightline clear by using the two side doorways.
cut(0,5.3,.5,1.4)
function nearestOpen(x,z){
 for(let n=0;n<14;n++)for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){
  if(Math.max(Math.abs(a),Math.abs(b))!==n)continue
  let k=navId(x+a,z+b);if(navMask[k])return k
 }
}
const seenFrom=new Int32Array(navMask.length),navQueue=new Int32Array(navMask.length)
function pathTo(start,end){
 let a=nearestOpen(...start),b=nearestOpen(...end);if(!a||!b)return []
 let head=0,tail=1;navQueue[0]=a;seenFrom.fill(-1);seenFrom[a]=a
 while(head<tail&&seenFrom[b]<0){
  let k=navQueue[head++]
  for(let j of [k-1,k+1,k-navN,k+navN]){
   if(!navMask[j]||seenFrom[j]>=0)continue
   seenFrom[j]=k;navQueue[tail++]=j
  }
 }
 if(seenFrom[b]<0)return []
 let way=[]
 for(let k=b;k!==a;k=seenFrom[k])way.push(navPt(k))
 way.push(navPt(a));way.reverse()
 let out=[],i=0
 while(i<way.length-1){
  let j=Math.min(i+14,way.length-1)
  while(j>i+1){
   const [x,z]=way[i],[X,Z]=way[j];let ok=true
   for(let t=0;t<=32;t++){if(!navMask[navId(x+(X-x)*t/32,z+(Z-z)*t/32)]){ok=false;break}}
   if(ok)break;j--
  }
  out.push(way[j]);i=j
 }
 return out
}
function newWalker(stops,speed){
 let [x,z]=navPt(nearestOpen(...stops[0]))
 return {x,z,speed,stops,goal:0,way:[],wait:0,dir:0}
}
function advance(w,dt){
 if(w.wait>0){w.wait-=dt;return 0}
 if(!w.way.length){
  w.goal=(w.goal+1+Math.floor(rand()*Math.min(w.stops.length-1,2)))%w.stops.length
  w.way=pathTo([w.x,w.z],w.stops[w.goal])
  if(!w.way.length){w.wait=.45;return 0}
 }
 let [a,b]=w.way[0],r=Math.hypot(a-w.x,b-w.z),f=Math.min(1,w.speed*dt/Math.max(r,.001))
 if(r>.001)w.dir=Math.atan2(a-w.x,b-w.z)
 w.x+=(a-w.x)*f;w.z+=(b-w.z)*f
 if(r<.09){w.way.shift();if(!w.way.length)w.wait=1.6+rand()*5}
 return w.speed
}
const frontStops=[[-3,76],[4,54],[-11,42],[-20,35],[14,72],[3,33],[26,44],[-18,61]],cross=[[-3,17],[4,20],[30,19],[-30,16],[-65,14],[-53,21],[35,11]],lane=[[0,-17],[-3,-42],[1,-56],[-10,-62],[7,-64],[27,-64],[20,-38],[12,-21]],quad=[[-55,-64],[-84,-64],[-87,-31],[-101,-38],[-69,-76],[-116,-66],[-78,-18]],east=[[62,-64],[82,-64],[41,-62],[102,-64],[113,-85],[67,-47],[113,-18],[109,-55]]
const through=[[-2,18],[-2,-22],[-3,-56],[-2,19],[18,20],[-2,-36]]
const parties=[]
let peopleNames=['Kavya','Rahul R.','Meera','Sandeep','Divya','Prof. Rao','Prof. Devi','Ajay','Nisha','Vamsi','Riya','Kiran','Priya','Sai','Sneha','Ravi','Bhavya','Revanth','Maya','Arun','Krishna','Preeti','Suhas','Geetha','Siddhu','Tara','Manoj','Anjali','Rohan','Deepak','Hema','Venu','Lakshmi','Pavan']
for(let [stops,index,n] of [[frontStops,0,3],[frontStops,5,2],[through,0,2],[lane,0,3],[quad,0,3],[east,3,2],[lane,4,2],[cross,4,3],[quad,4,2],[east,6,3],[frontStops,3,2],[lane,7,2],[cross,2,2],[east,2,2]]){
 let g=newWalker(stops.slice(index).concat(stops.slice(0,index)),1.18+rand()*.52);g.members=[]
 for(let i=0;i<n;i++){
  let name=peopleNames.shift(),p=addNPC(name,g.x,g.z,0,0,name.startsWith('Prof')?'faculty':'student',people.length)
  p.offset=(i-(n-1)/2)*1.05;p.delay=rand()*.44;p.rank=i
  if(navMask[navId(g.x+p.offset,g.z-p.delay)]){p.x+=p.offset;p.z-=p.delay}
  g.members.push(p)
 }
 parties.push(g)
}
for(let c of critters.filter(c=>c.i===3)){
 let list=c.z>27?frontStops:c.x< -35?quad:c.x>40?east:lane
 c.roam=newWalker([[c.x,c.z],...list],1.8+rand()*1.3)
}
function face(a,theta,dt){
 let diff=theta-a.rotation.y
 a.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-8*dt))
}
function pedestrians(t,dt){
 const man=guard,old=man.x
 man.x=T.MathUtils.damp(man.x,passed?-5.8:Math.abs(X)<8&&Z<gateZ+11?clamp(X-1.63,-5.4,5.4):-4,2.2,dt)
 man.a.root.visible=!room&&D(man)<60;man.a.root.position.set(man.x,.055,man.z);face(man.a.root,Math.atan2(X-man.x,Z-man.z),dt)
 man.a.update(dt,Math.min(2,Math.abs(man.x-old)/dt),t,D(man)<6&&!passed?'wave':'')
 for(let g of parties){
  let chatting=g.members.some(p=>!room&&D(p)<1.85&&!data.blocked.includes(p.name))
  if(!chatting)advance(g,dt)
  for(let p of g.members){
   let dx=p.offset*Math.cos(g.dir)-p.delay*Math.sin(g.dir),dz=-p.offset*Math.sin(g.dir)-p.delay*Math.cos(g.dir)
   let ax=g.x+dx,az=g.z+dz
   if(!navMask[navId(ax,az)]||Math.abs(g.x)<3.35&&g.z>2&&g.z<9){
     let behind=.99*p.rank
     ax=g.x-behind*Math.sin(g.dir);az=g.z-behind*Math.cos(g.dir)
     if(!navMask[navId(ax,az)]){ax=g.x;az=g.z}
   }
   let dist=Math.hypot(ax-p.x,az-p.z),speed=chatting?0:Math.min(g.speed+.58,dist*4.5),f=dist>0?Math.min(1,dt*speed/dist):0
   let theta=Math.atan2(ax-p.x,az-p.z)
   if(navMask[navId(p.x+(ax-p.x)*f,p.z+(az-p.z)*f)]){p.x+=(ax-p.x)*f;p.z+=(az-p.z)*f}
   else{p.x=g.x;p.z=g.z}
   let a=p.a;a.root.visible=!room&&!data.blocked.includes(p.name)&&D(p)<(low?35:59);if(!a.root.visible)continue
   a.root.position.set(p.x,.053,p.z)
   face(a.root,chatting?Math.atan2(X-p.x,Z-p.z):speed>.2?theta:Math.atan2(g.x-p.x,g.z-p.z),dt)
   a.update(dt,speed,t+p.i*.73,chatting&&D(p)<1.55?'wave':'')
  }
 }
}
