/* Portal interiors. Local coordinates in metres, door faces north (-Z).
   Fitted details are interpretations of the campus references. */
function buildRooms(){
 const rooms={},ivory=0xfff3d9,ink=0x203142,metal=0x677688,wood=0xb57740,oak=0x794329,red=0xa63840,fern=0x22624a,teal=0x188981;
 const sides=[-1,1],books=[0x3e6689,0xc17b4b,0x297363,0x973b42,0x29354f,0xe9c575,0xabb597];
 const layout={hostel1:'Residence • Level 1',hostel2:'Residence • Level 2',hostel3:'Residence • Level 3',fabrication:'Fabrication Workshop',main:'Reception',library:'Central Library',digital:'Digital Block   /   Computing Lab',cyber:'Cyber Block   /   Project Studio',workshop:'Mechanical Workshop',itbi:'RJ E-NEST   /   Innovation Hub',sport:'Sportsplex',canteen:'Canteen   /   Student Activity Centre',faculty:'Faculty cabins',hostel:"Boys’ Hostel",silver:'Silver Jubilee   /   Civil Engineering',hitech:'Hi-Tech Block   /   Lecture Hall',admin:'Admissions',annex:'OAT / Seminar classroom',store:'Campus Store',electronics:'Communication Engineering Laboratory',machines:'Machine testing lab',seminar:'Seminar hall',reading:'Department Library',staff:'Faculty cabins',practice:'Computer Centre',classroom:'Classroom',games:'Chess and Carroms',studio:'Project Lab'};
 const outside=texture(256,256,c=>{
 let grad=c.createLinearGradient(0,0,0,256);if(!grad)return;grad.addColorStop(0,'#83cef2');grad.addColorStop(.64,'#fffdda');grad.addColorStop(1,'#9bba73');c.fillStyle=grad;c.fillRect(0,0,256,256);
 for(let i=0;i<240;i++){c.fillStyle=['#7b9747aa','#c3d47288','#5f7c4188','#425d3088'][i%4];c.beginPath();c.arc((i*97)%257,245-i%128+Math.sin(i*1.1)*34,2+i%23,0,PI*2);c.fill()}
 });
 const windowMat=new T.MeshBasicMaterial({map:outside,side:T.DoubleSide});
 const flooring=texture(512,512,c=>{
 c.fillStyle='#eeeae5';c.fillRect(0,0,512,512);
 for(let i=0;i<6000;i++){c.fillStyle='rgba(70,53,41,.07)';c.fillRect(i*17%512,Math.sin(i*72)*256+256,1+i%3,1)}
 c.lineWidth=2;c.strokeStyle='#c1bdb7';for(let j=0;j<512;j+=128)for(let k=0;k<512;k+=128)c.strokeRect(j,k,128,128)
 });flooring.wrapS=flooring.wrapT=T.RepeatWrapping;flooring.repeat.set(6,6);
 const lightMat=new T.MeshBasicMaterial({color:0xfffef5});
 const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,14),orb=new T.SphereGeometry(.5,8,6),sheet=new T.PlaneGeometry();
 const baseMat=new T.MeshLambertMaterial();
 for(const [type,title] of Object.entries(layout)){
 const id=({hostel1:'hostel',hostel2:'hostel',hostel3:'hostel',fabrication:'workshop',practice:'digital',staff:'faculty',classroom:'hitech',studio:'itbi',reading:'library',annex:'hitech',machines:'workshop'})[type]||type;
 const offset=300+60*Object.keys(rooms).length,root=new T.Group();root.position.x=offset;scene.add(root);
 root.visible=false;const r=rooms[type]={title,spots:[],root,x:offset,z:5.8,actionX:offset,actionZ:-4.7};
 const batches=new Map(),tmp=new T.Object3D();
 function item(g,c,x,y,z,w,h,d,ry=0,rz=0,rx=0,m=baseMat){
   tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix();
   const key=m===baseMat?g:m;
   if(!batches.has(key))batches.set(key,{g,m,list:[]});
   batches.get(key).list.push([tmp.matrix.clone(),new T.Color(c)]);
 }
 const b=(...a)=>item(cube,...a),cylin=(...a)=>item(round,...a),blob=(...a)=>item(orb,...a);
 const block=(x,z,w,d)=>obstacle(x+offset,z,w,d);
 function plaque(text,x,y,z,w,h,bg='#154d51',angle=0){
  const before=scene.children.length;
  sign(text,x+offset,y,z,w,h,bg,'#fff9e9',angle);
  const signMesh=scene.children[before];
  if(signMesh){signMesh.position.x-=offset;root.add(signMesh)}
 }
 function plant(x,z){
  cylin(0x9a5035,x,.32,z,.63,.64,.63);cylin(0xd17a4c,x,.62,z,.71,.12,.71);cylin(0x433425,x,.69,z,.6,.03,.6);
  for(let i=0;i<9;i++){let a=i*2.4;blob(i%2?0x39874b:0x789c39,x+.24*Math.cos(a),.97+(i%3)*.10,z-.24*Math.sin(a),.21,.85,.14,a,-.7)}
  block(x,z,.58,.58)
 }
 function table(x,z,w,d,top=wood,y=.82){
  b(top,x,y-.055,z,w,.11,d);b(ink,x,y-.14,z,w-.1,.08,d-.08);
  for(let a of sides)for(let s of sides)b(metal,x+a*(w/2-.13),y/2,z+s*(d/2-.12),.075,y-.1,.075);
  block(x,z,w,d)
 }
 function chair(x,z,tone=red,dir=1){
  b(tone,x,.46,z,.53,.105,.51);b(tone,x,.82,z+dir*.235,.5,.38,.085);
  for(let s of sides){b(ink,x+s*.205,.4,z+dir*.201,.045,.8,.05);b(metal,x+s*.205,.24,z-dir*.205,.045,.48,.05)}
  block(x,z,.48,.45)
 }
 function spot(x,z,label,code){r.spots.push({x:x+offset,z,name:label,code,kind:'hotspot'})}
 function pc(x,z,col=0x315e77){
  spot(x,z+1.71,'Use computer','pc')
  b(ink,x,1.22,z,.79,.47,.093);b(col,x,1.22,z+.05,.745,.422,.012);b(ink,x,.93,z,.065,.22,.07);
  b(ink,x,.84,z,.3,.04,.2);b(ink,x,.84,z+.32,.53,.035,.16);blob(ink,x+.38,.85,z+.29,.09,.062,.14);
  for(let i=0;i<5;i++)b(i%2?0x52bbbf:0xbedae0,x-.17+i*.026,1.35-i*.054,z+.058,.28-.04*(i%3),.015,.008)
 }
 function shelf(x,z,y=0){
  b(fern,x,1.16+y,z-.22,2.4,2.32,.08);
  for(let s of sides)b(fern,x+s*1.18,1.16+y,z,.09,2.32,.52);
  for(let j=0;j<=5;j++){
   let l=y+.12+j*.424;b(fern,x,l,z,2.4,.065,.53);
   if(j===5)continue;
   for(let i=0;i<16;i++){
    let h=.24+.036*((i*3+j)%4),xx=x-1.05+i*.139;
    b(books[(i*5+3*j)%7],xx,l+.032+h/2,z,.13,h,.34);
    b(ivory,xx,l+.096,z+.174,.103,.025,.009)
   }
  }
  if(!y){block(x,z,2.4,.52);if(id==="library")spot(x,z+.94,"Browse books","library")}
 }
 function board(x,z,w=4){
  b(metal,x,1.93,z,w+.14,1.96,.14);b(0xfaf9f4,x,1.93,z+.09,w,1.85,.055);
  b(metal,x,1,z+.13,w,.06,.17);
  for(let i=0;i<12;i++)b([0xefa63c,0x87cdc7,0xf5cc6a,0xd18c7f][i%4],x+((i%6)-2.5)*w/7,2.36-Math.floor(i/6)*.69+.07*Math.sin(i),z+.124,.35,.33,.014,0,.12*Math.sin(i))
 }
 const hasTower=!['workshop','store','annex'].includes(type),hall=id==='sport',lib=id==='library',lobby=id==='main',H=hall?9:lib?7.4:lobby?6:5.2;
 r.height=H+.32;const floor=new T.Mesh(sheet,new T.MeshLambertMaterial({map:flooring,color:lobby?0x767f86:hall?0x9d6138:id==='workshop'?0x928981:0xe9e5d7}));
 floor.rotation.x=-PI/2;floor.scale.set(24,22,1);floor.position.y=.008;root.add(floor);
 b(ivory,0,H+.13,0,24,.25,22);
 for(let s of sides){
  b(ivory,0,H/2,11*s,24,H,.24);block(0,11*s,24,.24);
  if(s===1&&hasTower){for(let q of sides){b(ivory,12,H/2,q*7,.24,H,8);block(12,q*7,.24,8)}
    plaque('STAIRS',11.83,3.47,0,4.9,.57,'#155e55',-PI/2)
    b(ivory,12,(H+3.15)/2,0,.24,H-3.15,6)
   }else{b(ivory,s*12,H/2,0,.24,H,22);block(12*s,0,.24,22)}
  for(let [y,h,co] of [[.62,1.24,lobby?0xdc8b75:lib?0xcad3bf:hall?0x417469:0xd9b7a4],[.085,.17,0x514b47]]){
   b(co,0,y,s*(h<1?10.83:10.86),24,h,.05);
   if(s===1&&hasTower){for(let q of sides)b(co,11.83,y,q*7,.05,h,8)}else b(co,s*11.83,y,0,.05,h,22)
  }
  for(let z=-8;z<=8;z+=4){if(s===1&&Math.abs(z)<=4)continue;
   b(0x556266,s*11.78,2.52,z,.16,2.68,3.22);
   item(sheet,0xffffff,s*11.68,2.52,z,3.04,2.5,1,PI/2,0,0,windowMat);
   for(let q=-1;q<=1;q++)b(ink,s*11.64,2.52,z+q*.76,.046,2.5,.04);
   for(let y of [2.05,3.24])b(ink,s*11.64,y,z,.05,.05,3.05);
   b(ivory,s*11.69,1.19,z,.5,.105,3.45);
   if(lib)for(let t of sides)for(let k=0;k<4;k++)cylin(k%2?0xbd6b7b:0xe3a0ac,s*11.44,2.47,z+t*(1.16+k*.14),.205,2.97,.2)
  }
  for(let t of [-1,1])plant(s*10.45,t*9.67)
 }
 for(let z=-9;z<=9;z+=4.5){
  b(hall?ink:ivory,0,H-.16,z,24,.36,.25);
  for(let x of [-8,-4,0,4,8]){
   b(metal,x,H-.39,z,2.4,.1,.36);item(cube,0xffffff,x,H-.45,z,2.3,.048,.3,0,0,0,lightMat)
  }
 }
 for(let x of [-8,-4,0,4,8])b(hall?ink:ivory,x,H-.1,0,.23,.22,22);
 for(let s of sides){
  b(oak,s*.95,1.6,10.72,1.88,3.2,.18);b(wood,s*.95,1.63,10.61,1.58,2.82,.05);
  b(gold,s*.19,1.12,10.53,.08,.51,.1);
 }
 plaque('EXIT   /   CAMPUS',0,3.62,10.61,3.6,.59,'#12674c',PI);
 b(0x384b51,0,.028,8.15,3.85,.03,2.9);
 plaque(title,0,3.85,-10.65,7.7,.84,lib?'#a23c21':'#143653');
 if(!['workshop','store','annex'].includes(type)){
 for(let side of [-1,1]){
  let x=side*3.66
  b(ink,x,1.56,10.72,2.66,3.12,.25)
  for(let k of [-1,1])b(0x858f95,x+k*.574,1.48,10.55,1.12,2.88,.12)
  b(ink,x,2.67,10.471,.62,.33,.04)
  plaque('LIFT '+(side<0?'A':'B'),x,3.33,10.42,2.46,.48,'#154456',PI)
  for(let k=0;k<2;k++)blob(k?gold:teal,x+1.24,1.3+.17*k,10.53,.11,.11,.08)
  spot(x,9.12,'Lift '+(side<0?'A':'B')+' · floors','lift')
 }
 r.hasSteps=true
 }
if(type==='hitech'){
 plaque('COURTYARD   ↑',0,3.04,-10.06,4.4,.51);spot(0,-9.1,'Exit to garden','rear')
}
if(lobby){
 // Ground reception is now built directly in the outdoor scene.
 }else if(lib){
  b(ivory,0,3.32,-8,24,.4,5.6);
  for(let x=-10;x<=10;x+=2.5){shelf(x,-7.52,3.53);b(fern,x,4.05,-5.24,.058,1.15,.058)}
  for(let h of [3.78,4.13,4.53])b(fern,0,h,-5.24,24,.06,.06);
  plaque('CIRCULATION  /  BOOK ISSUE',0,3.32,-5.17,5,.37);
  b(oak,0,.63,-6.8,6.8,1.26,1);b(wood,0,1.29,-6.8,7,.1,1.18);block(0,-6.8,7,1.18);
  for(let s of sides){
   for(let x of [3.9,6.32,8.74])for(let z of [-4.25,-1.7])shelf(x*s,z);
   for(let z of [1.2,4.2]){
    table(4.44*s,z,4,1.1);
    for(let i=-1;i<=1;i++)for(let d of sides)chair(4.44*s+i*1.28,z+d*.96,red,d)
   }
   table(8.95*s,5.66,3.74,1);
   for(let i=-1;i<=1;i++){pc(8.95*s+i*1.17,5.59);chair(8.95*s+i*1.17,6.62,ink)}
  }
  plaque('DIGITAL LIBRARY',8.95,2.4,5.22,3.64,.52);
 }else if(hall){
  r.actionZ=2.2;
  for(let x of [-4.9,4.9]){
   b(0x30856a,x,.021,0,7.8,.022,15.4);
   for(let a of sides){
    for(let t of [3.05,2.59])b(ivory,x+t*a,.041,0,.052,.025,13.4);
    for(let t of [1.98,5.94,6.7])b(ivory,x,.041,t*a,6.12,.025,.052);
    b(ivory,x,.041,a*4.34,.052,.025,4.72);cylin(ink,x+a*3.1,.81,0,.092,1.62,.092)
   }
   for(let j=0;j<=16;j++)b(j===16?ivory:ink,x,.73+.05*j,0,6.2,j===16?.046:.009,.01);
   for(let i=-61;i<=61;i++)b(ink,x+i*.05,1.13,0,.008,.8,.01);block(x,0,6.2,.12)
  }
  for(let s of sides){table(5*s,9,4,.48,wood,.5);table(5*s,-9,4,.48,wood,.5)}
 }else if(type==='store'){
 for(let s of [-1,1])for(let x of [4.8,7.2,9.6])for(let z of [-7.6,-3.9,.1,4.1])shelf(s*x,z)
 b(oak,0,.53,-5.7,6,1.06,1.3);b(wood,0,1.08,-5.7,6.2,.13,1.4);block(0,-5.7,6,1.4)
 for(let j=-9;j<10;j++){cylin(books[(j+10)%7],j*.29,1.36,-5.4,.17,.41,.17);cylin(red,j*.29,1.59,-5.4,.102,.07,.102)}
 plaque('Puffs   •   Drinks   •   Stationery',0,2.74,-6,5.8,.57)
 r.actionZ=-4.3
 }else if(id==='workshop'){
 spot(3,-.03,'Pick up spanner','tool')
 b(metal,3.97,1.37,-.62,.55,.11,.1)
 for(let s of sides)cylin(metal,3.97+s*.28,1.37,-.62,.18,.09,.18)
 
  for(let s of sides)for(let x of [4,8])for(let z of [-6,-1,4]){
   const X=x*s;
   b(0x4c6455,X,.56,z,2.47,1.12,1.13);block(X,z,2.7,1.23);
   b(0x62846b,X-.91,1.39,z,.72,.68,1.08);
   b(metal,X,1.19,z,2.6,.13,.8);
   cylin(ink,X-.48,1.46,z,.43,.22,.43,0,PI/2);cylin(metal,X+.26,1.46,z,.17,1.4,.17,0,PI/2);
   b(0x62846b,X+.89,1.36,z,.42,.51,.89);
   cylin(ink,X,.88,z+.6,.41,.12,.41,0,0,PI/2);
   for(let t of sides)b(gold,X,.032,z+t*1.05,3.17,.03,.066)
  }
 }else if(id==='hostel'){
  for(let s of sides)for(let z of [-6,0,6]){
   const x=s*6;block(x,z,4,2.15);
   for(let h of [.46,2]){
    b(ink,x,h,z,4,.13,2.15);b(0x588bab,x,h+.16,z,3.95,.23,2.1);blob(ivory,x+1.35*s,h+.3,z,.7,.21,1.64);
    b(0x284568,x-1.1*s,h+.3,z,1.63,.15,2.09)
   }
   for(let a of sides)for(let t of sides)b(ink,x+a*1.96,1.24,z+t*1.03,.075,2.48,.075);
   b(red,x+s*3.18,1.19,z,1.22,2.38,1.7);block(x+s*3.18,z,1.22,1.7);
   for(let j=-1;j<2;j++)b(gold,x+s*2.56,1.19,z+.5*j,.07,.29,.05)
  }
  table(0,-6.8,4,1);pc(0,-6.8)
 }else{
  const lab=id==='digital',cafe=id==='canteen',office=id==='faculty'||id==='admin',studio=id==='itbi'||id==='cyber',civil=id==='silver';
  if(studio||civil||office)board(0,-10.58,6);
  if(id==='hitech'||type==='seminar'){b(fern,0,1.93,-10.58,8,2.65,.16);b(wood,0,.61,-10.41,8,.07,.27)}
  if(cafe||office){
   b(cafe?metal:oak,0,.62,-7,14,1.24,1.18);b(ivory,0,1.28,-7,14.2,.1,1.28);block(0,-7,14.2,1.28);
   for(let j=-2;j<=2;j++){
    if(cafe){cylin(metal,j*2.4,1.5,-7,.74,.38,.74);cylin(ink,j*2.4,1.71,-7,.79,.045,.79);blob(metal,j*2.4,1.75,-7,.16,.13,.16)}
    else{b(wood,j*2.48,1.41,-6.9,.8,.18,.59);b(ivory,j*2.48,1.54,-6.9,.76,.08,.53)}
   }
   if(cafe)plaque('Breakfast    /    Meals    /    Snacks    /    Tea',0,2.57,-10.6,8,.91,'#862a1e')
  }else if(id!=='hitech'){table(0,-7,4.6,1.25,wood);pc(-1.3,-7)}
  if(type==='hitech')r.actionX+=3;
  if(type==='seminar'){for(let j=0;j<5;j++)for(let a of sides)for(let k=0;k<6;k++)chair(a*(2.5+k*1.2),4.8-j*1.69,0x174a95)}
  else
  for(let s of sides){
   for(let z of office?[-2.8,3.8]:[-3,.5,4]){
    let x=s*5.7;
    table(x,z,6,studio||civil?1.7:1.04,cafe?metal:office?oak:wood);
    if(office){
     b(0x507280,x,1.28,z-1.44,7.6,2.56,.16);block(x,z-1.44,7.6,.16);
     plaque(id==='faculty'?'FACULTY   /   '+(s<0?'A':'B')+(z<0?'1':'2'):'ACADEMIC OFFICE',x,2.12,z-1.32,3.63,.48);
     pc(x,z);shelf(x+2*s,z-1.04);
    }
    for(let i=-2;i<=2;i++){
     if(!office||i%2===0)chair(x+1.16*i,z+(studio||civil?1.29:.98),cafe?teal:studio?red:ink);
     if(lab)pc(x+1.16*i,z);
     if(type==='games'&&i===0){for(let m=0;m<8;m++)for(let n=0;n<8;n++)b((m+n)%2?ink:ivory,x-.35+m*.1,.841,z-.35+n*.1,.1,.04,.1);spot(x,z+1.65,'Play games','sport')}
     if(type==='electronics'){let u=x+1.16*i;b(0x958e81,u,1.05,z,.91,.44,.54);b(ink,u-.16,1.05,z+.28,.44,.32,.02);for(let k=0;k<3;k++)blob(gold,u+.14+.093*k,1,z+.29,.06,.06,.056);spot(u,z+1.8,'Test signal','scope')}
     if(office)spot(x,z+1.64,id==='faculty'?'Knock · '+(s<0?'Dr Rao':'Dr Devi'):'Admissions','faculty')
     if(cafe||id==='hitech')spot(x+1.16*i,z+1.65,cafe?'Take a seat':'Sit at desk','sit')
 
     if(cafe){chair(x+1.16*i,z-.98,teal,-1);cylin(ivory,x+1.16*i,.85,z,.33,.04,.33)}
    }
    if(studio||civil){
     pc(x-2,z);pc(x+2,z);
     if(civil){
      for(let i=-4;i<=4;i++)b(0x9c9886,x+i*.31,1.07,z,.14,.53,.71);
      b(metal,x,1.37,z,3,.12,.83);
     }else{
      b(ink,x,1,z,1.35,.2,.77);
      for(let a of sides)for(let t of sides)cylin(gold,x+a*.48,1,z+t*.42,.33,.12,.33,0,0,PI/2);
      b(fern,x,1.16,z,.71,.12,.56);b(metal,x,1.33,z,.42,.24,.31)
     }
    }
   }
  }
 }
 if(['store','canteen','faculty','admin','library'].includes(id)){
 let attendant=createAvatar({role:'faculty',style:2,color:0x276557})
 attendant.root.position.set(0,.05,id==='store'?-7.25:id==='library'?-7.9:-8.32);root.add(attendant.root);r.host=attendant
 }
 for(let {g,m,list} of batches.values()){
  const mesh=new T.InstancedMesh(g,m,list.length);
  list.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,col)});
  mesh.computeBoundingSphere?.();root.add(mesh)
 }
 }
 return rooms
}
