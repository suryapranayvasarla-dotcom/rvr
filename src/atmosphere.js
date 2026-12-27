// Weather state is independent of movement and the local demo profile.
const skies={
 sun:['Clear',.05,0,0,0,0],gold:['Golden hour',.1,0,0,.66,0],rain:['Monsoon',1,1,0,.24,1],
 snow:['Snow',.79,0,1,.08,0],evening:['Dusk',.25,0,0,1,0]
}
let airMode='sun',breeze=.72,direction=22,wxRain=0,wxSnow=0
const skyMat=sky.material
skyMat.uniforms={cvCloud:climate.cloud,cvTwilight:climate.night,cvT:climate.time}
skyMat.fragmentShader='uniform float cvCloud,cvTwilight,cvT;\n'+skyMat.fragmentShader
.replace('float c=noise','p.x+=.008*cvT;float c=noise')
.replace('float r=length',`b=mix(b,mix(vec3(.99,.52,.225),vec3(.095,.21,.43),smoothstep(.0,.57,n.y)),smoothstep(0.,.68,cvTwilight));
 b=mix(b,mix(vec3(.45,.29,.38),vec3(.041,.099,.225),smoothstep(.0,.57,n.y)),smoothstep(.68,1.,cvTwilight));
 float r=length`).replace('vec3(.43,.48,-1.)','vec3(.43,.48-.46*cvTwilight,-1.)')
.replace('gl_FragColor=vec4(shade+',`shade=mix(shade,vec3(.42,.49,.56)+.19*c-.13*max(n.y,0.),cvCloud);
 gl_FragColor=vec4(shade+(1.-cvCloud)*`)
