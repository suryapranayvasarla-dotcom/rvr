// CampusVerse character rig. Distances in metres, +Z forward. One skinned draw per person.
const createAvatar = (() => {
  const {sin, cos, PI, max, min, abs, exp} = Math, tau=2*PI;
  const material = new T.MeshStandardMaterial({vertexColors:true, roughness:.8});
  const palette=new Map();
  function rgb(c) {
    if(!palette.has(c)) palette.set(c,new T.Color(c));
    return palette.get(c);
  }
  const tint=(c,k)=>rgb(c).clone().multiplyScalar(k).getHex();
  const sphere=new T.SphereGeometry(1,10,7);
  const small=new T.SphereGeometry(1,7,5);
  const cube=new T.BoxGeometry();
  const shadowGeo=new T.RingGeometry(0,.35,22,4);
  const v=shadowGeo.attributes.position, sc=[];
  for(let i=0;i<v.count;i++){
    const r=Math.hypot(v.getX(i),v.getY(i))/.35;
    sc.push(.025,.022,.035,.43*(1-r*r)**2);
  }
  shadowGeo.setAttribute('color',new T.Float32BufferAttribute(sc,4));
  const contact=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});

  return function createAvatar({style=0,role='student',female=false,color=0x235395,signature=false}={}) {
    style=abs(style|0);
    const ncc=role==='ncc', guard=role==='guard'||ncc, prof=role==='faculty', student=!guard&&!prof;
    const jacket=!signature && student && style%3===0, long=prof || jacket || (!signature && student && style%3===2);
    const ink=0x161c28, boneWhite=0xf6f0dc, gold=0xe6ac51;
    const skin=[0xb97953,0x985938,0xd18c60,0xaf6843,0x895235][style%5], lip=tint(skin,.54);
    const hair=signature?0x1b1210:prof?0x35312d:[0x1d1514,0x30201c,0x18181e,0x241d19][style%4];
    const shirt=signature?0x255f69:ncc?0x8a8455:guard?0x80a7c7:rgb(color).getHex(), trim=tint(shirt,.56), bright=tint(shirt,1.35);
    const denim=signature?0x46474e:ncc?0x6b6840:guard?0x172b43:prof?0x443c36:[0x263346,0x385578,0x282932,0x584d42][style%4];
    const bag=signature?0xc88a1e:[0x243040,0x72393f,0x324d49,0x523c31][style%4], piping=tint(bag,1.56);
    const accent=[0xf7a94b,0xebe4c2,0x98dad0,0xff884e][style%4];
    const root=new T.Group(), bones=[], pos=[], norms=[], indices=[], ids=[], weights=[], colors=[];
    function joint(parent,x,y,z,name) {
      const b=new T.Bone(); b.name=name; b.position.set(x,y,z);parent.add(b);
      b.slot=bones.push(b)-1;
      b.base=b.position.clone();if(parent.base)b.base.add(parent.base);
      return b;
    }
    const tmp=new T.Vector3(), m=new T.Matrix4(), normal=new T.Matrix3(), rot=new T.Euler();
    function part(b,c,g,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
      const k=pos.length/3, a=g.attributes, col=rgb(c);
      m.makeRotationFromEuler(rot.set(rx,ry,rz)).scale(tmp.set(w,h,d));
      m.setPosition(x+b.base.x,y+b.base.y,z+b.base.z);
      normal.getNormalMatrix(m);
      for(let j=0;j<a.position.count;j++){
        tmp.fromBufferAttribute(a.position,j).applyMatrix4(m);pos.push(tmp.x,tmp.y,tmp.z);
        tmp.fromBufferAttribute(a.normal,j).applyMatrix3(normal).normalize();norms.push(tmp.x,tmp.y,tmp.z);
        let ao=.88+.12*tmp.y;
        if(c===skin)ao*=.94+.06*Math.max(0,tmp.z)
        if(c===denim||c===shirt||c===bag)ao*=.968+.043*sin((x+y)*39+a.position.getY(j)*102);
        colors.push(col.r*ao,col.g*ao,col.b*ao);
        ids.push(b.slot,0,0,0);weights.push(1,0,0,0);
      }
      for(const i of g.index.array)indices.push(k+i);
    }
    const egg=(b,c,...a)=>part(b,c,a[3]>.065?sphere:small,...a);
    const bar=(b,c,...a)=>part(b,c,cube,...a);
    // Cross sections: height, half-width, half-depth, depth offset, lateral offset.
    function profile(b,c,rows,n=12,power=1) {
      const xyz=[], ix=[], f=q=>Math.sign(q)*abs(q)**power;
      rows.forEach(([y,w,d,z=0,x=0],r)=>{
        for(let i=0;i<n;i++){
          xyz.push(x+w*f(sin(tau*i/n)),y,z+d*f(cos(tau*i/n)));
          if(r){const j=r*n+i,k=r*n+(i+1)%n;ix.push(j-n,k-n,j,k-n,k,j)}
        }
      });
      const a=(rows.length-1)*n;
      for(let i=1;i<n-1;i++)ix.push(0,i+1,i,a,a+i,a+i+1);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(ix);g.computeVertexNormals();
      part(b,c,g);
    }
    const pelvis=joint(root,0,.941,0,'Pelvis'), torso=joint(pelvis,0,.049,0,'Spine');
    const head=joint(torso,0,.526,.012,'Head');
    const waist=female?.136:.166, shoulder=female?.177:.204;
    profile(pelvis,denim,[[-.085,.129,.089],[-.045,.176,.108],[.012,.181,.122,-.012],[.074,waist+.008,.108]],16,.83);
    profile(torso,shirt,[
      [student?-.032:.033,waist+.028,.123],[.067,waist+.015,.117],[.081,waist+.02,.119],[.1,waist+.003,.11],
      [.196,waist+.008,.112],[.315,shoulder,.14,.006],[.396,shoulder+.008,.123],[.438,shoulder-.005,.109],
      [.461,.136,.092],[.485,.078,.073]
    ],16,.89);
    profile(torso,skin,[[.445,.081,.075],[.514,.061,.061],[.579,.065,.071,.01]]);
    if(jacket){
      bar(torso,ink,0,.21,.128,.012,.416,.012);
      egg(torso,trim,0,.44,-.086,.164,.083,.086);
      for(const s of [-1,1])bar(torso,boneWhite,s*.064,.392,.136,.006,.136,.008,.21,0,.18*s);
    }else{
      profile(torso,trim,[[.459,.094,.084],[.485,.081,.08]]);
      if(guard||prof){
        profile(pelvis,ink,[[.046,.18,.123],[.085,.176,.121]],12,.75);
        bar(pelvis,gold,0,.067,.124,.065,.039,.009);
        for(let i=0;i<5;i++)egg(torso,boneWhite,0,.138+i*.064,i===0?.113:.145,.005,.006,.005);
        for(const s of [-1,1]){
          bar(torso,bright,.047*s,.441,.099,.063,.071,.019,.48,0,.49*s);
          if(guard){
            bar(torso,ink,s*.156,.458,0,.092,.012,.085,0,0,-s*.2);
            bar(torso,trim,s*.104,.309,.134,.09,.092,.01);
            bar(torso,s<0?ink:gold,s*.104,.346,.143,.09,.02,.009);
          }
        }
      }
    }
    // A flexible lower jacket band and a hanging pass use damped secondary motion.
    const hem=joint(torso,0,.092,0,'Hem'), tag=joint(torso,0,.456,.153,'Pass')
    if(student){
      profile(hem,shirt,[[-.125,waist+.033,.132],[-.118,waist+.038,.131],[-.095,waist+.028,.127],[-.083,waist+.034,.126],[-.046,waist+.021,.125],[0,waist+.014,.118]],18,.86)
      profile(hem,trim,[[-.126,waist+.035,.134],[-.118,waist+.039,.134]],18,.86)
    }
    if(signature){
      const tee=0xede1c4
      profile(torso,tee,[[.05,.07,.014,.118],[.2,.066,.014,.112],[.32,.068,.014,.143],[.4,.062,.014,.126],[.462,.052,.014,.088]],12)
      for(const s of [-1,1]){
        bar(torso,bright,s*.073,.23,.135,.012,.34,.012,.04)
        bar(torso,shirt,s*.066,.43,.125,.05,.09,.012,-.35,0,s*.5)
        bar(torso,trim,s*.13,.29,.138,.08,.075,.008)
      }
      for(let i=0;i<6;i++)egg(torso,boneWhite,.085,.1+i*.055,.145,.005,.005,.004)
    }
    let pony;const eyeBones=[];
    profile(head,skin,[[.005,.034,.041,.067],[.023,.062,.07,.044],[.062,.081,.087,.019],[.104,.092,.102,.008],[.148,.091,.109],[.189,.085,.098],[.218,.069,.075],[.234,.025,.023]],20,.94);
    for(const s of [-1,1]){
      egg(head,skin,s*.091,.096,0,.017,.031,.019);
      egg(head,lip,s*.096,.097,.012,.008,.019,.008);
      const eye=joint(head,s*.039,.118,.098,'Eye'+s);eyeBones.push(eye)
      egg(eye,0xeed7bc,0,0,0,.021,.009,.009);
      egg(eye,0x291e18,-.001*s,0,.008,.0075,.008,.004);
      egg(eye,boneWhite,-.001*s+.002,.002,.012,.0015,.0015,.001);
      egg(head,hair,s*.04,.138,.101,.027,.005,.005,0,s*.31,-s*.095);
      if(prof||style%6===5){
        const rim=new T.TorusGeometry(.026,.0026,4,14);
        part(head,ink,rim,s*.039,.118,.116,1.18,.81,1);
        bar(head,ink,s*.083,.123,.062,.004,.005,.124,0,-s*.12);
        bar(head,ink,0,.121,.118,.019,.004,.005);
      }
      if(female)egg(head,gold,s*.093,.069,.009,.006,.009,.006);
    }
    egg(head,skin,0,.103,.108,.012,.032,.011,-.4);
    egg(head,skin,0,.081,.116,.016,.009,.012);
    egg(head,female?0x9e4545:lip,0,.054,.112,.026,.004,.005);
    if(guard||(!female&&(prof||style%5===3)))for(const s of [-1,1])egg(head,hair,s*.019,.065,.111,.023,.007,.006,0,0,-s*.23);
    // Layered hair, short sideburns, fringe, ponytail or faculty bun.
    egg(head,hair,0,.144,-.05,.101,.121,.094);
    egg(head,hair,0,.192,-.006,.102,.084,.122);
    for(const s of [-1,1])egg(head,hair,s*.087,.157,.025,.013,.054,.056);
    if(signature){
      for(let i=0;i<46;i++){const a=i*2.4,r=Math.sqrt(i/46),x=Math.cos(a)*r*.092,z=Math.sin(a)*r*.11-.008
        egg(head,i%3?hair:tint(hair,1.5),x,.247-r*r*.055+.007*sin(i*5),z,.027,.024,.027)}
      for(let i=0;i<9;i++){const a=(i-4)*.3;egg(head,hair,sin(a)*.082,.052-.028*cos(a),.03+cos(a)*.075,.022,.017,.014)}
      egg(head,boneWhite,0,.055,.1155,.02,.0045,.003)
    }
    if(guard){
      profile(head,0x1a2946,[[.156,.106,.13],[.177,.109,.131],[.221,.133,.148,.019],[.244,.11,.126,.015],[.255,.033,.029]],16);
      egg(head,ink,0,.154,.117,.111,.013,.089,.083);
      bar(head,gold,0,.2,.16,.031,.034,.006,0,0,.785);
    }else{
      for(let i=-3;i<=3;i++)egg(head,i%2?hair:tint(hair,1.26),i*.02,.217+.012*sin(i*1.25+style),.061,.037,.053,.065,.38,0,(style%2?.62:-.61));
      if(female){
        egg(head,hair,0,.162,-.134,.063,.065,.059);
        if(!prof && style%3!==2){
          pony=joint(head,0,.17,-.145,'Ponytail');
          profile(pony,hair,[[-.258,.019,.016,-.046],[-.197,.038,.03,-.038],[-.092,.047,.044,-.026],[.001,.032,.034]]);
        }
      }
    }
    const limbs=[];
    let card;
    for(const s of [-1,1]){
      const leg=joint(pelvis,s*.093,0,0,'Thigh'+s), knee=joint(leg,0,-.433,0,'Knee'+s), foot=joint(knee,0,-.427,0,'Shoe'+s);
      profile(leg,denim,[[-.46,.06,.066],[-.419,.066,.074],[-.391,.069,.069],[-.365,.068,.077],[-.21,.082,.093],[-.074,.095,.102],[-.012,.089,.102],[.038,.077,.08]]);
      profile(knee,denim,[[-.418,.057,.061],[-.396,.061,.06],[-.381,.054,.055],[-.354,.061,.061],[-.298,.058,.06],[-.14,.074,.082,-.007],[-.054,.064,.073],[.014,.063,.074]]);
      profile(foot,student?boneWhite:ink,[[-.08,.063,.143,.064],[-.052,.065,.145,.064]],12,.66);
      profile(foot,signature?0xe4e0d6:student?bag:0x241f20,[[-.053,.066,.142,.063],[-.013,.064,.136,.062],[.016,.057,.084,.024],[.054,.059,.067,-.004]],12,.65);
      if(student){
        bar(foot,accent,0,-.014,-.079,.057,.022,.008);
        for(let i=0;i<3;i++)bar(foot,boneWhite,0,.028-i*.009,.077+i*.018,.067,.006,.008);
      }
      const arm=joint(torso,s*shoulder,.392,0,'UpperArm'+s), elbow=joint(arm,0,-.302,0,'Elbow'+s);
      profile(arm,shirt,[[long?-.317:-.19,.064,.068],[-.15,.072,.077],[-.044,.076,.085],[.002,.066,.073],[.04,.042,.054],[.053,.019,.028]]);
      if(!long)profile(arm,skin,[[-.323,.048,.045],[-.22,.051,.056],[-.155,.054,.061]]);
      profile(elbow,long?shirt:skin,[[-.252,long?.05:.034,.039],[-.144,long?.054:.041,.051],[-.065,.058,.059],[.016,.05,.05]]);
      profile(elbow,long?trim:s===1?ink:skin,[[-.255,.041,.045],[-.224,.045,.045]]);
      if(signature)profile(arm,trim,[[-.215,.061,.064],[-.17,.076,.08]]);
      egg(elbow,skin,0,-.298,.006,.032,.076,.045);
      egg(elbow,skin,-s*.02,-.29,.041,.017,.035,.019,-.37);
      if(s===1)bar(elbow,ink,.042,-.238,0,.015,.04,.038);
      if(s===-1){
        card=joint(elbow,0,-.342,.038,'ID');
        bar(card,boneWhite,0,0,0,.118,.007,.085);
        bar(card,0x175e8e,0,-.005,.029,.118,.004,.022);
        bar(card,0xa9bbc0,-.031,-.005,-.011,.036,.004,.041);
        for(let i=0;i<3;i++)bar(card,ink,.021,-.005,-.024+i*.012,.046,.004,.003);
      }
      if(student){
        bar(torso,bag,s*.132,.308,.112,.049,.294,.034,.18,0,-s*.12);
        egg(torso,bag,s*.147,.44,0,.034,.04,.14);
        bar(torso,bag,s*.161,.156,.014,.026,.045,.23,0,-s*.21);
        bar(torso,accent,s*.134,.327,.137,.037,.012,.008);
      }
      if(!guard)bar(tag,0x183f6d,s*.041,-.115,-.002,.016,.288,.007,0,0,-s*.27);
      limbs.push({s,leg,knee,foot,arm,elbow});
    }
    if(!guard){
      bar(tag,boneWhite,0,-.278,-.001,.073,.099,.008);
      bar(tag,0x20609d,0,-.242,.005,.073,.022,.004);
      bar(tag,0x998e84,0,-.276,.005,.03,.033,.004);
    }
    if(student){
      profile(torso,bag,[[.005,.128,.072,-.172],[.033,.161,.094,-.177],[.322,.16,.096,-.18],[.389,.138,.078,-.186],[.424,.093,.052,-.188]],16,.58);
      profile(torso,piping,[[.032,.128,.027,-.27],[.054,.142,.041,-.272],[.19,.135,.036,-.268],[.21,.115,.023,-.271]],12,.5);
      for(let s of [-1,1]){
        for(let j=0;j<11;j++)bar(torso,piping,s*.143,.051+j*.012,-.28,.004,.006,.004)
        for(let j=0;j<4;j++)bar(torso,tint(bag,.8),s*.108,.221+j*.025,-.263,.043,.005,.014)
      }
      bar(torso,ink,0,.17,-.31,.226,.012,.009);
      bar(torso,accent,.081,.152,-.317,.009,.035,.009);
      bar(torso,accent,0,.306,-.281,.049,.049,.009,0,0,.785);
      for(const s of [-1,1])bar(torso,ink,s*.009,.306,-.287,.006,.028,.004,0,0,.24);
      for(const s of [-1,1]){
        bar(torso,ink,s*.104,.113,-.313,.018,.134,.008);
        bar(torso,boneWhite,s*.104,.087,-.32,.018,.014,.006);
      }
    }
    const geo=new T.BufferGeometry();
    for(const [name,arr,k] of [['position',pos,3],['normal',norms,3],['color',colors,3],['skinWeight',weights,4]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,k));
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));geo.setIndex(indices);
    const body=new T.SkinnedMesh(geo,material);root.add(body);body.add(pelvis);
    body.bind(new T.Skeleton(bones));body.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.28);
    body.castShadow=body.receiveShadow=true;
    const shade=new T.Mesh(shadowGeo,contact);shade.rotation.x=-PI/2;shade.position.y=.054;root.add(shade);
    let passSwing=0,passVelocity=0,fold=0,foldVelocity=0,cycle=0, pace=0, wave=0, show=0, leap=0;
    function update(dt=0,speed=0,time=0,gesture=''){
      const delta=min(.1,dt), blend=1-exp(-delta*14);
      pace+=(abs(speed)-pace)*blend;wave+=((gesture==='wave'?1:0)-wave)*blend;
      show+=((gesture==='id'?1:0)-show)*blend;leap+=((gesture==='jump'?1:0)-leap)*blend;
      const run=min(1,max(0,(pace-2.1)*.32)), move=min(1,pace/1.26)*(1-leap);
      cycle+=delta*tau*min(1.68,pace/(1.74+run*1.87));
      const stride=cos(cycle)*move, sway=sin(cycle)*move, breath=sin(time*2.7+style);
      pelvis.position.y=.936-(.048*run+.042)*stride*stride+.008*run*move+.003*breath;
      pelvis.position.x=.027*sway;
      pelvis.rotation.set(0,-stride*.1,sway*.035);
      torso.rotation.set(.025+.196*run+.01*breath,stride*.13-.14*show,-sway*.071);
      head.rotation.set(-run*.135+wave*.116+.03*sin(time*1.85),-.12*stride+.117*sin(time*.95+style)*(1-move),.018*breath);
      const gust=climate.wind.value*sin(time*2.28+style*.73)
      const target=.014*gust-.15*sway-.075*stride*run
      passVelocity+=(72*(target-passSwing)-9*passVelocity)*delta
      passSwing+=passVelocity*delta;tag.rotation.z=passSwing;tag.rotation.x=-.025-.13*abs(stride)-.06*leap
      foldVelocity+=(86*((.06*gust+.096*sway)-fold)-12*foldVelocity)*delta
      fold+=foldVelocity*delta;hem.rotation.set(-.025*abs(stride),fold*.4,fold)
      const blink=(time+style*.79)%(3.24+style%3*.64)
      for(let eye of eyeBones)eye.scale.y=blink<.13?max(.044,abs(blink-.065)*15.39):1
      if(pony)pony.rotation.z=-.41*fold
      if(pony)pony.rotation.x=.175+move*(.15+.12*cos(2*cycle));
      for(const {s,leg,knee,foot,arm,elbow} of limbs){
        const bend=move*max(0,s*sin(cycle));
        knee.rotation.x=.105+.065*move+bend*(.68+run*.74)+leap*(s>0?1.14:.68);
        leg.rotation.x=-(.46+.32*run)*s*stride-knee.rotation.x*.5-.13*bend+leap*(s>0?.51:-.43);
        leg.rotation.z=s*.029;
        foot.rotation.x=-(leg.rotation.x+knee.rotation.x)*(.93-.55*bend)+.32*bend+.29*leap;
        const lift=s<0?show+wave:0;
        arm.rotation.set((.095+s*stride*(.42+.26*run)+run*.27)*(1-lift)-lift*.87-.38*leap,0,s*(.129+.03*breath+.169*run+wave*(s<0?.94:0)+leap*.52));
        elbow.rotation.set(-(.206+.94*run+.21*move)*(1-lift)-show*(s<0?.79:0)-wave*(s<0?1.67:0),0,s<0?wave*.42*sin(time*9):0);
      }
      if(gesture==='sit'){
        pelvis.position.y=.53
        for(let {leg,knee,foot} of limbs){leg.rotation.x=-1.43;knee.rotation.x=1.44;foot.rotation.x=0}
      }
      if(gesture==='hold'||gesture==='eat'){
       let l=limbs[0];l.arm.rotation.x=-.44;l.elbow.rotation.x=gesture==='eat'?-1.83-.12*sin(time*6):-.92
      }
      const r=limbs[0];
      if(gesture==='salute'){r.arm.rotation.set(-.25,0,-1.45);r.elbow.rotation.set(-.15,0,3.66)}
      if(gesture==='call'){r.arm.rotation.set(-1,0,-.35);r.elbow.rotation.set(-2.3,0,.5)}
      card.scale.setScalar(show<.35?.0001:1);
    }
    update();
    return {root,update,dispose(){body.skeleton.dispose();geo.dispose();root.removeFromParent()}};
  };
})();
