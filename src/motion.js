let scaleFactor=1,rollingFPS=50,slowFor=0,fastFor=0,drag=null,stickId=null,elapsed=0,previous=performance.now(),walk=0,frameCount=0
function resetStick(){stickX=stickY=0;stickId=null;$('stick').firstChild.style.transform=''}
function stick(e){let r=$('stick').getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dz=e.clientY-r.top-r.height/2,m=Math.max(42,Math.hypot(dx,dz));stickX=dx/m;stickY=-dz/m;$('stick').firstChild.style.transform='translate('+stickX*34+'px,'+(-stickY*34)+'px)'}
$('stick').onpointerdown=e=>{stickId=e.pointerId;$('stick').setPointerCapture(e.pointerId);stick(e)}
$('stick').onpointermove=e=>{if(e.pointerId===stickId)stick(e)}
$('stick').onlostpointercapture=resetStick
$('run').onclick=()=>{$('run').classList.toggle('prime',running=!running)}
function jump(){if(!seated&&air<=0&&$('veil').hidden)vY=4.8}
$('jump').onpointerdown=jump
$('view').onpointerdown=e=>{drag=e;$('view').setPointerCapture(e.pointerId)}
$('view').onpointermove=e=>{if(drag?.pointerId===e.pointerId){yaw+=(e.clientX-drag.clientX)*.005;pitch=clamp(pitch+(e.clientY-drag.clientY)*.003,-.24,.82);drag=e}}
$('view').onlostpointercapture=()=>drag=null
$('view').onwheel=e=>dist=clamp(dist+e.deltaY*.004,2,7)
$('view').oncontextmenu=e=>e.preventDefault()
window.onkeydown=e=>{if(!ready)return;if(e.code==='Escape'){hide();return}if(!$('veil').hidden)return;keys[e.code]=1;if(e.repeat)return
 if(e.code==="KeyT")environment();if(e.code==='KeyB')bag();if(e.code==='KeyE')use();if(e.code==='KeyM')showMap();if(e.code==='KeyI')idCard(near===guard);if(e.code==='KeyP')profile();if(e.code==='Space'){e.preventDefault();jump()}}
