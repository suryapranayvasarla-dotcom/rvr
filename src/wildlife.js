let matchBall,leafDrift
function wildlife(){
 for(let i=0;i<3;i++){
  let {X:x,Z:z}=byType("pen")[i]
  surface(x,z,5.75,7,'#bfa56f',.034,'grain');obstacle(x,z,5.67,7)
  for(let s of [-1,1]){
   for(let h of [.18,1.69,3.12]){
    box(0x26554a,x,h,z+s*3.5,5.72,h===.18?.3:.071,.09)
    box(0x26554a,x+s*2.82,h,z,.09,h===.18?.3:.071,7)
   }
   for(let k=-1;k<2;k++){
    cyl(0x235843,x+k*2.82,1.6,z+s*3.5,.094,3.2,.094);cyl(0x235843,x+s*2.82,1.6,z+k*3.5,.094,3.2,.094)}
   for(let k=-2.8;k<2.82;k+=.19)box(iron,x+k,1.62,z+s*3.5,.015,3,.015)
   for(let k=-3.5;k<3.5;k+=.2)box(iron,x+s*2.82,1.62,z+k,.015,3,.015)
   for(let h=.33;h<=3.06;h+=.21)box(iron,x,h,z+s*3.5,5.68,.012,.015)
   box(0x52817a,x+s*1.5,3.51,z,3.23,.1,7.42,null,-s*.227)
  }
  sign(['PIGEONS','RABBITS','TORTOISES'][i],x,2.84,z+3.61,3,.54,'#124b3e')
  if(i===0){for(let h of [1.13,2.12])cyl(0x734229,x,h,z,.09,5,.09,null,PI/2)}
  if(i===2){cyl(0x528894,x,.07,z-1.55,3,.06,2)}
  for(let j=0;j<5;j++){
   const g=group(scene,x+(j-2)*.88,i===0?(j%2?1.18:2.16):.06,z+(i?.7+j%2:0))
   critters.push({g,i,x:g.position.x,z:g.position.z})
   const c=i===0?0x859aa9:i===1?(j%2?0xe4cfbc:0xfff8ee):0x596638
   ball(c,0,.28,0,.37,.36,.55,g);ball(c,0,i===2?.24:.5,.2,.26,.26,.25,g)
   for(let s of [-1,1]){
    ball(iron,.094*s,i===2?.26:.525,.27,.037,.037,.04,g)
    ball(c,.13*s,.125,.09,.094,.19,.13,g)
    if(i===1){ball(c,.065*s,.698,.18,.09,.32,.108,g,-s*.2);ball(0xfab4a1,.065*s,.73,.22,.046,.21,.042,g,-s*.2)}
    if(!i)ball(0x394551,.14*s,.3,-.047,.097,.23,.52,g)
   }
   if(!i)ball(gold,0,.46,.34,.07,.05,.15,g)
   if(i===2)obj('l',0x7a5329,0,.33,-.05,.53,.42,.6,g)
   if(i===1)ball(white,0,.28,-.27,.17,.17,.17,g)
  }
 }
 actor(15,-41,0xbba98d,'keeper');marker('animals','Animal enclosures',17,-42,'field')
 for(let [x,z] of [[-112,-36],[-76,-67],[-83,-44],[6,-35],[-34,-64],[38,-61],[-62,-21],[11,60],[-12,69],[28,17],[78,-66],[95,-70]]){
  let g=group(scene,x,.04,z),c=0x987253,limbs=[]
  ball(c,0,.47,0,.37,.52,.31,g);ball(0xcba579,0,.46,.083,.27,.4,.22,g)
  ball(c,0,.816,.046,.369,.37,.37,g);ball(0xd6a382,0,.78,.173,.239,.22,.19,g)
  for(let s of [-1,1]){
   ball(0xe0a78a,.182*s,.805,.048,.115,.134,.077,g);ball(iron,.068*s,.851,.214,.035,.035,.05,g)
   const arm=group(g,.175*s,.63,.07),leg=group(g,.14*s,.32,0)
   limbs.push({arm,leg,s})
   cyl(c,0,-.24,.04,.091,.52,.09,arm,-s*.102,0,-.29)
   ball(0x624737,0,-.49,.12,.115,.089,.153,arm)
   ball(c,0,-.134,0,.17,.28,.27,leg);ball(0x5b4338,0,-.237,.129,.123,.079,.28,leg)
  }
  let tail=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0,.32,-.12],[0,.2,-.46],[.07,.46,-.65],[.13,.72,-.58],[.17,.7,-.47]].map(a=>new V(...a))),12,.028,5,false),new T.MeshLambertMaterial({color:c}));g.add(tail)
  critters.push({g,i:3,x,z,limbs,tail})
 }
 matchBall=ball(0xb9261b,53,1,58,.16,.16,.16,scene)
 for(let i=0;i<460;i++){const z=i%2?33+rand()*50:-13-rand()*55,x=(rand()-.5)*(z>0?11:7);obj('l',i%3?0xab803e:0xa99d43,x,.065,z,.064,.02,.168,null,0,i)}
 leafDrift=new T.InstancedMesh(shapes.l,new T.MeshLambertMaterial({color:0xc8a546}),68);leafDrift.frustumCulled=false;scene.add(leafDrift)
}
const stamp=new T.Object3D()
function living(t,dt){
 wind.value=t
 const f=t%5.2
 matchBall.position.set(pitchSite.X+(f>1.6?Math.min(f-1.6,1.8)*6:0),.16+(f<1.6?1.22*Math.abs(Math.cos(2.9*f)):3.6*Math.max(0,Math.sin((f-1.6)*1.7))),pitchSite.Z+(f<1.6?-8+10*f:8-Math.min(f-1.6,1.8)*8))
 matchBall.visible=f<3.6&&!room
 for(let rotor of rotors)rotor.rotation.y=t*1.35
 for(let {a,x,z,kind} of performers){
  a.root.visible=!room&&Math.hypot(X-x,Z-z)<48;if(!a.root.visible)continue
  if(a.bat)a.bat.rotation.x=-.25-1.6*Math.exp(-15*(f-1.57)**2)
  let keeper=kind==='keeper',walk=keeper?Math.sin(t*.26):.0
  a.root.position.x=x+(keeper?7+walk*8:kind==='player'&&x!==pitchSite.X?.86*Math.sin(t+x):0)
  if(keeper)a.root.rotation.y=PI-1.1*Math.cos(t*.26)
  a.update(dt,keeper?1.3*Math.abs(Math.cos(t*.26)):kind==='player'&&x!==pitchSite.X?.55:0,t,(kind==='worker'||keeper)&&Math.sin(t)>.7||z===pitchSite.Z-8&&f<.75?'wave':'')
 }
 for(let {g,i,x,z,roam,limbs,tail} of critters){
   if(i===3){
    let speed=advance(roam,dt),d=Math.hypot(X-roam.x,Z-roam.z)
    g.visible=!room&&d<42;if(!g.visible)continue
    let stride=speed?Math.sin(t*9+x):0
    g.position.set(roam.x,.05+.064*Math.abs(stride),roam.z)
    for(let {arm,leg,s} of limbs){
      arm.rotation.x=.64*stride*s-.12;leg.rotation.x=-.57*stride*s
    }
    tail.rotation.y=.27*Math.sin(t*3.2+x)
    g.rotation.x=T.MathUtils.damp(g.rotation.x,speed?.26:0,8,dt)
    face(g,d<3?Math.atan2(X-g.position.x,Z-g.position.z):roam.dir,dt)
    if(d<3){
     if(hand&&gesture!=='eat'&&snacks.includes(hand)&&d<1.32&&$('veil').hidden){let item=hand;takeOne(item);toast('A monkey grabbed your '+item+'!')}}
   }else if(i){g.position.z=z+.56*Math.sin(t*(i===1?.81:.27)+x);g.position.y=.08+(i===1?Math.max(0,Math.sin(4*t+x))*.11:0)}
 }
 leafDrift.visible=!room&&climate.snow.value<.35
 if(!room)for(let j=0;j<68;j++){stamp.position.set(Math.sin(j*81)*9+Math.sin(t+j)*climate.wind.value+climate.dir.value.x*climate.wind.value*((j*1.773+t*.88)%8)*.45,8-(j*1.773+t*.88)%8,Math.cos(j*61)*43+9+climate.dir.value.y*climate.wind.value*((j*1.773+t*.88)%8)*.45);stamp.rotation.set(t+j,j,t*2);stamp.scale.set(.09,.018,.19);stamp.updateMatrix();leafDrift.setMatrixAt(j,stamp.matrix)}
 leafDrift.instanceMatrix.needsUpdate=true
}
