const palette=[0x235395,0xd18d35,0x762c44,0x1e7370,0x3e4563,0xe3e1cf]
let data={name:'Upendra',style:0,female:false,c:0,visited:[],friends:[],notes:'',idea:'',quiz:0,team:'',blocked:[]}
try{Object.assign(data,JSON.parse(localStorage.campusV3||'{}'))}catch{}
if(['Arjun','Nitin Kumar'].includes(data.name))data.name='Upendra'
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function save(){try{localStorage.campusV3=JSON.stringify(data)}catch{}$('playerName').textContent=data.name;$('initial').textContent=data.name[0].toUpperCase();$('level').textContent='Lv '+(1+Math.floor(data.visited.length/4))+'  /  '+(data.visited.length*50+data.quiz*20)+' XP'}
save()
let X=0,Z=109,yaw=0,pitch=.008,dist=4.8,hero,guard,keys={},gate=0,passed=false,room=null,near=null,goal=null,at=0,gesture='',pose=0,anim=0,air=0,vY=0,vx=0,vz=0,running=false,stickX=0,stickY=0,low=mobile||(window.navigator?.deviceMemory??8)<=4||(window.navigator?.hardwareConcurrency??8)<=4
function avatar(){hero?.dispose();hero=createAvatar({style:data.style,color:palette[data.c],female:data.female,signature:!data.female});hero.root.rotation.y=PI-yaw;scene.add(hero.root);shadow(0,0,1.35,1,hero.root)}
avatar()
function addNPC(name,x,z,endX,endZ,role='student',i=0){
 let a=createAvatar({style:i,role,color:palette[i%6],female:i%2===1});scene.add(a.root);shadow(0,0,1.2,.9,a.root);a.root.position.set(x,0,z);let p={a,name,x,z,startX:x,startZ:z,endX,endZ,role,i,kind:'npc'};people.push(p);return p}
