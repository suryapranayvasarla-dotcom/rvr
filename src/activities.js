const levels={
 main:['main','faculty','seminar','classroom'],mechanical:['machines','fabrication','practice','faculty'],civil:['silver','electronics','reading','faculty'],library:['library','reading','practice','seminar'],admin:['admin','staff','seminar','classroom'],
 hitech:['hitech','practice','staff'],digital:['digital','electronics','practice','faculty'],cyber:['cyber','practice','classroom','staff'],
 itbi:['itbi','studio','seminar','staff'],silver:['silver','machines','electronics','faculty'],sport:['sport','games'],canteen:['canteen','games'],hostel:['hostel','hostel1','hostel2','hostel3'],annex:['annex'],workshop:['workshop'],store:['store']
}
let floorNo=0,indoors=null,seated=false,hand='',thing=null
const snacks=['Puff','Chocolate','Biscuits','Lime soda','Lunch plate','Tea'],stock=[...snacks,'Notebook','Pen','Campus manual','Engineering textbook']
data.bag??={};data.coins??=250
const badgeMap={main:'Reception',admin:'Student services',library:'Study Lab',practice:'Computer Centre',digital:'Computer Centre',cyber:'Hackathon Hub',itbi:'Innovation Hub',store:'Shop at counter',fabrication:'Workshop tools',workshop:'Workshop tools',canteen:'Order food',sport:'Fun Hub',games:'Play games',staff:'Meet faculty',faculty:'Meet faculty',electronics:'Signal bench',silver:'Civil Engineering',hostel:'Residence desk',reading:'Study Lab'}
function hot(p){
 switch(p.code){
 case 'out':return floorNo?setLevel(0):leave()
 case 'rear':return goOutside(true)
 case 'lift':return lift()
 case 'reception':return enter(find('main'))
 case 'toLibrary':return enter(find('library'))
 case 'toAdmin':return enter(find('admin'))
 case 'stand':seated=false;return
 case 'sit':seated=true;return toast('Seated · E to stand')
 case 'pc':seated=true;return panel('Lab workstation','<p>Session open · Local workstation</p>',[['Study Lab',study],['Notebook',()=>editor('Lab notebook','notes','Write your observations…')],['Signal generator',scopeDemo],['Shut down',()=>{seated=false;hide()}]])
 case 'scope':return scopeDemo()
 case 'tool':return pickup('Spanner')
 default:return activity(p.code)
 }
}
function scopeDemo(){
 panel('Signal generator','<canvas id="wave" width="660" height="240" style="width:100%"></canvas><label>Frequency <output id="frequency"></output><input type="range" id="hz" min="1" max="16" value="4"></label>',[['Close',hide]])
 function trace(){let c=$('wave').getContext('2d');c.fillStyle='#081821';c.fillRect(0,0,660,240);$('frequency').textContent=$('hz').value+' Hz'
 for(let j=0;j<660;j+=30){c.fillStyle='#183a41';c.fillRect(j,0,1,240);c.fillRect(0,j,660,1)}
 c.strokeStyle='#acfa80';c.lineWidth=3;c.beginPath();for(let j=0;j<660;j++)c.lineTo(j,120-97*Math.sin(j*PI*2*$('hz').value/660));c.stroke()}
 $('hz').oninput=trace;trace()
}
function equip(item=''){
 hand=item;if(thing){thing.removeFromParent();thing=null}if(!item)return
 thing=group(hero.root,-.4,1.02,.33)
 if(item==='Spanner'){box(0xbcc8cb,0,.06,0,.05,.38,.04,thing);cyl(0x939eac,0,.24,0,.14,.05,.14,thing,0,0,PI/2)}
 else if(item==='Stick'||item==='Pen')cyl(0x894d30,0,.03,0,.04,item==='Pen'?.19:.92,.04,thing)
 else if(snacks.includes(item)){cyl(white,0,0,0,.29,.035,.29,thing);ball(gold,0,.04,0,.2,.09,.14,thing)}
 else {box(0xfce6cc,0,0,0,.24,.055,.31,thing);box(0xa13c25,0,.03,0,.25,.015,.33,thing)}
}
function takeOne(i){if(data.bag[i]>0)data.bag[i]--;if(!data.bag[i])delete data.bag[i];equip();save()}
function pickup(i){data.bag[i]=(data.bag[i]||0)+1;equip(i);save();hide();toast(i+' added to bag')}
function shop(isCafe=false){
 let items=isCafe?snacks:stock.filter(i=>!['Lunch plate','Tea'].includes(i))
 panel(isCafe?'Canteen & SAC':'Campus Store','<p>Wallet · ₹'+data.coins+' in demo credits</p><p>Choose an item to pay and add it to your bag.</p>',items.map(i=>{
 let price=[18,10,12,20,45,8,36,8,45,65][stock.indexOf(i)]
 return [i+' · ₹'+price,()=>{if(data.coins<price)return toast('Insufficient demo balance');data.coins-=price;pickup(i)}]
 }).concat([['Open bag',bag],['Refill demo wallet',()=>{data.coins=250;save();shop(isCafe)}]]))
}
function bag(){
 let items=Object.keys(data.bag)
 panel('Your bag','<p>₹'+data.coins+' demo credits · '+(items.length?'Choose an item':'Collect a book or shop at the workshop store.')+'</p>',items.map(i=>[i+' × '+data.bag[i],()=>{
 let btn=[['Hold',()=>{equip(i);hide()}],['Put away',()=>{equip();hide()}]]
 if(snacks.includes(i))btn.unshift(['Eat / drink',()=>{takeOne(i);equip(i);gesture='eat';pose=1.7;let meal=thing;setTimeout(()=>{if(thing===meal)equip()},1700);hide();toast('Enjoyed '+i)}])
 else if(i==='Notebook'||i==='Pen')btn.unshift(['Write',()=>editor('Notebook','notes','Write your notes…')])
 else if(i!=='Spanner'&&i!=='Stick')btn.unshift(['Read / search',()=>study(i.replace("Book · ",""))])
 btn.push(['Drop',()=>{if(room)return toast('Drop items outdoors');dropItem(i,X+Math.sin(yaw),Z-Math.cos(yaw));takeOne(i);hide()}],['Back',bag]);panel(i,'<p>'+data.bag[i]+' in bag</p>',btn)
 }]).concat([['Close',hide]]))
}
function dropItem(i,x,z){
 let m=box(i==='Stick'?0x754928:gold,x,.12,z,.11,.09,i==='Stick'?.95:.3,scene,0,.6)
 targets.push({x,z,key:'pickup',kind:'item',name:'Pick up '+i,onUse(){targets.splice(targets.indexOf(this),1);m.removeFromParent();pickup(i)}})
}
for(let [x,z] of [[3,59],[-2,-30],[-80,-25],[5,-36]])dropItem('Stick',x,z)
function study(start='Signals and systems'){
 panel('Central Library','<label>Book or topic<input maxlength="100" id="topic" value="'+esc(start)+'"></label><div id="links"></div><p>Online search opens an external catalogue. Practice sheets are local demos.</p>',[['Save to bag',()=>pickup('Book · '+$('topic').value.trim().slice(0,58))],['Demo exam paper',demoPaper],['Notes',()=>editor('Study notes','notes','Save your notes…')]])
 function links(){let term=encodeURIComponent($('topic').value);$('links').innerHTML=[['Open Library','https://openlibrary.org/search?q='],['Free books · Gutenberg','https://www.gutenberg.org/ebooks/search/?query='],['Open textbooks · OER Commons','https://oercommons.org/search?f.search=']].map(([s,u])=>'<a style="color:#d5ff99;display:block;padding:5px" target="_blank" rel="noopener noreferrer" href="'+u+term+'">'+s+' ↗</a>').join('')}
 $('topic').oninput=links;links()
}
function demoPaper(){
 let t=$('topic').value.trim(),q=/signal|sampl|dsp/i.test(t)?['Define aliasing.','Find the Nyquist rate for a 3 kHz sinusoid.','Compare ideal and zero-order interpolation.']:/python|program|data structure/i.test(t)?['Describe a stack.','Implement a queue.','Compare two sorting methods and their complexity.']:['Define two fundamental terms in '+t+'.','Draw and explain a working example.','Compare two practical applications and discuss limitations.']
 let txt='DEMO PAPER • Practice only\n'+t+'\n\n'+q.map((s,i)=>(i+1)+'. '+s).join('\n')
 panel('Demo paper','<p style="white-space:pre-wrap">'+esc(txt)+'</p>',[['Download .txt',()=>{let a=document.createElement('a');a.href='data:text/plain;charset=utf-8,'+encodeURIComponent(txt);a.download='Demo-paper.txt';a.click()}],['Back',()=>study(t)]])
}
function innovate(){
 panel('Innovation Hub','<label>Team name<input maxlength="60" id="tn" value="'+esc(data.project?.team||'')+'"></label><label>Team size<input type="number" min="1" max="20" id="ts" value="'+(data.project?.members.length||1)+'"></label>',[['Enter members',()=>{
 let size=+$('ts').value,team=$('tn').value.trim();if(!team||!Number.isInteger(size)||size<1||size>20)return toast('Enter a team name and size from 1 to 20')
 panel('Team · '+team,Array.from({length:size},(_,i)=>'<label>Member '+(i+1)+'<input id="member'+i+'" maxlength="55" value="'+esc(data.project?.members[i]||(i===0?data.name:''))+'"></label>').join('')+'<label>Project idea<textarea id="idea" maxlength="3000">'+esc(data.idea)+'</textarea></label>',[['Save idea locally',()=>{let members=Array.from({length:size},(_,i)=>$('member'+i).value.trim());if(!members.every(Boolean)||!$('idea').value.trim())return toast('Fill in all names and your idea');data.project={team,members};data.idea=$('idea').value.trim();save();hide();toast('Idea saved on this device')}],['Back',innovate]])
 }]])
}
function facultyDemo(){
 panel('Faculty consultation','<p>Offline practice · scripted replies</p><label>Ask a question<textarea id="question"></textarea></label><p id="answer"></p>',[['Ask',()=>{let q=$('question').value;$('answer').textContent=/sampl|nyquist/i.test(q)?'For a band-limited signal, sample at more than twice its highest frequency to avoid aliasing.':/project/i.test(q)?'Start with a user problem, then build a small testable prototype at the Innovation Hub.':'Try asking about sampling or project guidance. Other topics need a connected tutor.'}],['Save question',()=>{data.meeting=$('question').value;save();hide()}]])
}
function games(title){
 let start=performance.now(),points=0,turn=0
 panel(title,'<p>Timing challenge · Tap when the ball is inside the gold zone.</p><div style="height:44px;background:#081823;position:relative;border-radius:8px"><div style="background:#ffc46555;left:42%;width:16%;height:100%;position:absolute"></div><b id="shot" style="position:absolute;top:5px;font-size:24px">●</b></div><p id="score">Five attempts</p>',[['Play shot',()=>{if(turn===5){games(title);return}if(Math.abs(ratio()-.5)<.08)points++;turn++;$('score').textContent=points+' hits / '+turn+' tries';if(turn===5){$('actions').firstChild.textContent='Play again';data.best=Math.max(data.best||0,points);save();$('score').textContent+=' · Best '+data.best}}],['Quiz',()=>oldActivity('sport')]])
 function ratio(){return .5+.47*Math.sin((performance.now()-start)*(.003+.0006*turn))}
 let dot=$('shot');function move(){if(!$('veil').hidden&&dot.isConnected&&turn<5){dot.style.left='calc('+ratio()*100+'% - 7px)';requestAnimationFrame(move)}}move()
}
function activity(k){
 if(k==='main')return panel('Reception','<p>Head straight through the rear opening for workshops. The two-flight stairs are on the right as you enter. The library has a separate entrance beside Decennial.</p>',[['Find stairs',()=>track(find('stairs'))],['Find library',()=>track(find('library'))],['Campus map',showMap]])
 if(k==='store'||k==='canteen')return shop(k==='canteen')
 if(k==='library'||k==='reading')return study()
 if(k==='itbi'||k==='studio')return innovate()
 if(k==='faculty'||k==='staff')return panel('Faculty cabin','<p>Available · Local simulation</p>',[['Knock',facultyDemo]])
 if(k==='electronics')return scopeDemo()
 if(['sport','basket','cricket','volley','shuttle','games'].includes(k))return games(near?.name||'Fun Hub')
 if(k==='workshop'||k==='machines'||k==='fabrication')return pickup('Spanner')
 if(k==='digital'||k==='practice')return hot({code:'pc'})
 if(k==='oat')return panel('Open Air Theatre','<p>Cross the floor to the broad steps. Walk up onto the stage under the steel roof.</p>',[['Wave',()=>{gesture='wave';pose=2;hide()}]])
 if(k==='site'||k==='animals'||k==='garden')return panel(near?.name||'Campus','<p>'+({site:'Construction in progress. Stay behind the rail.',animals:'The caretaker feeds the pigeons, rabbits and tortoises along this path.',garden:'Opposite the theatre, follow the animal enclosures toward the workshop store.'})[k]+'</p>',[['Track store',()=>track(find('store'))]])
 oldActivity(k.startsWith('hostel')?'hostel':k)
}
$('bagBtn').onclick=bag

