// Sample the exact in-game skeleton and clips at 30 fps. No external character source.
const fs=require('fs'),T=require('./phase1/three.min.js')
const avatarFactory=new Function('T','climate',fs.readFileSync('avatar.js','utf8')+';return createAvatar')(T,{wind:{value:.4}})
for(const [id,style] of [['Arjun',0],['Kavya',1]]){
 let a=avatarFactory({style,female:style===1,color:style?0x1e7370:0x235395})
 let m=a.root.children.find(o=>o.isSkinnedMesh),g=m.geometry,b=m.skeleton.bones
 const record={bones:b.map(o=>[o.name,b.indexOf(o.parent),o.base.toArray()]),points:Array.from(g.attributes.position.array),colors:Array.from(g.attributes.color.array),boneIndex:Array.from(g.attributes.skinIndex.array).filter((v,i)=>i%4===0),faces:Array.from(g.index.array),clips:{}}
 for(let [name,v,dur,action] of [['Idle',0,90,''],['Walk',1.74,30,''],['Run',3.61*1.5,20,''],['Pass',0,75,'id']]){
  let frames=[]
  for(let i=-90;i<=dur;i++){
   a.update(1/30,v,(90+i)/30,action&&i>9&&i<56?action:'')
   if(i<0)continue
   frames.push(b.map(o=>{
    const d=o.position.clone().sub(o.base)
    if(o.parent.base)d.add(o.parent.base)
    return [...d.toArray(),...o.quaternion.toArray(),...o.scale.toArray()]
   }))
  }
  for(let j=1;j<5;j++)frames[dur-j]=frames[dur-j].map((p,i)=>p.map((v,l)=>v+(frames[0][i][l]-frames[dur][i][l])*(1-j/5)))
  frames[dur]=frames[0];record.clips[name]=frames
 }
 fs.writeFileSync('/tmp/'+id+'.json',JSON.stringify(record))
}
