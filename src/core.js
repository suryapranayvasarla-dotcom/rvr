'use strict';
const $=x=>document.getElementById(x),T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.05,280),renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});
const PI=Math.PI,V=T.Vector3,clamp=T.MathUtils.clamp;let seed=345,rand=()=>((seed=seed*16807%2147483647)/2147483647);
const shapes={b:new T.BoxGeometry(),s:new T.SphereGeometry(.5,10,7),c:new T.CylinderGeometry(.5,.5,1,12),t:new T.CylinderGeometry(.08,.5,1,9),l:new T.DodecahedronGeometry(.5)},mat={},groups={},blocks=[],places=[],people=[];
function obj(type,color,x,y,z,w,h,d,parent,rz=0,ry=0,rx=0){
let n;if(!parent){n=new T.Object3D()}else{n=new T.Mesh(shapes[type],mat[color]??=new T.MeshLambertMaterial({color}));parent.add(n)}
n.position.set(x,y,z);n.scale.set(w,h,d);n.rotation.set(rx,ry,rz,'YXZ');if(!parent){n.updateMatrix();(groups[type]??=[]).push([n.matrix,new T.Color(color)])}return n}
const box=(...a)=>obj('b',...a),ball=(...a)=>obj('s',...a),cyl=(...a)=>obj('c',...a),group=(p,x=0,y=0,z=0)=>{let o=new T.Group();p.add(o);o.position.set(x,y,z);return o};
function batch(){for(let [k,list]of Object.entries(groups)){let inst=new T.InstancedMesh(shapes[k],finishMaterial("stucco",0xffffff,true),list.length);list.forEach(([a,b],i)=>{inst.setMatrixAt(i,a);inst.setColorAt(i,b)});scene.add(inst)}}
function obstacle(x,z,w,d){blocks.push([x,z,w/2+.35,d/2+.35])}
function texture(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'));let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function sign(str,x,y,z,w,h,back='#103c50',front='#fffbeb',angle=0){
let t=texture(1024,Math.round(1024*h/w),ctx=>{let H=ctx.canvas.height;ctx.fillStyle=back;ctx.fillRect(0,0,1024,H);ctx.strokeStyle=front;ctx.lineWidth=3;ctx.strokeRect(9,9,1006,H-18);ctx.fillStyle=front;ctx.font='bold '+Math.min(H*.62,150)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,512,H*.52,942)});
let s=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));s.position.set(x,y,z);s.rotation.y=angle;scene.add(s)}
const shadeTex=texture(128,128,c=>{let grad=c.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#101723a0');grad.addColorStop(.65,'#10172355');grad.addColorStop(1,'#10172300');c.fillStyle=grad;c.fillRect(0,0,128,128)});
const shadowMat=new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false}),plane=new T.PlaneGeometry();
function shadow(x,z,w,d,p=scene){let s=new T.Mesh(plane,shadowMat);s.rotation.x=-PI/2;s.position.set(x,.047,z);s.scale.set(w,d,1);p.add(s)}
const cream=0xffe0b8,coral=0xbc5946,white=0xfff3d9,glass=0x264657,iron=0x23333a,gold=0xe5a047;