guard=addNPC('Watchman',-4,gateZ+3,-4,gateZ+3,'guard')
const D=p=>Math.hypot(X-p.x,Z-p.z),find=k=>targets.find(p=>p.key===k),home={name:'Outer arch',x:0,z:archZ,ref:1},checkpoint={name:'ID checkpoint',x:0,z:gateZ+3.5,ref:2}
const zoneMap=new Map()
for(let b of blocks){let groupId=b[0]>200?Math.round((b[0]-300)/60):'campus';if(!zoneMap.has(groupId))zoneMap.set(groupId,[]);zoneMap.get(groupId).push(b)}
const solids=x=>zoneMap.get(x>200?Math.round((x-300)/60):'campus')||[]
function valid(x,z){
 if(!room&&(x< -143||x>135||z>116||z< -129||gate<.96&&z<gateZ+1))return false
 if(!room&&gate>.96&&Math.abs(x)>6.46&&Math.abs(x)<7.4&&z>=gateZ-7&&z<=gateZ+.5)return false
 if(!room&&stageHeight(x,z)-stageHeight(X,Z)>.31)return false
 return !collisions(x,z)
}
function visit(n){if(!data.visited.includes(n)){data.visited.push(n);save();toast(n+'  ·  +50 XP')}}
let noticeTimer
function toast(s){$('note').textContent=s;$('note').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('note').hidden=true,2600)}
function hide(){ $('veil').hidden=true;keys={};resetStick() }
function panel(title,body,buttons=[],wide=false){
 keys={};resetStick();$('veil').hidden=false;$('panel').className=wide?'wide':''
 $('panel').innerHTML='<button id="close" aria-label="Close">×</button><small class="tag">CampusVerse &nbsp; / &nbsp; Local demo</small><h1>'+esc(title)+'</h1>'+body+'<div id="actions"></div>'
 $('close').onclick=hide;$('panel').scrollTop=0
 buttons.forEach(([s,f],i)=>{let b=document.createElement('button');b.textContent=s;b.onclick=f;if(!i)b.className='prime';$('actions').append(b)})
}
function profile(){
 panel('Your avatar','<label>Display name<input id="nickname" maxlength="20" value="'+esc(data.name)+'"></label><label>Character<select id="character">'+['Upendra','Kavya','Ajay','Meera','Kiran','Sneha'].map((n,i)=>'<option '+(data.style===i?'selected':'')+' value="'+i+'">'+n+'</option>').join('')+'</select></label><label>Outfit<select id="clothing">'+['Blue','Amber','Burgundy','Teal','Slate','Ivory'].map((n,i)=>'<option '+(data.c===i?'selected':'')+' value="'+i+'">'+n+'</option>').join('')+'</select></label><p>'+data.visited.length+' discoveries · Friends: '+esc(data.friends.join(', ')||'None yet')+'</p>',[['Apply',()=>{if(!nicknameOk($('nickname').value))return toast('Choose a nickname matching a part of your demo name');data.name=$('nickname').value.trim();data.style=+$('character').value;data.female=!!(data.style%2);data.c=+$('clothing').value;save();avatar();equip(hand);hide()}],['ID card',()=>idCard(false)],['Reset blocks',()=>{data.blocked=[];save();hide()}]])
}
function idCard(check=false){
 panel(check?'Security check':studentMode?'Student ID':'Guest pass',(check?'<p>“Good morning! Can I see your college ID card?”</p>':'')+'<div class="paper"><small>RVR & JC · CampusVerse</small><strong>'+esc(data.name)+'</strong>'+(studentMode?'Student · '+demoID:'Guest · CV-VISITOR')+'<hr><small>Virtual ID · For demonstration only</small></div>',check?[['Show ID',()=>{passed=true;gesture='id';pose=2.1;goal=mainSite;hide();toast('Welcome, '+data.name+'! The gate is opening.')}],['Change avatar',profile]]:[['Edit profile',profile],['Close',hide]])
}
function talk(p){
 panel(p.name,'<p>'+p.role+' · Simulated campus character</p><p>Send a request before starting a conversation.</p>',[['Request interaction',()=>{hide();toast('Request sent to '+p.name);setTimeout(()=>{if(!$('veil').hidden||D(p)>6)return;panel(p.name+' accepted','<p>Choose a conversation starter.</p><div id="reply" class="paper">Hi! How can I help?</div>',[['Where is the library?',()=>{$('reply').textContent='Walk to the separate library beside Decennial. I marked the library on your map.';goal=find('library')}],['Add friend',()=>{if(!data.friends.includes(p.name))data.friends.push(p.name);save();$('reply').textContent='Connected in this demo.'}],['Wave',()=>{gesture='wave';pose=2;hide()}]])},800)}],['Block',()=>{data.blocked.push(p.name);save();hide()}]])
}
function enter(p){goInside(p)}
function leave(){goOutside()}
let lastSun=-999,lastZ=-999
function warp(x,z){flight=-1;if(!room)feet=eyeBase=0;X=x;Z=z;vx=vz=vY=air=0;pitch=room?.12:.008;yaw=0;hero.root.rotation.y=PI;lastSun=-999;frameCount=0;hide();$('view').animate([{opacity:.3},{opacity:1}],330)}
function editor(n,k,placeholder){panel(n,'<p>Saved on this device only.</p><textarea id="draft" maxlength="3000" placeholder="'+placeholder+'">'+esc(data[k]||'')+'</textarea>',[['Save',()=>{data[k]=$('draft').value;save();hide();toast('Saved locally')}],['Download',()=>{let a=document.createElement('a');a.href='data:text/plain;charset=utf-8,'+encodeURIComponent($('draft').value);a.download='CampusVerse-'+k+'.txt';a.click()}]])}
function oldActivity(k){
 if(k==='notice')return panel('Campus notices','<p>Sample announcements</p><p>10:00 &nbsp; Library orientation<br>12:30 &nbsp; Campus coding sprint<br>16:00 &nbsp; Badminton practice</p>',[['Track library',()=>track(find('library'))],['Track Cyber Block',()=>track(find('cyber'))],['Track Sportsplex',()=>track(find('sport'))]])
 if(k==='library')return editor('Study Lab','notes','Write revision notes or questions for your study group…')
 if(k==='itbi')return editor('Innovation Hub','idea','Describe a problem, your prototype and its next milestone…')
 if(k==='cyber')return editor('Hackathon Hub','team','Name your team and list the skills you need…')
 if(k==='faculty')return panel('Faculty cabins','<p>Prof. Rao · Available in this simulation</p>',[['Knock',()=>panel('Come in!','<p>What would you like to discuss?</p>',[['Project guidance',()=>editor('Meeting notes','meeting','Plan a question for your professor')],['Academic doubt',()=>editor('Academic doubt','doubt','What are you working on?')]])]])
 if(['sport','court','cricket'].includes(k)){
 let questions=[['Which block hosts RJ E-Nest?','Decennial','Hi-Tech'],['Where is the Study Lab?','Central Library','Sportsplex'],['Where do you show your ID?','Inner checkpoint','Outer arch']],q=questions[data.quiz%3]
 return panel('Fun Hub','<p>Campus quiz · '+data.quiz+' correct</p><h3>'+q[0]+'</h3>',(data.quiz%2?[2,1]:[1,2]).map(i=>[q[i],()=>{if(i===1){data.quiz++;save();hide();toast('Correct! +20 XP')}else{hide();toast('Try again at the quiz station')}}]))}
 panel(room?.name||'Campus','<p>'+({main:'Reception · Follow the courtyard passage or use the map to find your next stop.',admin:'Student services · Review your virtual ID and profile.',digital:'Computing lab · Plan a software project.',silver:'Civil and mechanical engineering · Explore the models and benches.',workshop:'Fabrication and machine tools · Explore the workshop floor.',canteen:'Canteen and SAC · Take a break between campus visits.',hostel:'Boys hostel · Residence preview.',hitech:'Lecture theatre · Prepare for your next class.'}[k]||'Campus tour')+'</p>',[['Open notebook',()=>editor('Notebook','notes','Write a note')],['Campus map',showMap]])
}
function use(){if(!$('veil').hidden||!near)return;let p=near;if(p.onUse)return p.onUse();if(p.kind==='landmark')return toast(p.key==='stairs'?'Walk up the right flight, cross the landing and turn back.':'Walk through the three open doors to reach the workshop road.');if(p.kind==='hotspot')return hot(p);if(p===guard)return idCard(true);if(p.kind==='npc')return talk(p);if(p.kind==='leave')return leave();if(p.kind==='door')return enter(p);visit(p.name);activity(p.key)}
function track(p){if(room)leave();goal=p;hide();toast('Tracking '+p.name)}
function showMap(){
 let list=passed?[home,checkpoint,...targets.filter(p=>p.kind!=="item")]:[home,checkpoint,...targets.filter(p=>p.z>29)]
 panel('Campus map','<div class="grid"><canvas width="600" height="600" id="atlas"></canvas><div class="list" id="dest"></div></div><p>'+(passed?'Choose a number to track a destination or use Go. Enter a building with E. Lifts are beside the inside exit.':'Show your ID at the inner checkpoint to unlock academic areas.')+'</p>',[],true)
 drawMap($('atlas'),true,list)
 list.forEach((p,i)=>{let row=document.createElement('div');row.style.display='flex';let b=document.createElement('button');b.innerHTML=(i+1)+' · '+esc(p.name)+'<span>'+(room?'':Math.round(D(p))+' m')+'</span>';b.onclick=()=>track(p);row.append(b);
 if(passed){let go=document.createElement('button');go.style.width='auto';go.textContent='Go';go.onclick=()=>{if(room)leave();goal=p;let a=p.face||0;warp(p.x+Math.sin(a)*.65,p.z+Math.cos(a)*.65);yaw=-a;hero.root.rotation.y=PI-a};row.append(go)}$('dest').append(row)})
 $('atlas').onclick=e=>{let b=e.target.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*300-150,z=(e.clientY-b.top)/b.height*300-156;let p=list.slice().sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z))[0];if(p)track(p)}
}
function drawMap(el,big,list){
 let c=el.getContext('2d'),n=el.width,f=big?n/300:3.52,x=big?0:room?.x??X,z=big?-6:room?.z??Z
 c.fillStyle='#426959';c.fillRect(0,0,n,n);c.save();c.translate(n/2,n/2);c.scale(f,f);c.translate(-x,-z)
 function rect([a,b,w,d],col){c.fillStyle=col;c.fillRect(a-w/2,b-d/2,w,d)}
 for(let o of site){let col=({field:'#80b875',court:'#79a5b0',garden:'#5f8459',wall:'#1a3631',path:'#b7a583',fountain:'#81d0eb',pen:'#cf946c',site:'#868381'})[o.type];if(col)rect([o.X,o.Z,o.W,o.D],col)}
 roads.forEach(r=>rect(r,'#a8ada8'));lots.forEach(r=>rect(r,'#e1c49d'));rect([0,-3,6,19],'#e6e8d5');rect([0,gateZ,270,.85],'#253e41')
 for(let [x,z] of walkTrees){c.fillStyle='#284f37';c.beginPath();c.arc(x,z,1.85,0,7);c.fill()}
 for(let p of people){if(p.a.root.visible){c.fillStyle='#fff5dd';c.beginPath();c.arc(p.x,p.z,.73,0,7);c.fill()}}
 ;(list||[home,checkpoint,...targets]).forEach((p,i)=>{c.fillStyle=p===goal?'#caff90':'#143349';c.beginPath();c.arc(p.x,p.z,big?4.6:1.55,0,7);c.fill();if(big){c.font='bold 4.7px Arial';c.fillStyle=p===goal?'#152334':'white';c.textAlign='center';c.fillText(i+1,p.x,p.z+1.6)}})
 c.translate(room?.x??X,room?.z??Z);c.rotate(yaw);c.fillStyle='#dcff92';c.strokeStyle='#1f3830';c.lineWidth=.55;c.beginPath();c.moveTo(0,-4);c.lineTo(3,3);c.lineTo(0,2);c.lineTo(-3,3);c.closePath();c.fill();c.stroke();c.restore()
}
function guide(i=0){
 panel(['Outer arch','ID checkpoint','Main academic block','Workshop lane','Cyber & Digital'][i],'<img src="'+photos[i]+'"><p>Approved visual '+(i+1)+' / 5 · The 3D campus uses approximate distances and representative rooms.</p><p>Drag to orbit. Move with WASD or the joystick. Use E to interact, B for your bag, M for the map and T for weather. Walk through the open glass doors and reception to reach the workshops. Enter the right side of any stairwell, turn at the landing and walk back on the other flight. All characters and requests run locally.</p>',[['Next view',()=>guide((i+1)%5)],['Avatar',profile],[low?'High quality':'Performance mode',()=>{low=!low;resize();hide()}],['Sign out',()=>location.reload()],['Restart walk',()=>{if(room)leave();running=false;$('run').classList.remove('prime');room=null;passed=false;gate=0;goal=null;warp(0,109)}]],true)
}
$('guide').onclick=()=>guide();$('map').onclick=$('mapBtn').onclick=showMap;$('profile').onclick=profile;$('idBtn').onclick=()=>idCard(near===guard);$('interact').onclick=use

