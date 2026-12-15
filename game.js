const $=s=>document.querySelector(s),names=['산들 초원','노을 협곡','벚꽃 봉우리','별빛 하늘성'];
let profile={id:0,max:1,sound:true,best:{}};
try{Object.assign(profile,JSON.parse(localStorage.skyHop1))}catch{}
function save(){try{localStorage.skyHop1=JSON.stringify(profile)}catch{}}
let mode='home',audio,stage=1,p,base,plats,items,mobs,fx,flag,goal,checkpoint,life,score,levelEnd;
let touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let keys=new Set(),fingers=new Map(),buffer=0,coyote=0,airJump=false;
function resize(){
 let ratio=canvas.clientWidth/canvas.clientHeight;
 H=canvas.height=round(Math.max(300,232/ratio));W=canvas.width=round(H*ratio);
 base=round(H*(ratio<1?.61:.69));ctx.imageSmoothingEnabled=false
}
resize();window.addEventListener('resize',resize);
function sound(f,d=.09){
 if(!profile.sound||!audio)return;
 let o=audio.createOscillator(),v=audio.createGain();o.type='triangle';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*1.45,audio.currentTime+d);
 v.gain.value=.11;v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);
 o.connect(v);v.connect(audio.destination);o.start();o.stop(audio.currentTime+d)
}
function unlock(){try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume()}catch{}}
document.addEventListener('pointerdown',unlock);
function clearInput(){keys.clear();fingers.clear();buffer=0}
function screen(m,html){
 mode=m;clearInput();ui.innerHTML=html;
 ui.querySelectorAll('canvas').forEach(el=>hero(+el.dataset.id,0,0,2,false,false,false,el.getContext('2d')))
}
function portrait(id){return '<canvas width="32" height="32" data-id="'+id+'"></canvas>'}
function btn(txt,act,cls=''){return '<button class="'+cls+'" data-act="'+act+'">'+txt+'</button>'}
function title(n){return (1+Math.floor((n-1)/3))+'-'+(1+(n-1)%3)}
function mainMenu(){
 screen('home','<div class="corner">'+btn('⚙','help')+'</div><div id="menu">'+btn('▶　'+(profile.max===1?'모험 시작':profile.best[12]?'다시 모험':'이어하기')+'　'+title(profile.max),'play','gold')+btn(portrait(profile.id)+'캐릭터','chars')+btn('▦　스테이지','levels')+'</div><div class="credit">Made by Arizin</div>')
}
function modal(m,t,content,back='home'){
 screen(m,'<div class="shade"></div><div class="card"><h2>'+t+'</h2>'+content+(back?btn('돌아가기',back):'')+'</div>')
}
function chars(){
 modal('chars','캐릭터 선택','<div class="heroes">'+heroes.map(([name,ability],i)=>btn(portrait(i)+name+'<small>'+ability+'</small>','hero'+i,profile.id===i?'gold':'')).join('')+'</div><p>'+['점프 중 한 번 더 누르면 다시 뛰어요.','한 번에 가장 높이 뛰어요.','점프 버튼을 길게 눌러 천천히 내려와요.'][profile.id]+'</p>'+btn('선택 완료','home','gold'),null)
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
 modal('help','모험 안내','<p>섬을 건너 빛나는 문으로 들어가세요.<br>슬라임은 위에서 밟고, 별 상자는 아래에서<br>두드리면 보너스 코인을 얻어요.<br>코인 20개마다 하트 1개를 회복합니다.<br>빨간 깃발을 지나면 체력을 회복하고<br>그 지점에서 다시 시작할 수 있어요.</p><p>PC　← → 또는 A D · 점프 Space<br>모바일　◀ ▶ 이동 · ↑ 점프<br>가로로 돌리면 더 멀리 보여요.</p>'+btn('효과음　'+(profile.sound?'켜짐':'꺼짐'),'audio'))
}
function pause(){
 if(mode!=='play')return;
 modal('pause','잠시 쉬기',btn('계속하기','continue','gold')+btn('다시 시작','retry')+btn('메인 화면','home'),null)
}
ui.onclick=e=>{
 let a=e.target.closest('button')?.dataset.act;if(!a)return;
 sound(460);
 if(a.startsWith('hero')){profile.id=+a.slice(4);save();chars();return}
 if(a.startsWith('go')){start(+a.slice(2));return}
 const actions={play:()=>start(profile.max),home:mainMenu,chars,levels,help,pause,continue:playUI,retry:()=>start(stage),next:()=>start(stage+1),audio:()=>{profile.sound=!profile.sound;save();help()}};
 actions[a]?.()
};
function playUI(){
 screen('play','<div class="hud"><span>'+title(stage)+'</span><span class="hp"></span><span id="money"></span></div><div class="corner">'+btn('Ⅱ','pause')+'</div>'+(touch?'<div class="pad"><button data-key="L">◀</button><button data-key="R">▶</button><button data-key="J" class="gold">↑</button></div>':'<div class="tip">A D 또는 ← → 이동　·　Space 점프　·　Esc 일시정지</div>'));
 hud();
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
window.onblur=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()};
function start(n){
 stage=n;theme=Math.floor((n-1)/3);score=0;life=3;cam=0;
 plats=[];items=[];mobs=[];fx=[];let x=0,y=0;
 let count=6+n;
 for(let i=0;i<count;i++){
 let w=i===0?182:i===count-1?200:146+((n*13+i*29)%65);
 if(i)y=[0,-16,8,-22,-4,14][(i*5+n)%6];
 let platform={x,y,w,h:320,kind:'land',seed:i};plats.push(platform);
 if(i===Math.floor(count/2))flag={x:x+37,y};
 if(i>0&&i<count-1&&i!==Math.floor(count/2)&&i%2===1){
 let start=x+w*.48;
 mobs.push({x:start,y,lo:x+28,hi:x+w-24,v:(20+n*2)*(i%2?-1:1)})
 }
 if(i<count-1){
 let gap=32+Math.min(18,2*n)+(i*13+n)%17;
 for(let j=0;j<5;j++)items.push({x:x+w-23+(gap+46)*j/4,y:y-30-Math.sin(Math.PI*j/4)*32});
 if(i%3===0){
 let bx=x+(i?95:85);
 plats.push({x:bx,y:y-55,w:20,h:20,kind:'star'});
 if(i)items.push({x:bx+10,y:y-79})
 }else if(i%3===1){
 plats.push({x:x+48,y:y-51,w:64,h:13,kind:'ledge'});
 for(let j=0;j<3;j++)items.push({x:x+60+20*j,y:y-68})
 }
 x+=w+gap
 }else{goal={x:x+116,y};levelEnd=x+w}
 }
 checkpoint={x:39,y:0};respawn();playUI()
}
function respawn(){p={x:checkpoint.x,y:checkpoint.y,vx:0,vy:0,ground:true,flip:false,safe:1};airJump=true;coyote=.1;buffer=0;cam=Math.max(0,p.x-W*.32)}
function burst(x,y,col){
 for(let i=0;i<10;i++)fx.push({x,y,vx:Math.random()*120-60,vy:-Math.random()*110,t:.44,col})
}
function end(win){
 if(win){profile.max=Math.max(profile.max,Math.min(stage+1,12));profile.best[stage]=Math.max(profile.best[stage]||0,score);save();sound(780,.4)}
 modal('result',win?(stage===12?'구름섬 정복!':'스테이지 클리어'):'다시 도전해 볼까요?', '<p>'+names[theme]+' '+title(stage)+'　● '+score+(win?' · 최고 '+profile.best[stage]:'')+'</p>'+(win&&stage<12?btn('다음 스테이지','next','gold'):'')+btn('다시 도전','retry')+btn('스테이지 선택','levels')+btn('메인 화면','home'),null)
}
function hurt(fall){
 if(!fall&&p.safe>0)return;
 life--;sound(105,.23);hud();
 if(!life){end(false);return}
 if(fall)respawn();else{p.safe=1.6;burst(p.x,p.y-10,'#ff5074')}
}
function tick(dt){
 let dir=+down('R')-down('L'),id=profile.id;
 let target=dir*142;p.vx+=Math.sign(target-p.vx)*Math.min(Math.abs(target-p.vx),dt*(p.ground?1460:930));
 if(dir)p.flip=dir<0;
 coyote=p.ground?.095:coyote-dt;
 if(buffer>0&&(coyote>0||id===0&&airJump)){
 let second=coyote<=0;
 p.vy=second?-298:id===1?-382:-327;airJump=!second;p.ground=false;coyote=0;buffer=0;sound(second?545:345);
 burst(p.x,p.y,white)
 }
 buffer-=dt;p.safe-=dt;
 p.vy=Math.min(id===2&&down('J')?95:460,p.vy+dt*760);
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