window.onkeyup=e=>delete keys[e.code];window.onblur=()=>{keys={};resetStick();drag=null}
function resize(){cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?79:61;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(low?.88:1.55,devicePixelRatio)*scaleFactor);renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=!low;lastSun=-999}
window.onresize=resize;resize()
function frameState(dt){
 let v=ready&&!seated&&$('veil').hidden,forward=v?((keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0)+stickY):0,side=v?((keys.KeyD||0)-(keys.KeyA||0)+stickX):0
 yaw+=((keys.ArrowRight||0)-(keys.ArrowLeft||0))*dt*1.72
 let speed=(keys.ShiftLeft||keys.ShiftRight||running?6.15:2.55)*(room?.7:1)/Math.max(1,Math.hypot(forward,side)),cs=Math.cos(yaw),sn=Math.sin(yaw)
 vx=T.MathUtils.damp(vx,(forward*sn+side*cs)*speed,16,dt);vz=T.MathUtils.damp(vz,(side*sn-forward*cs)*speed,16,dt)
 if(valid(X+vx*dt,Z))X+=vx*dt;else vx=0
 if(valid(X,Z+vz*dt))Z+=vz*dt;else vz=0
 vY-=dt*13;air=Math.max(0,air+vY*dt);if(!air)vY=0
 let sp=Math.hypot(vx,vz);fx(sp);if(sp>.15){let a=Math.atan2(vx,vz)-hero.root.rotation.y;hero.root.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-15*dt))}
 if(passed){gate=Math.min(1,gate+dt*.75)}
 gates[0].rotation.y=gate*PI/2;gates[1].rotation.y=-gate*PI/2
 pose-=dt;if(pose<=0)gesture=""
 checkFeet(dt);cycleWeather(dt);if(frameCount%12===0)updateGrove(X,Z,low);living(elapsed,dt);pedestrians(elapsed,dt)
 if(thing)thing.position.y=pose>0&&gesture==='eat'?1.11+.36*Math.sin(Math.min(1,pose/1.7)*PI):1.02
 hero.root.position.set(X,air+.078+feet,Z);hero.update(dt,sp,elapsed,seated?'sit':air?'jump':pose>0?gesture:hand?'hold':'')
 for(let {g,x,z,a,r} of jets){let t=(elapsed*.78+a)%1;g.position.set(x+Math.sin(a)*t*r,1.47+2.4*t-3.25*t*t,z+Math.cos(a)*t*r)}
 let focus,verb,step,task
 near=null
 if(inTower(X,Z)){
 ;({near,focus,verb,step,task}=stairsPrompt())
 }else if(room){
 ;({near,focus,verb,step,task}=insideFrame(dt))
 }else{
 let local=targets.slice().sort((a,b)=>D(a)-D(b))[0]
 if(!passed){focus=Z>archZ?home:checkpoint;step=Z>archZ?'01 / ARRIVAL':'02 / SECURITY';task=Z>archZ?'Walk through the arch':'Show ID to the watchman'
 if(Z<=gateZ+7.5&&Math.abs(X)<7){near=guard;verb='Show ID';focus=null}
 }else{focus=goal;step='FREE ROAM';task=goal?.name||local.name;if(D(local)<(local.kind==='item'?1.5:3.15)){near=local;verb=(local.kind==='door'?'Enter ':'')+local.name;if(goal===local){goal=null;focus=null}}
 if(goal&&D(goal)<3){goal=null;focus=null}
 }
 if(!near&&passed){let person=people.find(p=>p!==guard&&p.a.root.visible&&D(p)<2.35);if(person){near=person;verb='Meet '+person.name}}
 }
 $('loc').textContent=room?.name||(Math.abs(X)<12&&Z>archZ?'Outer entrance':Math.abs(X)<12&&Z>gateZ+7?'College road':Math.abs(X)<12&&Z>gateZ-2?'Security':targets.reduce((a,b)=>D(a)<D(b)?a:b).name)
 $('step').textContent=step;$('quest').textContent=task;$('interact').hidden=!near;if(near)$('interact').textContent=(mobile?'':'E   ·   ')+verb
 const tower=inTower(X,Z),hall=!room&&Math.abs(X)<22&&Z<6&&Z> -12
 let boom=tower?Math.min(2.45,dist):room||hall?Math.min(3.35,dist):dist
 for(let d=.4;d<boom;d+=.22){let x=X-sn*d,z=Z+cs*d;if(tower?(x-originX()>21.36||Math.abs(z-originZ())>2.73):((room?indoors.solids:solids(x)).some(([a,b,w,h])=>Math.abs(x-a)<w-.12&&Math.abs(z-b)<h-.12))){boom=Math.max(.42,d-.25);break}}
 hero.root.visible=true
 let h=1.38+air*.7+eyeBase-(seated?.32:0),angle=clamp(pitch+(tower?.08:0),-.95/boom,tower?.34:room||hall?.46:.82)
 cam.position.set(X-sn*boom*Math.cos(angle),h+boom*Math.sin(angle)+.48,Z+cs*boom*Math.cos(angle))
 cam.lookAt(X+sn*2,h+.32-Math.tan(angle)*2,Z-cs*2);cam.updateMatrixWorld();sky.position.copy(cam.position)
 if(Math.hypot(X-lastSun,Z-lastZ)>8||(!low&&frameCount%3===0)){lastSun=X;lastZ=Z;sun.position.set(X+28,49-32*climate.night.value,Z-43);sun.target.position.set(X,0,Z);renderer.shadowMap.needsUpdate=true}
 if(focus){
 let q=new V(focus.x,room?feet+1.6:focus===home?4:2.55,focus.z).project(cam)
 let u=q.z>1?(q.x<0?.91:.09):clamp(.5+.5*q.x,.11,.89),b=q.z>1?.53:clamp(.5-.5*q.y,.29,.68)
 $('pin').style.left=u*100+'%';$('pin').style.top=b*100+'%';$('pin').firstChild.textContent=focus.name+'  ·  '+Math.round(D(focus))+' m'
 }
 $('pin').hidden=!focus
 if(frameCount++%4===0)drawMap($('mini'),false)
}
function monitorFrame(dt){
 if(!$('veil').hidden||dt<=0||dt>.35)return
 rollingFPS=.965*rollingFPS+.035/dt
 slowFor=rollingFPS<26?slowFor+dt:0
 fastFor=rollingFPS>49?fastFor+dt:0
 if(slowFor>2.6&&scaleFactor>.71){scaleFactor=Math.max(.7,scaleFactor-.1);slowFor=0;resize()}
 if(fastFor>8&&scaleFactor<1){scaleFactor=Math.min(1,scaleFactor+.1);fastFor=0;resize()}
}
function tick(t){if(document.hidden||!ready){previous=t;requestAnimationFrame(tick);return}monitorFrame((t-previous)/1000);let dt=clamp((t-previous)/1000,.001,.065);previous=t;elapsed+=dt;frameState(dt);if($('veil').hidden||frameCount%10===0)renderer.render(scene,cam);requestAnimationFrame(tick)}
tick(previous)

