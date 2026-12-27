// Repeatable outdoor finishes. RGBA colour, tangent normals and packed AO/roughness/metalness.
const finishes=new Map()
function finishMaps(style){
 if(finishes.has(style))return finishes.get(style)
 const N=256,n=N*N,H=new Float32Array(n),C=new Uint8Array(n*4),P=new Uint8Array(n*4),A=new Uint8Array(n*4)
 let s=331,noise=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)-.5
 const grids=[4,8,16,32,64,128].map(k=>Array.from({length:k*k},noise))
 function value(x,z,o){
  let k=4<<o,u=x*k/N,v=z*k/N,i=u|0,j=v|0
  u-=i;v-=j;u=u*u*(3-2*u);v=v*v*(3-2*v)
  let f=(a,b)=>grids[o][(b%k)*k+a%k]
  return (1-v)*(f(i,j)*(1-u)+f(i+1,j)*u)+v*(f(i,j+1)*(1-u)+f(i+1,j+1)*u)
 }
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){
  let k=z*N+x,grain=noise(),coarse=value(x,z,0)+.63*value(x,z,1)+.38*value(x,z,2)+.25*value(x,z,3)
  let pebble=value(x,z,4)+value(x,z,5),joint=false,rough=.87,tint=0,task=style==='paver'||style==='tile'
  if(task){
    let a=style==='tile'?32:32,b=style==='tile'?32:16,u=(x+(style==='tile'?0:16*Math.floor(z/b)))%a,v=z%b
    joint=u<1||v<1
    tint=8*Math.sin(712*Math.floor((x-u)/a)+Math.floor(z/b)*34)
    H[k]=joint?-.6:(Math.min(u,a-u,v,b-v,2)-1)*.13+pebble*.04+grain*.07
    rough=style==='tile'?.43:.73
  }else H[k]=.12*coarse+(.11*grain+pebble*.09)*(style==='grass'?2:1)
  let g=style==='asphalt'?56:style==='grass'?67:style==='stucco'?21:29
  let val=clamp(227+tint+coarse*21+g*(grain+pebble*.48)-(joint?52:0),65,255)
  C.set([val,val,Math.min(255,val+Math.floor(4*coarse)),255],k*4)
  A.set([joint?160:249,clamp(255*(rough+grain*.1+coarse*.09),12,255),0,255],4*k)
 }
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){
  let y=(u,v)=>H[((v+N)%N)*N+(u+N)%N],a=y(x-1,z)-y(x+1,z),b=y(x,z-1)-y(x,z+1),r=126/Math.hypot(a,b,1)
  P.set([128+a*r,128+b*r,128+r,255],4*(x+z*N))
 }
 function tex(bytes){let t=new T.DataTexture(bytes,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
 const maps={map:tex(C),normalMap:tex(P),roughnessMap:tex(A)}
 maps.map.colorSpace=T.SRGBColorSpace;finishes.set(style,maps);return maps
}
const climate={time:{value:0},wet:{value:0},snow:{value:0},wind:{value:.64},cloud:{value:0},night:{value:0},dir:{value:new T.Vector2(.93,.36)}}
function finishMaterial(type,color,exposed){
 let m=new T.MeshStandardMaterial({color,...finishMaps(type),roughness:1})
 m.normalScale.setScalar(type==='stucco'?.44:.87)
 if(!exposed)return m
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{cvWet:climate.wet,cvSnow:climate.snow,cvTime:climate.time})
  shader.vertexShader='varying vec3 cvPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec4 cvPoint=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    cvPoint=instanceMatrix*cvPoint;
   #endif
   cvPos=(modelMatrix*cvPoint).xyz;
   #include <project_vertex>`)
  shader.fragmentShader='varying vec3 cvPos;uniform float cvWet,cvSnow,cvTime;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec2 q=cvPos.xz;
   vec3 upDir=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));
   float facing=smoothstep(0.4,0.95,dot(normal,upDir));
   float shelter=1.-(1.-step(18.,abs(q.x)))*step(-12.,q.y)*(1.-step(13.05,q.y))*(1.-step(7.,cvPos.y));
   float pool=sin(q.x*1.1+cos(q.y*.8))+cos(q.y*1.9+sin(q.x*1.6))+.33*sin(q.y*6.-q.x*4.);
   float puddle=smoothstep(-.4,1.5,pool);
   float damp=cvWet*facing*shelter;
   float frost=smoothstep(.03,.82,cvSnow*(.92+pool*.16))*facing*shelter;
   diffuseColor.rgb=mix(diffuseColor.rgb*(1.-damp*(.35+puddle*.27)),vec3(.81,.875,.95),frost);
   roughnessFactor=mix(mix(roughnessFactor,.084,damp*(.74+.26*puddle)),.92,frost);
   normal=normalize(mix(normal,upDir,damp*puddle*.85));`).replace('#include <opaque_fragment>',`
   float grazing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   outgoingLight+=damp*vec3(.28,.39,.52)*grazing*(.4+.6*puddle);
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=> 'campus-outdoor-5'
 return m
}
const treeSites=[],canopies=[]
function tree(x,z,h=6+rand()*3){
 obstacle(x,z,.44,.44)
 treeSites.push({x,z,h,a:rand()*PI*2})
}
function windProgram(shader){
 Object.assign(shader.uniforms,{cvWind:climate.wind,cvTime:climate.time,cvDirection:climate.dir})
 shader.vertexShader='uniform float cvWind,cvTime;uniform vec2 cvDirection;attribute float flexibility;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   vec2 origin=instanceMatrix[3].xz;
   float phase=dot(origin,cvDirection)*.17;
   float gust=sin(cvTime*1.36+phase)+.54*sin(cvTime*2.71+phase*1.7+position.y*.44);
   float flutter=sin(cvTime*5.6+position.x*2.9+position.z*3.7+phase);
   float weight=flexibility*cvWind;
   transformed.xz+=cvDirection*weight*(.21*gust+.14+.07*flutter);
   transformed.y+=.045*weight*flutter;`)
}
function finishTrees(){
 for(let name of ['CV_RainTree','CV_TreeFar']){
  const [data,tri]=treeModels[name],g=new T.BufferGeometry()
  for(let [key,start,n] of [['position',0,3],['color',3,3],['flexibility',6,1]])g.setAttribute(key,new T.Float32BufferAttribute(data.flatMap(p=>p.slice(start,start+n)),n))
  g.setIndex(tri);g.computeVertexNormals()
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide})
  m.onBeforeCompile=windProgram
  const obj=new T.InstancedMesh(g,m,treeSites.length)
  obj.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
  obj.customDepthMaterial.onBeforeCompile=windProgram
  obj.castShadow=obj.receiveShadow=true;obj.frustumCulled=false
  canopies.push(obj);scene.add(obj)
 }
 updateGrove(0,18,false)
}
function updateGrove(x,z,light){
 let d=new T.Object3D()
 for(let m of canopies)m.count=0
 for(let t of treeSites){
  let dd=Math.hypot(x-t.x,z-t.z),m=canopies[dd<(light?23:51)?0:1]
  if(dd>(light?114:202))continue
  d.position.set(t.x,.013,t.z);d.rotation.y=t.a;d.scale.set(.77+t.h*.031,t.h/7.6,.8+t.h*.023);d.updateMatrix()
  m.setMatrixAt(m.count++,d.matrix)
 }
 for(let m of canopies)m.instanceMatrix.needsUpdate=true
}
