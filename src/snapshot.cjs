// Export the outdoor geometry from the bundled Three.js scene to Blender for route studies.
const fs=require('fs'),vm=require('vm')
let setup=fs.readFileSync('selftest.cjs','utf8').split('vm.runInContext(\x60')[0].replace("getContext(){return ctx}","getContext(){return new Proxy({canvas:this,fillText:(v)=>this.label=v},{get:(t,k)=>t[k]||(()=>ctx)})}")
let capture=`
const portion=${JSON.stringify(process.argv[2]||'campus')};


ready=true;passed=true;gate=1;warp(.25,portion==='campus'?51:19);for(let j=0;j<28;j++){elapsed+=.05;frameState(.05)};scene.updateMatrixWorld(true)
const coord=new V(),ib=new T.Matrix4(),combined=new T.Matrix4(),paint=new T.Color(),vb=Buffer.alloc(95000000),fb=Buffer.alloc(90000000),labels=[]
let nv=0,nf=0
scene.traverseVisible(o=>{
 if(!o.isMesh||o===sky||o.material===shadowMat||o.material.polygonOffset&&o.material.vertexColors&&o.material.transparent||o===leafDrift||o.userData.weather)return
 if(portion!=='campus'&&(o.isSkinnedMesh||canopies.includes(o)||o.material.transparent&&o.material.opacity<.15))return
 const g=o.geometry,ix=g.index,P=g.attributes.position,C=g.attributes.color
 const inside=(x,z)=>x>-65&&x<40&&z> -12.8&&z<14.5
 if(typeof o.material.map?.image?.label==="string"){const at=o.getWorldPosition(new V());if(portion==="campus"||(portion==="landmark")===inside(at.x,at.z))labels.push([o.material.map.image.label,...o.getWorldPosition(new V()).toArray(),g.parameters.width,g.parameters.height,new T.Euler().setFromQuaternion(o.getWorldQuaternion(new T.Quaternion()),"YXZ").y]);if(o.material.alphaTest)return}
 if(o.isSkinnedMesh)o.skeleton.update()
 for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
  combined.copy(o.matrixWorld)
  if(o.isInstancedMesh){o.getMatrixAt(i,ib);combined.multiply(ib)}
  let ox=combined.elements[12],oz=combined.elements[14]
  if(Math.abs(oz)>165||Math.abs(ox)>165)continue
  if(portion!=='campus'){
   let center=new V()
   if(!g.boundingBox)g.computeBoundingBox()
   g.boundingBox.getCenter(center).applyMatrix4(combined)
   let main=inside(center.x,center.z)&&!(g.parameters?.width>180)
   if((portion==="landmark")!==main)continue
  }
  let color=o.material.color?.clone()||new T.Color(0xeeeeee);if(o.instanceColor)o.getColorAt(i,color)
  if(o.material.map&&!o.instanceColor){let k=Object.keys(surface).find(k=>surface[k]===o.material);if(k)color.set(k.slice(-7));else color.set(o.material.map.image?.label?0x12424c:0x344956)}
  let base=nv
  for(let n=0;n<P.count;n++){
   coord.fromBufferAttribute(P,n);if(o.isSkinnedMesh)o.applyBoneTransform(n,coord);coord.applyMatrix4(combined)
   paint.copy(color);if(C)paint.multiply(new T.Color().fromBufferAttribute(C,n));paint.convertLinearToSRGB()
   let j=nv++*15;vb.writeFloatLE(coord.x,j);vb.writeFloatLE(-coord.z,j+4);vb.writeFloatLE(coord.y,j+8);vb[j+12]=Math.min(255,Math.round(paint.r*255));vb[j+13]=Math.min(255,Math.round(paint.g*255));vb[j+14]=Math.min(255,Math.round(paint.b*255))
  }
  for(let n=0;n<(ix?ix.count:P.count);n+=3){
    let j=nf++*13;fb[j]=3;for(let m=0;m<3;m++)fb.writeUInt32LE(base+(ix?ix.getX(n+m):n+m),j+1+4*m)
  }
 }
})
console.log(portion,nv,nf,labels.length)
fs.writeFileSync('../Unreal/Assets/Grove.json',JSON.stringify(treeSites))
for(const [name,maps] of finishes)for(const [type,tex] of Object.entries(maps))fs.writeFileSync('/tmp/'+name+'_'+type+'.rgba',Buffer.from(tex.image.data))
fs.writeFileSync('/tmp/'+portion+'_labels.json',JSON.stringify(labels))
fs.writeFileSync('/tmp/'+portion+'.ply',Buffer.concat([Buffer.from(['ply','format binary_little_endian 1.0','element vertex '+nv,'property float x','property float y','property float z','property uchar red','property uchar green','property uchar blue','element face '+nf,'property list uchar uint vertex_indices','end_header',''].join('\\n')),vb.subarray(0,nv*15),fb.subarray(0,nf*13)]))
`
new Function('require','capture',setup+';sandbox.Buffer=Buffer;vm.runInContext(capture,sandbox)')(require,capture)