const fxPool=(type,N)=>{
 let line=type==='rain',arr=new Float32Array(N*(line?6:3)),g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage))
 let m=line?new T.LineBasicMaterial({color:0xd4e9ff,transparent:true,depthWrite:false}):new T.PointsMaterial({color:0xf5f9ff,transparent:true,depthWrite:false,size:.084})
 let obj=line?new T.LineSegments(g,m):new T.Points(g,m)
 obj.visible=false;obj.frustumCulled=false;obj.userData.weather=true;scene.add(obj)
 return {arr,obj,g,m,N,line}
}
const drizzle=fxPool('rain',3100),flakes=fxPool('snow',1950)
const splashes=new T.InstancedMesh(new T.RingGeometry(.8,1,9),new T.MeshBasicMaterial({transparent:true,color:0xd6eafa,opacity:.34,depthWrite:false}),120)
splashes.visible=false;splashes.frustumCulled=false;splashes.userData.weather=true;scene.add(splashes)
const lamps=[],haloMap=texture(128,128,c=>{
 let f=c.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'#fffcde');f.addColorStop(.15,'#ffe2a9a6');f.addColorStop(1,'#ffd48a00');c.fillStyle=f;c.fillRect(0,0,128,128)
})
const lum=new T.SpriteMaterial({map:haloMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
for(let z of [26,39,52,65,78])for(let s of [-1,1]){
 let l=new T.Sprite(lum);l.position.set(7.06*s,5,z);l.scale.setScalar(2.56);scene.add(l);lamps.push(l)
}
const porch=new T.PointLight(0xffce86,0,22,1.65);porch.position.set(0,5.44,9.85);scene.add(porch)
const coldColor=new T.Color(),duskHue=new T.Color(0xf68a54),weatherFog=new T.Color(0x92a2ae)
function covered(x,z){
 return (x>-65&&x<40&&z> -12.4&&z<6.1)||Math.abs(x)<18&&z>=6&&z<13.22||
 Math.abs(x-theatre.X)<theatre.W/2&&Math.abs(z-theatre.Z)<theatre.D/2
}
function drops(pool,strength,dt){
 let {N,obj,arr,g,m,line}=pool
 obj.visible=!room&&strength>.006
 if(!obj.visible)return
 let count=Math.ceil(N*(low?.31:1)),wind=climate.wind.value,dir=climate.dir.value,t=elapsed
 m.opacity=strength*(line?.38:.88)
 for(let i=0,j=0;i<count;i++){
  let u=(i*.61803398875)%1,sp=line?14+6*u:1.28+.86*u
  let y=16-((i*7.437+t*sp)%16)
  let x=X-20+((i*137.88-X+(16-y)*wind*dir.x*(line?.18:.49)+400)%40)
  let z=Z-20+((i*71.719-Z+(16-y)*wind*dir.y*(line?.18:.49)+400)%40)
  if(!line){x+=Math.sin(t*.9+i)*.57;z+=Math.cos(t*1.31+i)*.44}
  if(covered(x,z))y=-5
  arr[j++]=x;arr[j++]=y;arr[j++]=z
  if(line){arr[j++]=x-dir.x*wind*.12;arr[j++]=y+.55;arr[j++]=z-dir.y*wind*.12}
 }
 g.setDrawRange(0,count*(line?2:1));g.attributes.position.needsUpdate=true
}
function cycleWeather(dt){
 let [,overcast,rain,snow,night]=skies[airMode],w=climate
 const ease=(a,b,s=2)=>T.MathUtils.damp(a,b,s,dt)
 w.cloud.value=ease(w.cloud.value,overcast);w.night.value=ease(w.night.value,night)
 wxRain=ease(wxRain,rain);wxSnow=ease(wxSnow,snow)
 w.snow.value=ease(w.snow.value,snow,snow?.145:.41)
 w.wet.value=ease(w.wet.value,rain,rain?.69:.17)
 w.wind.value=ease(w.wind.value,breeze*(rain?1.65:1))
 w.dir.value.set(Math.cos(direction*PI/180),Math.sin(direction*PI/180))
 let dark=w.night.value,cloud=w.cloud.value
 hemi.intensity=room?1.91:1.85-.98*dark-.35*cloud
 sun.intensity=room?1.8:2.2*(1-.92*cloud)*(1-.81*dark)
 sun.color.set(0xffefd4).lerp(duskHue,dark)
 scene.fog.density=room?.003:.0076+.012*cloud+.006*dark
 scene.fog.color.set(0xc3dce4).lerp(coldColor.set(0x9c677d),dark).lerp(weatherFog,cloud)
 lum.opacity=dark*dark;porch.intensity=room?0:dark*31
 for(let l of lamps)l.visible=dark>.13&&!room
 drops(drizzle,wxRain,dt);drops(flakes,wxSnow,dt)
 splashes.visible=wxRain>.08&&!low&&!room
 if(splashes.visible){
   splashes.material.opacity=wxRain*.35
   for(let i=0;i<120;i++){
    let q=elapsed*2.3+i*.36,f=Math.floor(q),a=X-9+(i*9.79+f*11.56)%18,b=Z-9+(i*5.67+f*13.77)%18
    stamp.position.set(a,covered(a,b)?-2:.079,b);stamp.scale.setScalar(.16*(q-f));stamp.rotation.set(-PI/2,0,0);stamp.updateMatrix();splashes.setMatrixAt(i,stamp.matrix)
   }
   splashes.instanceMatrix.needsUpdate=true
 }
 if(typeof showerGain!=='undefined'&&showerGain)showerGain.gain.value=wxRain*(room||covered(X,Z)?.024:.119)
}
function chooseSky(key){
 if(!(key in skies))return
 airMode=key;$('weatherText').textContent=skies[key][0]
}
function environment(){
 let html='<div class="skies">'+Object.entries(skies).map(([k,[name]])=>'<button data-sky="'+k+'" aria-pressed="'+(k===airMode)+'"><i class="'+k+'"></i>'+name+'</button>').join('')+'</div>'+
 '<label class="wlabel">Wind strength <output id="gustLabel">'+Math.round(breeze*100)+'%</output></label><input aria-label="Wind strength" id="gust" type="range" min="0" max="180" value="'+Math.round(breeze*100)+'">'+
 '<label class="wlabel">Wind direction <output id="angleLabel">'+direction+'°</output></label><input aria-label="Wind direction" id="angle" type="range" min="0" max="360" value="'+direction+'">'+
 '<small class="tag">'+(low?'Performance':'High detail')+' · '+Math.round(rollingFPS)+' FPS · '+Math.round(100*scaleFactor)+'% resolution</small><p id="hint">Snow is a creative effect. Let it settle for a few seconds. Wet paths dry gradually.</p>'
 panel('Campus weather',html,[['Resume walk',hide],[low?'Use high detail':'Use performance mode',()=>{low=!low;resize();hide()}]])
 let options=$('panel').querySelectorAll('[data-sky]')
 for(let b of options)b.onclick=()=>{chooseSky(b.dataset.sky);for(let other of options)other.setAttribute('aria-pressed',String(b===other))}
 $('gust').oninput=e=>{$('gustLabel').textContent=e.target.value+'%';breeze=Number(e.target.value)/100}
 $('angle').oninput=e=>{$('angleLabel').textContent=e.target.value+'°';direction=Number(e.target.value)}
}
$('weather').onclick=environment

