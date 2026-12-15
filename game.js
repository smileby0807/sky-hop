const $=s=>document.querySelector(s),names=['산들 초원','노을 협곡','벚꽃 봉우리','별빛 하늘성'];
let profile={id:0,max:1,music:true,sound:true,best:{}};
try{Object.assign(profile,JSON.parse(localStorage.skyHop1))}catch{}
function save(){try{localStorage.skyHop1=JSON.stringify(profile)}catch{}}
let mode='home',audio,stage=1,p,base,plats,items,mobs,fx,flag,goal,checkpoint,life,score,levelEnd;
let touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let keys=new Set(),fingers=new Map(),buffer=0,coyote=0,airJump=false;
function resize(){
 let ratio=canvas.clientWidth/canvas.clientHeight;
 H=canvas.height=round(Math.max(300,232/ratio));W=canvas.width=round(H*ratio);
 base=round(H*(ratio<1?.61:.69));ctx.imageSmoothingEnabled=false;
 const pad=ui.querySelector('.pad');
 if(pad){
  // Leave the lowest island and the player's feet visible above the controls.
  base=Math.min(base,Math.floor(pad.getBoundingClientRect().top*H/canvas.clientHeight)-17)
 }
}
resize();window.addEventListener('resize',resize);
function sound(f,d=.09,test=false){
 if((!profile.sound&&!test)||!audio||audio.state==='closed')return;
 const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
 o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.45,t+d);
 v.gain.setValueAtTime(.16,t);v.gain.exponentialRampToValueAtTime(.001,t+d);
 o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+d)
}
function releaseAudio(){
 if(!audio)return;
 stopBand();
 const old=audio;audio=null;old.onstatechange=null;
 if(old.state!=='closed')old.close().catch(()=>{})
}
function background(){
 pause();
 // A returning iOS audio context can report "running" even when its output has stopped.
 // Create the replacement only on a fresh user gesture.
 releaseAudio()
}
function unlock(force=false){
 if(document.hidden||(!force&&!profile.music&&!profile.sound))return;
 if(!force&&audio?.state==='running')return;
 // Request media playback on Safari before initializing Web Audio.
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 try{
  if(force)releaseAudio();
  if(!audio||audio.state==='closed'){
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)return;
   audio=new Context();
   const current=audio;
   current.onstatechange=()=>{
    if(current!==audio)return;
    if(current.state==='interrupted'){background();return}
    music()
   };
   setTimeout(()=>{
    if(current===audio&&mode==='play'&&current.currentTime===0)background()
   },1200)
  }
  if(audio.state!=='running')audio.resume().then(music).catch(()=>{});
  const prime=audio.createBufferSource();
  prime.buffer=audio.createBuffer(1,1,audio.sampleRate);
  prime.connect(audio.destination);prime.start(0)
 }catch(err){console.warn('Audio start',err)}
}
function testAudio(){
 unlock(true);
 const status=$('#soundStatus');
 if(!audio){status.textContent='오디오를 지원하는 Safari에서 열어 주세요.';return}
 sound(440,.32,true);
 setTimeout(()=>{if(audio===tested)sound(660,.4,true)},320);
 const tested=audio,t=audio.currentTime;
 setTimeout(()=>{
  if(audio!==tested)return;status.textContent=audio.state==='running'&&audio.currentTime>t?'두 음이 안 들리면 미디어 음량과 블루투스 출력을 확인하세요.':'재생이 중단됐어요. 화면을 다시 눌러 주세요.'
 },850)
}
for(const event of ['touchend','pointerup','click','keydown']){
 document.addEventListener(event,()=>unlock(),{capture:true,passive:true})
}
function clearInput(){keys.clear();fingers.clear();buffer=0}
function screen(m,html){
 if(m!=='play')stopBand();
 mode=m;clearInput();ui.innerHTML=html;
 ui.querySelectorAll('canvas').forEach(el=>hero(+el.dataset.id,0,0,2,false,false,false,el.getContext('2d')))
}
function portrait(id){return '<canvas width="32" height="32" data-id="'+id+'"></canvas>'}
function btn(txt,act,cls=''){return '<button class="'+cls+'" data-act="'+act+'">'+txt+'</button>'}
function title(n){return (1+Math.floor((n-1)/3))+'-'+(1+(n-1)%3)}
const powers=[0,1,2,0,1,2,0];
function available(i){return i<3||[1,2,3].every(n=>profile.best[(i-3)*3+n]!=null)}
function slot(){try{return JSON.parse(localStorage.skyHopSlot2||'null')}catch{return null}}
function storeGame(){
 const snapshot={stage,id:profile.id,p,life,score,plats,mobs,items,flag,goal,checkpoint,levelEnd,airJump,coyote,cam};
 try{localStorage.skyHopSlot2=JSON.stringify(snapshot);pauseMenu('저장 완료 · '+title(stage)+' · 코인 '+score)}
 catch{pauseMenu('저장하지 못했어요. 기기 저장 공간을 확인해 주세요.')}
}
function loadGame(){
 const f=slot();if(!f)return;
 ({stage,p,life,score,plats,mobs,items,flag,goal,checkpoint,levelEnd,airJump,coyote,cam}=f);
 profile.id=f.id;theme=Math.floor((stage-1)/3);fx=[];save();playUI()
}
function mainMenu(){
 let f=slot();
 screen('home','<div class="corner">'+(f?btn('불러오기 · '+title(f.stage),'load','load'):'')+btn('⚙','help')+'</div><div id="menu">'+btn('▶　'+(profile.max===1?'모험 시작':profile.best[12]?'다시 모험':'이어하기')+'　'+title(profile.max),'play','gold')+btn(portrait(profile.id)+'캐릭터','chars')+btn('▦　스테이지','levels')+'</div><div class="credit">Made by Arizin</div>')
}
function modal(m,t,content,back='home'){
 screen(m,'<div class="shade"></div><div class="card"><h2>'+t+'</h2>'+content+(back?btn('돌아가기',back):'')+'</div>')
}
function chars(){
 let cards=heroes.map(([name,ability],i)=>{
 let open=available(i);
 return '<button data-act="hero'+i+'" '+(open?'':'disabled')+' class="'+(profile.id===i?'gold':'')+'">'+portrait(i)+name+'<small>'+(open?ability:(i-2)+'월드 완료')+'</small></button>'
 }).join('');
 modal('chars','캐릭터 선택','<div class="heroes">'+cards+'</div><p>'+['공중에서 한 번 더 뛰어요.','가장 높이 뛸 수 있어요.','점프를 누르고 있으면 천천히 내려와요.'][powers[profile.id]]+'</p>'+btn('선택 완료','home','gold'),null)
}
function levels(){
 let html='<div class="levels">';
 for(let i=1;i<=12;i++){
 let done=profile.best[i]!=null;
 html+='<button '+(i>profile.max?'disabled':'')+' class="'+(done?'done':i===profile.max?'gold':'')+'" data-act="go'+i+'">'+title(i)+(done?' ✓':'')+'</button>'
 }
 modal('levels','스테이지',html+'</div><p>1 산들 초원 · 2 노을 협곡<br>3 벚꽃 봉우리 · 4 별빛 하늘성</p>')
}
function help(){
 modal('help','모험 안내','<p>섬을 건너 빛나는 문으로 들어가세요.<br>슬라임은 위에서 밟고, 별 상자는 아래에서<br>두드리면 보너스 코인을 얻어요.<br>코인 20개마다 하트 1개를 회복합니다.<br>빨간 깃발을 지나면 체력을 회복하고<br>그 지점에서 다시 시작할 수 있어요.</p><p>PC　← → 또는 A D · 점프 Space<br>모바일　◀ ▶ 이동 · ↑ 점프<br>짧게 누르면 낮게, 길게 누르면 높이 뛰어요.<br>Ⅱ → 저장하기로 현재 위치를 저장하세요.</p>'+btn('소리 테스트','testAudio')+'<p id="soundStatus" role="status"></p>'+btn('배경음악　'+(profile.music?'켜짐':'꺼짐'),'music')+btn('효과음　'+(profile.sound?'켜짐':'꺼짐'),'audio'))
}
function pause(){
 if(mode!=='play')return;
 pauseMenu()
}
function pauseMenu(message=''){
 let f=slot();
 modal('pause','잠시 쉬기','<div id="msg">'+(message||(f?'저장 기록 '+title(f.stage)+' · '+heroes[f.id][0]+' · 코인 '+f.score:'이 기기에 한 개의 기록을 저장할 수 있어요.'))+'</div>'+btn('계속하기','continue','gold')+'<div class="pair">'+btn(f?'덮어쓰기':'저장하기','store')+(f?btn('불러오기','load'):'')+'</div>'+'<div class="pair">'+btn('음악 '+(profile.music?'켜짐':'꺼짐'),'music')+btn('소리 복구','restore')+'</div>'+btn('다시 시작','retry')+btn('메인 화면','home'),null)
}
ui.onclick=e=>{
 let a=e.target.closest('button')?.dataset.act;if(!a)return;
 if(a!=='testAudio'&&a!=='restore')sound(460);
 if(a.startsWith('hero')&&available(+a.slice(4))){profile.id=+a.slice(4);save();chars();return}
 if(a.startsWith('go')){start(+a.slice(2));return}
 const actions={restore:()=>{unlock(true);sound(560,.35,true);pauseMenu('소리 연결을 새로 시작했어요.')},testAudio,play:()=>start(profile.max),home:mainMenu,chars,levels,help,pause,continue:playUI,retry:()=>start(stage),store:storeGame,load:loadGame,music:()=>{profile.music=!profile.music;unlock();save();if(mode==='pause')pauseMenu();else help()},audio:()=>{profile.sound=!profile.sound;unlock();save();help()}};
 actions[a]?.()
};
function playUI(){
 screen('play','<div class="hud"><span>'+title(stage)+'</span><span class="hp"></span><span id="money"></span></div><div class="corner">'+btn('Ⅱ','pause')+'</div>'+(touch?'<div class="pad"><button aria-label="왼쪽" data-key="L">◀</button><button aria-label="오른쪽" data-key="R">▶</button><button aria-label="점프" data-key="J" class="gold">↑</button></div>':'<div class="tip">A D 또는 ← → 이동　·　Space 점프　·　Esc 일시정지</div>'));
 resize();hud();
 ui.querySelectorAll('[data-key]').forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);let k=b.dataset.key;fingers.set(e.pointerId,k);b.classList.add('held');if(k==='J')buffer=.13};
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{fingers.delete(e.pointerId);b.classList.remove('held')}
 })
}
function earn(n){if(Math.floor(score/20)<Math.floor((score+n)/20)&&life<3){life++;burst(p.x,p.y-19,'#ff4866')}score+=n;hud()}
function hud(){if(mode==='play'){$('.hp').textContent='♥'.repeat(life)+'♡'.repeat(3-life);$('#money').textContent='● '+score}}
function down(k){return keys.has(k)||[...fingers.values()].includes(k)}
const bindings={KeyA:'L',ArrowLeft:'L',KeyD:'R',ArrowRight:'R',KeyW:'J',Space:'J',ArrowUp:'J'};
window.onkeydown=e=>{
 if(e.repeat)return;
 if(e.code==='Escape'){if(mode==='pause')playUI();else pause();return}
 if(mode==='home'&&e.code==='Enter'){unlock();start(profile.max);return}
 let k=bindings[e.code];if(!k||mode!=='play')return;
 e.preventDefault();unlock();keys.add(k);if(k==='J')buffer=.13
};
window.onkeyup=e=>keys.delete(bindings[e.code]);
window.addEventListener('blur',background);
window.addEventListener('pagehide',background);
document.addEventListener('freeze',background);
window.addEventListener('pageshow',event=>{if(event.persisted)background()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)background()});
function start(n,reward=-1){
 stage=n;theme=Math.floor((n-1)/3);score=0;life=3;cam=0;
 plats=[];items=[];mobs=[];fx=[];let x=0,y=0;
 let count=6+n;
 for(let i=0;i<count;i++){
 let w=i===0?182:i===count-1?200:146+((n*13+i*29)%65);
 if(i)y=[0,-12,6,-15,-4,10][(i*5+n)%6];
 let platform={x,y,w,h:320,kind:'land',seed:i};plats.push(platform);
 if(i===Math.floor(count/2))flag={x:x+37,y};
 if(i>0&&i<count-1&&i!==Math.floor(count/2)&&i%2===1){
 let start=x+w*.48;
 mobs.push({x:start,y,lo:x+28,hi:x+w-24,v:(20+n*2)*(i%2?-1:1)})
 }
 if(i<count-1){
 let gap=24+Math.min(16,2*n)+(i*13+n)%12;
 for(let j=0;j<5;j++)items.push({x:x+w-23+(gap+46)*j/4,y:y-22-Math.sin(Math.PI*j/4)*25});
 if(i%3===0){
 let bx=x+(i?95:85);
 plats.push({x:bx,y:y-46,w:20,h:20,kind:'star'});
 if(i)items.push({x:bx+10,y:y-63})
 }else if(i%3===1){
 plats.push({x:x+48,y:y-38,w:64,h:13,kind:'ledge'});
 for(let j=0;j<3;j++)items.push({x:x+60+20*j,y:y-55})
 }
 x+=w+gap
 }else{goal={x:x+116,y};levelEnd=x+w}
 }
 checkpoint={x:39,y:0};respawn();playUI();
 if(reward>=0){
 let notice=document.createElement('div');notice.className='notice';
 notice.innerHTML=portrait(reward)+heroes[reward][0]+' 합류! 캐릭터 선택에서 만나요';
 ui.append(notice);hero(reward,0,0,2,false,false,false,notice.querySelector('canvas').getContext('2d'))
 }
}
function respawn(){p={x:checkpoint.x,y:checkpoint.y,vx:0,vy:0,ground:true,flip:false,safe:1};airJump=true;coyote=.1;buffer=0;cam=Math.max(0,p.x-W*.32)}
function burst(x,y,col){
 for(let i=0;i<10;i++)fx.push({x,y,vx:Math.random()*120-60,vy:-Math.random()*110,t:.44,col})
}
function end(win){
 let reward=-1;
 if(win){
 const i=theme+3,locked=!available(i);
 profile.max=Math.max(profile.max,Math.min(stage+1,12));
 profile.best[stage]=Math.max(profile.best[stage]||0,score);
 if(locked&&available(i))reward=i;
 save();sound(780,.34);
 if(stage<12){start(stage+1,reward);return}
 }
 modal('result',win?'구름섬 정복!':'다시 도전해 볼까요?', '<p>'+names[theme]+' '+title(stage)+'　● '+score+(win?' · 최고 '+profile.best[stage]:'')+'</p>'+(reward>=0?btn(portrait(reward)+heroes[reward][0]+' 합류! 캐릭터 선택','chars','gold'):'')+btn('다시 도전','retry')+btn('스테이지 선택','levels')+btn('메인 화면','home'),null)
}
function hurt(fall){
 if(!fall&&p.safe>0)return;
 life--;sound(105,.23);hud();
 if(!life){end(false);return}
 if(fall)respawn();else{p.safe=1.6;burst(p.x,p.y-10,'#ff5074')}
}
function tick(dt){
 let dir=+down('R')-down('L'),id=powers[profile.id];
 let target=dir*165;p.vx+=Math.sign(target-p.vx)*Math.min(Math.abs(target-p.vx),dt*(p.ground?1460:930));
 if(dir)p.flip=dir<0;
 coyote=p.ground?.095:coyote-dt;
 if(buffer>0&&(coyote>0||id===0&&airJump)){
 let second=coyote<=0;
 p.vy=second?-301:id===1?-404:-363;airJump=!second;p.ground=false;coyote=0;buffer=0;sound(second?545:345);
 burst(p.x,p.y,white)
 }
 buffer-=dt;p.safe-=dt;
 const held=down('J');
 const gravity=p.vy<0&&!held?2390:1400;
 p.vy=Math.min(id===2&&held?145:540,p.vy+dt*gravity);
 let old=p.y;
 p.x=Math.max(7,Math.min(levelEnd-7,p.x+p.vx*dt));
 for(let b of plats){
 if(b.kind==='ledge'||p.y<=b.y+.01||p.y-15>=b.y+b.h||p.x+6<=b.x||p.x-6>=b.x+b.w)continue;
 if(p.x<b.x+b.w/2)p.x=b.x-6;else p.x=b.x+b.w+6;p.vx=0
 }
 p.y+=p.vy*dt;p.ground=false;
 for(let b of plats){
 if(p.x+6<=b.x||p.x-6>=b.x+b.w)continue;
 if(old<=b.y&&p.y>=b.y&&p.vy>=0){
 p.y=b.y;p.vy=0;p.ground=true;airJump=true
 }else if(b.kind==='star'&&old-15>=b.y+b.h&&p.y-15<=b.y+b.h&&p.vy<0){
 p.vy=30;p.y=b.y+b.h+15;
 if(!b.used){b.used=true;earn(5);burst(b.x+10,b.y,gold);sound(820);hud()}
 }
 }
 for(let m of mobs){
 if(m.dead)continue;
 m.x+=m.v*dt;if(m.x<m.lo||m.x>m.hi)m.v*=-1;
 if(Math.abs(m.x-p.x)<14&&p.y>m.y-11&&p.y-15<m.y){
 if(old<=m.y-7&&p.vy>0){m.dead=true;p.vy=-255;airJump=true;burst(m.x,m.y-5,'#c687ff');sound(200);earn(2)}
 else hurt(false)
 if(mode!=='play')return
 }
 }
 for(let a of items)if(!a.got&&Math.abs(a.x-p.x)<12&&Math.abs(a.y-p.y+8)<14){
 a.got=true;earn(1);sound(880);burst(a.x,a.y,gold);hud()
 }
 if(!flag.active&&p.x>=flag.x&&p.ground){flag.active=true;checkpoint=flag;life=3;hud();sound(650,.3);burst(flag.x,flag.y-32,gold)}
 if(p.y>H-base+16){hurt(true);return}
 if(p.x>=goal.x-10&&p.y<=goal.y+2){end(true);return}
 cam=Math.max(0,Math.min(levelEnd-W,cam+(p.x-W*.34-cam)*Math.min(1,dt*10)));
 for(let a of fx){a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=320*dt;a.t-=dt}
 fx=fx.filter(a=>a.t>0)
}
function draw(){
 scene(base+45,cam);
 ctx.save();ctx.translate(-round(cam),base);
 for(let b of plats){
 let {x,y,w,h,kind,seed}=b;if(x>cam+W+32||x+w<cam-32)continue;
 if(kind==='land'){
 if(seed%2===0&&seed>0)tree(x+28,y,.77);if(seed===0){box(134,-28,4,28,ink);box(122,-32,28,18,ink);box(124,-30,24,14,'#ffb556');sprite(['...x..','....x.','xxxxxx','....x.','...x..'],{x:ink},130,-28,2)}
 flowers(x+w-42,y,3);land(x,y,w,h,seed)
 }else if(kind==='ledge')land(x,y,w,h,0);
 else{
 box(x,y,20,20,ink);box(x+2,y+2,16,16,b.used?'#9a6863':gold);box(x+2,y+15,16,3,'#c87939');
 if(!b.used)sprite(['..x..','xxxxx','.xxx.','xxxxx','x...x'],{x:'#bc5727'},x+5,y+4,2)
 }
 }
 box(flag.x,flag.y-39,3,39,ink);box(flag.x+3,flag.y-37,16,11,flag.active?'#47f582':'#ff4465');
 box(flag.x+7,flag.y-33,7,3,white);
 let x=goal.x,y=goal.y;
 for(let j=0;j<4;j++){let w=22-j*3,c=[ink,gold,'#fff396','#5e47bc'][j];oval(x,y-36,w,w,c);box(x-w,y-36,w*2,36,c)}
 for(let j=0;j<6;j++)box(x-10+(j*13)%21,y-((j*11+time*17)%40),3,3,white);
 for(let a of items)if(!a.got&&Math.abs(a.x-cam-W/2)<W/2+8)coin(a.x,a.y+Math.sin(a.x+time*4)*2);
 for(let m of mobs)if(!m.dead&&m.x>cam-15&&m.x<cam+W+15)slime(m.x-8,m.y-11,1.2);
 if(p.safe<0||Math.floor(time*10)%3||p.safe>.8)hero(profile.id,p.x-12,p.y-24,1.5,p.flip,Math.abs(p.vx)>10,!p.ground);
 for(let a of fx)box(a.x,a.y,3,3,a.col);
 ctx.restore()
}
let last=0;
function frame(ms){
 let dt=Math.min(.05,(ms-last)/1000);last=ms;time+=dt;
 if(mode==='play'){while(dt>0&&mode==='play'){let slice=Math.min(.008,dt);tick(slice);dt-=slice}}
 if(['play','pause','result'].includes(mode))draw();else splash();
 requestAnimationFrame(frame)
}
mainMenu();requestAnimationFrame(frame);
if(location.protocol!=='file:'&&navigator.serviceWorker)navigator.serviceWorker.register('./sw.js');
