const mobile=matchMedia('(pointer:coarse)').matches;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
const sun=new T.DirectionalLight(0xffefd4,2.1),hemi=new T.HemisphereLight(0xfffaff,0xbfb1a3,1.86);
scene.add(hemi,sun,sun.target);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-33,right:33,bottom:-33,top:33,near:1,far:160});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.setScalar(mobile?1024:2048);sun.shadow.bias=-.00022;sun.shadow.normalBias=.035;
scene.fog=new T.FogExp2(0xc3dce4,.0088);
const sky=new T.Mesh(new T.SphereGeometry(246,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;
float hash(vec2 p){return fract(sin(dot(mod(p,200.),vec2(12.99,78.233)))*43758.54);}
float noise(vec2 p){vec2 f=fract(p); f=f*f*(3.-2.*f);vec2 i=floor(p);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){vec3 n=normalize(v);vec2 p=n.xz/(max(n.y,.01)+.08)*3.;float c=noise(p)*.52+noise(p*2.35)*.28+noise(p*5.)*.14+noise(p*13.)*.06;
vec3 b=mix(vec3(.94,.94,.9),vec3(.18,.52,.86),pow(smoothstep(-.06,.78,n.y),.46));
float r=length(n-normalize(vec3(.43,.48,-1.)));vec3 shade=mix(b,vec3(1.,.99,.98),smoothstep(.54,.77,c)*smoothstep(.02,.16,n.y)*.86);gl_FragColor=vec4(shade+(vec3(1.,.81,.43)*(.32*exp(-r*6.)+1.-smoothstep(.028,.033,r))),1.);}`}));
scene.add(sky);
function surface(x,z,w,d,color,y=.02,style='grain',scale=6){
 if(color==='#696e72')style='asphalt'
 if(style==='brick')style='paver'
 if(z===-3.16||z===-3&&w<7)style='tile'
 const key=style+color
 let m=surface[key]??=finishMaterial(style,color,style!=='tile')
 let g=new T.PlaneGeometry(w,d),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/scale,u.getY(i)*d/scale);
 let o=new T.Mesh(g,m);o.rotation.x=-PI/2;o.position.set(x,y,z);o.receiveShadow=true;scene.add(o)}
const roads=[],lots=[],targets=[];
function road(x,z,w,d){roads.push([x,z,w,d]);surface(x,z,w,d,'#696e72',.014+roads.length*.00013)}
const leaves=null,wind=climate.time;
function hedge(x,z,n,vertical=false){for(let i=0;i<n;i++){
 let X=x+(vertical?0:i*.78),Z=z+(vertical?i*.78:0);obj('l',i%3?0x52762a:0x77932f,X,.38,Z,1.14,.86+rand()*.2,1.15,null,0,i)
 for(let j=0;j<3;j++)ball([0xffae26,0xf56641,0xffe6a3][i%3],X+rand()*.8-.4,.77+rand()*.12,Z+rand()*.8-.4,.14,.13,.14)}}

worldLayout()
campusBuildings()
const gates=buildEntry()
installPrecinct();grounds();landscaping();wildlife();finishTrees()
const rooms=buildRooms();batch()
scene.traverse(o=>{if(o.isInstancedMesh&&o.material.map!==leaves){o.castShadow=true;o.receiveShadow=true}})
