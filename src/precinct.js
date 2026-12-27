// V3 Blender meshes are transformed into the bounds of the student's saved plan.
const theatre=footprint('m78'),deca=footprint('m83'),mem=footprint('m86'),lettersPlot=footprint('m79')
const oat=(u,v)=>[theatre.X+v*theatre.W/18,theatre.Z-u*theatre.D/21]
const dec=(u,v)=>[deca.X+u*deca.W/30,deca.Z-v*deca.D/24]
function installPrecinct(){
 for(const [key,[v,p,faces]] of Object.entries(precinct)){
  let pos=[],colors=[],palette=p.map(c=>new T.Color('#'+c))
  for(let i=0;i<faces.length;i+=4){
   const c=palette[faces[i+3]]
   for(let j=0;j<3;j++){let t=faces[i+j]*3,x=v[t],z=v[t+2],y=v[t+1]
    if(key.startsWith('Decennial')){[x,z]=dec(x-46,z+20);x=deca.X*2-x}
    else if(key.startsWith('Garden')){let u=x-15;x=lettersPlot.X-(z+18.6);z=lettersPlot.Z+u*1.34}
    else if(key.startsWith('Avenue')){x+=mem.X-2;z+=mem.Z+15}
    else if(key!=='Rotating fan'){[x,z]=oat(x+16,z+27)}
    pos.push(x,y,z);colors.push(c.r,c.g,c.b)
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
  const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83}));o.castShadow=o.receiveShadow=true
  if(key==='Rotating fan'){for(let u of [-5,5])for(let v of [5,-1]){let [x,z]=oat(u,v),f=o.clone();f.position.set(x,6.05,z);f.scale.setScalar(1.46);rotors.push(f);scene.add(f)}}
  else scene.add(o)
 }
 const t=theatre
 lots.push([t.X,t.Z,t.W,t.D]);surface(t.X,t.Z,t.W,t.D,'#c29b7e',.044,'brick')
 for(let u of [-10,10])for(let v of [-8,-4,0,4,8]){let [x,z]=oat(u,v);obstacle(x,z,1,.88)}
 for(let j of [-2,0,2,4,6,8])box(0xaf5947,oat(0,j)[0],.062,t.Z,.43,.035,t.D*.92)
 obstacle(oat(0,-8.6)[0],t.Z,.75,t.D*.96)
 for(let u of [-8.4,8.4]){let [x,z]=oat(u,-4.9);obstacle(x,z,1.4,1.22)}
 for(let [v,y,l,w,h] of [[-8.07,4.8,'R.V.R. & J.C.   /   OPEN AIR THEATRE',17,.98],[-8.07,3.34,'R V R   &   J C',10,1.21],[9.51,7.4,'OPEN AIR THEATRE',11,.93]])
   sign(l,oat(0,v)[0],y,t.Z,w,h,'#173742','#ffdea3',PI/2)
 for(let u of [-5,5]){let [x,z]=oat(u,-4);let l=new T.PointLight(0xffdfb5,48,15);l.position.set(x,5,z);scene.add(l)}
 marker('oat','Open Air Theatre',oat(0,6)[0],t.Z,'field',PI/2)
 for(let [u,v,w,d] of [[0,8,30,8],[11,-4,8,16],[-11,-4,8,16]]){
  let [x,z]=dec(u,v);w*=deca.W/30;d*=deca.D/24
  obstacle(x,z,w,d);lots.push([x,z,w,d])
 }
 surface(deca.X,deca.Z-10,6,44,'#b9a391',.033,'brick')
 for(let s of [-1,1]){tree(deca.X+5*s,deca.Z-10);hedge(deca.X+s*4.6,deca.Z-26,17,true)}
 sign('DECENNIAL BLOCK',deca.X,3.82,dec(0,.2)[1],7.8,.96,'#834831','#fff',PI)
 sign('iTBI    /    Innovation Hub',deca.X,2.44,dec(0,3.64)[1],6,.71,'#18383e','#fff',PI)
 marker('itbi','Decennial · Innovation Hub',deca.X,deca.Z-1,'door',PI)
 obstacle(mem.X,mem.Z,2.35,2.35);sign('RVR & JC',mem.X,1.03,mem.Z+.82,1.08,.52,'#5d3e2c','#efd09e')
 obstacle(lettersPlot.X,lettersPlot.Z,1.45,22.7)
 marker('garden','RVRJC lawn',lettersPlot.X-2,lettersPlot.Z,'field',-PI/2)
 for(let j=0;j<21;j++)hedge(lettersPlot.X+1.2,lettersPlot.Z-10+j,2)
 for(let [x,z] of [[7,gateZ],[-7,gateZ],[3,5.65],[-17,13.1],[mem.X+2,mem.Z],[36,-22]]){
  box(iron,x,3.34,z,.17,.54,.31);box(white,x,3.12,z,.32,.27,.53,null,0,0,.29);ball(iron,x,3.05,z+.28,.23,.22,.13)
 }
}
function stageHeight(x,z){
 let u=-(z-theatre.Z)*21/theatre.D,v=(x-theatre.X)*18/theatre.W
 if(Math.abs(u)>9.52||v< -8.67||v> -2.2)return 0
 if(v<=-4.1)return .82
 return Math.abs(u)<5.5?.16*clamp(Math.ceil((-v-2.2)/.37),0,5):0
}
function actor(x,z,color,kind,style=0){
 let a=createAvatar({style,color,role:['keeper','worker'].includes(kind)?'faculty':'student',female:false});scene.add(a.root);a.root.position.set(x,.06,z)
 if(kind==='worker')ball(0xffb823,0,1.79,0,.4,.23,.4,a.root)
 performers.push({a,x,z,kind});return a
}
const pitchSite=footprint('m96')
function grounds(){
 let {X:x,Z:z,W:w,D:d}=pitchSite
 surface(x,z,w,d,'#508c4c',.026,'grass')
 for(let j=0;j<12;j++)surface(x-w/2+w/12*(j+.5),z,w/12,d,j%2?'#69a155':'#60964d',.027,'grass')
 surface(x,z,3.5,20,'#c9a874',.037)
 for(let j=0;j<144;j++){
  let a=j*PI/72,dx=(w*.454)*Math.cos(a),dz=(d*.447)*Math.sin(a)
  box(white,x+dx,.06,z+dz,Math.hypot(Math.sin(a)*w*.454,Math.cos(a)*d*.447)*PI/71,.042,.14,null,0,Math.atan2(-Math.cos(a)*d,-Math.sin(a)*w))
 }
 for(let s of [-1,1]){
  for(let k=-1;k<=1;k++)cyl(white,x+k*.155,.42,z+s*9,.058,.8,.058)
  box(white,x,.06,z+s*8,3.52,.015,.1)
  for(let [X,Z,W,D] of [[x,z+s*d/2,w,.32],[x+s*w/2,z-d*.27,.32,d*.46],[x+s*w/2,z+d*.27,.32,d*.46]]){
   box(cream,X,.6,Z,W,1.2,D);box(coral,X,1.25,Z,W+.09,.13,D+.09);obstacle(X,Z,W,D)
  }
 }
 sign('CRICKET GROUND',x+w/2,2.21,z,6,.9,'#184f44','#fff',PI/2)
 marker('cricket','Cricket ground',x+w/2-3,z,'field',PI/2)
 for(let [dx,dz] of [[0,8],[0,-8],[1,11],[-9,5],[-14,-3],[5,-12],[13,7],[8,14],[0,-15],[-18,2]]){
  let a=actor(x+dx,z+dz,dx===0?0xece4ca:0x275a9e,'player',Math.abs(dx)%5);a.root.rotation.y=Math.atan2(-dx,-dz)
  if(dz===8){let bat=group(a.root,-.36,.85,.17);box(0xe4bd7e,0,-.42,0,.15,.77,.07,bat);cyl(iron,0,0,0,.063,.27,.06,bat);a.bat=bat}
  fielders.push(a)
 }
 let n=footprint('m97')
 for(let i=-1;i<=1;i++){
  let zz=n.Z+i*4.7
  for(let j=-10;j<=10;j+=5)cyl(iron,n.X+j,2,zz,.08,4,.08)
  for(let h=.2;h<=4;h+=.22)box(0x305c4d,n.X,h,zz,20,.024,.014)
  for(let j=-10;j<10;j+=.31)box(0x305c4d,n.X+j,2,zz,.015,4,.014)
  obstacle(n.X,zz,20,.08)
 }
 marker('cricket','Practice nets',n.X-11.5,n.Z+2.2,'field',-PI/2)
 let count={}
 for(let o of byType('court')){
  let key=({Basketball:'basket',Volleyball:'volley',Badminton:'shuttle'})[o.name],large=o.W>50
  let x=o.X,z=o.Z,w=Math.min(o.W,28),d=Math.min(o.D,15)
  surface(x,z,o.W,o.D,key==='basket'?'#b96a48':'#468178',.026)
  let num=large?3:1
  for(let j=0;j<num;j++){
    let a=x+(j-(num-1)/2)*o.W/num
    for(let s of [-1,1]){
     box(white,a,.047,z+s*d*.45,w*.94,.018,.068);box(white,a+w*.47*s,.047,z,.067,.018,d*.91)
     if(key==='basket'){
      let u=a+s*w*.44;cyl(iron,u,1.66,z,.15,3.32,.15);box(white,u-s*.32,3.37,z,.11,1,1.85)
      let hoop=new T.Mesh(new T.TorusGeometry(.26,.028,6,20),new T.MeshLambertMaterial({color:coral}));hoop.rotation.x=PI/2;hoop.position.set(u-s*.71,3.01,z);scene.add(hoop)
      for(let k of [-1,1])box(white,u-s*w*.09,.048,z+d*k*.17,w*.18,.016,.08)
     }else cyl(iron,a,1.1,z+s*d*.45,.077,2.22,.077)
    }
    if(key!=='basket'){
     for(let h=0;h<11;h++)box(h?iron:white,a,(key==='volley'?2.2:1.6)-h*.065,z,.015,h?.012:.047,d*.9)
     obstacle(a,z,.055,d*.88)
    }
    box(white,a,.053,z,.072,.021,d*.91)
  }
  count[key]=(count[key]||0)+1;marker(key,o.name+' '+count[key],x-w*.31,z,'field')
 }
}
