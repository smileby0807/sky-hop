const canvas=document.querySelector('#world'),ctx=canvas.getContext('2d'),ui=document.querySelector('#ui');
let W,H,time=0,cam=0,theme=0;
const ink='#302b49',white='#fff9e4',gold='#ffd641',round=Math.round;
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(round(x),round(y),round(w),round(h))}
function oval(x,y,w,h,c){
 for(let j=-h;j<h;j+=2){let l=round(w*Math.sqrt(1-(j/h)**2));box(x-l,y+j,l*2,2,c)}
}
function sprite(rows,pal,x,y,s=1,flip=false,q=ctx){
 q.save();q.translate(round(x)+(flip?rows[0].length*s:0),round(y));q.scale(flip?-s:s,s);
 rows.forEach((line,j)=>{for(let i=0;i<line.length;i++)if(pal[line[i]]){q.fillStyle=pal[line[i]];q.fillRect(i,j,1,1)}});q.restore()
}
const heroes=[
 ['루미','더블 점프','#ff8736','#ce4a30',['................','..##.......##...','..#o#.....#o#...','..#wo#####ow#...','..#wooooooow#...','..#ooooooooo#...','.#oooo#ooo#oo#..','.#oooo#ooo#oo#..','.#oopwwwwwwpo#..','..#wwwww#www#...','...#########....','..#bbbbbbby#....','.#boowwwwoo#....','..#oswwwsso#....','..#oo####oo#....','..###....###....']],
 ['모찌','높은 점프','#fff4dc','#d5a5a0',['...##....##.....','..#oo#..#oo#....','..#op#..#op#....','..#op#..#op#....','..#oo####oo##...','..#ooooooooo#...','.#oooo#ooo#oo#..','.#oooo#ooo#oo#..','.#oopoooooopo#..','..#ooooo#ooo#...','...#########....','..#rrrrrrry#....','.#roowwwwoo#....','..#oswwwsso#....','..#oo####oo#....','..###....###....']],
 ['토비','느린 낙하','#5364ae','#34467a',['................','......##........','....##oo##......','...#oooooo##....','..#ooooooooo#...','..#oowwwooww#...','.#ooww#www#ww#..','.#ooww#www#ww#..','.#oopwwyyywpw#..','..#wwwwwywww#...','...#########....','..#gggggggy#....','.#oowwwwwwoo#...','.#oswwwwwsso#...','..#yy####yy#....','..###....###....']]
];
// A kitten, a panda, a sprout chick and a baby dragon.
heroes.push(
 ['베리','더블 점프','#ff98be','#dd5097',['................','..##.......##...','..#o#..y..#o#...','..#po##r##op#...','..#ooowwwooo#...','.#ooowwwwwooo#..','.#ooww#www#wo#..','.#ooww#www#wo#..','.#opwwwwwwwpo#..','..#wwwrpwww#....','...#########....','..#ryrrrryr#....','.#oowwwwwwoo#...','..#oswwwsso#....','..#oo####oo#....','..###....###....']],
 ['콩떡','높은 점프','#fff7de','#39344e',['................','..###......###..','.#sss######sss#.','.#ssooooooooss#.','..#oooooooooo#..','.#ooosssoossso#.','.#oos#wsos#ws#..','.#oos##sos##s#..','.#opoooo#ooopo#.','..#ooooowooo#...','...#########....','..#gggygggg#....','.#ssowwwwoss#...','..#sswwwsss#....','..#ss####ss#....','..###....###....']],
 ['삐요','느린 낙하','#ffdf58','#ee923b',['.....##..##.....','.....#g##g#.....','......#gg#......','....###gg###....','...#oooooooo#...','..#oooooooooo#..','.#oooo#ooo#ooo#.','.#oooo#ooo#ooo#.','.#oopoorrr oopo#.'.replace(' ',''),'..#oooossoooo#..','...##########...','..#bbbybbbbb#...','.#oowwwwwwoo#...','..#oswwwsso#....','..#ss####ss#....','..###....###....']],
 ['미르','더블 점프','#70e5cb','#369bac',['...##.....##....','..#yy#...#yy#...','..#oy#####yo#...','..#ooyoyoyoo#...','.#ooooooooooo#..','##osooooooooo##.','#sooow#oow#oos#.','##ooow#oow#oo##.','.#oppwwwwwwpp#..','..#ww#ww#www#...','...#########....','..#rrryrrrr#....','.#oowyyyywoo#...','..#oswwwsso#....','..#oo####oo#....','..###....###....']]
);
function hero(id,x,y,s,flip=false,run=false,air=false,q=ctx){
 let [,,o,b,rows]=heroes[id],r=rows.slice();
 if(air||run&&Math.floor(time*11)%2){r[14]='.#ooo####ooo#...';r[15]='.####....####...'}
 if(id===0&&q===ctx)sprite(['##....','#w#...','#wo##.','.#ooo#','..#ss#','...##.'],{'#':ink,w:white,o,b,s:b},x+(flip?13:-3)*s,y+8*s,s,flip,q);
 sprite(r,{'#':ink,w:white,o,s:b,p:'#ff878a',b:'#39d9ee',y:gold,r:'#ff5262',g:'#7cec68'},x,y,s,flip,q)
}
function slime(x,y,s=1){
 sprite(['....######....','..##llllll##..','.#lwwlllllll#.','.#lwllllllll#.','#llll#lll#lll#','#llll#lll#lll#','#llppllllpppl#','#dddddddddddd#','.############.'],{'#':ink,l:'#a377ff',w:'#edcbff',p:'#ff8498',d:'#744edb'},x,y,s)
}
function coin(x,y,s=1){
 sprite(['..####..','.#yyyy#.','#ywwyyf#','#ywffyf#','#yyffyf#','#yyffyf#','#yyyyyf#','.#ffff#.','..####..'],{'#':'#a55128',w:'#fffac4',f:'#f1971a',y:gold},x-4*s,y-4*s,s)
}
const biomes=[
 ['#419ff9','#aaf5fd','#79ccdb','#459cba','#91e93d','#42ae45','#ae663c','#824234'],
 ['#fe8479','#ffe596','#eea680','#bd697a','#ffd65e','#e38037','#9b5363','#653e5c'],
 ['#564aa9','#f9b9f4','#9283db','#6761bb','#ff99e0','#bf58c7','#654b97','#443970'],
 ['#172953','#4ea1c5','#326895','#254672','#64f3f3','#268dbf','#424573','#252b54']
];
function cloud(x,y,s,c){
 for(let [a,b,w,h] of [[0,0,70,6],[6,-7,56,9],[12,-12,22,9],[24,-18,25,14],[29,-22,13,8],[45,-10,10,8]])box(x+a*s,y+b*s,w*s,h*s,c)
}
function scene(base,scroll){
 let [a,b,d,e]=biomes[theme],g=ctx.createLinearGradient(0,0,0,base);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(theme>=2)for(let i=0;i<55;i++)box((i*113)%W,(i*73)%base,2,2,white);
 oval(W*.79,base*.25,25,25,'#fff6c5');
 for(let i=0;i<W/134+3;i++){
 let x=i*134-(scroll*.13+time*3)%134-80,y=base*(.18+.11*(i%4));
 cloud(x,y,1.1,'#ffffff99');cloud(x+45,y+62,.55,'#fffaff88')
 }
 for(let k=0;k<2;k++){
 let off=scroll*(.18+.14*k),step=k?79:102;
 for(let i=Math.floor(off/step)-1;i<(off+W)/step+2;i++){
 let x=i*step-off,h=32+(Math.cos(i*7.4+k)+1)*base*.09+(1-k)*29;
 for(let j=0;j<h;j+=4){
 let r=Math.min(step*.85,10+Math.sqrt(j)*5+j*.23);
 box(x-r,base-h+j,r*2,5,k?e:d);
 if(j<h*.7)box(x-r+3,base-h+j,5,4,'#ffffff29')
 }
 }
 }
 for(let i=0;i<W/80+3;i++)cloud(i*80-scroll*.4%80-75,base-3+(i%3)*8,1.45,'#ddfcff');
 box(0,base+6,W,H,'#b5eaff')
}
function land(x,y,w,h,seed){
 let [,,,,a,b,d,e]=biomes[theme];
 box(x,y,w,h,ink);box(x+2,y+3,w-4,h-5,d);
 for(let j=14;j<h-6;j+=12)for(let i=5+(j%5);i<w-10;i+=16){
 let v=Math.sin((i+seed)*71+j);box(x+i,y+j+v*3,6,4,e);box(x+i+2,y+j+v*3,4,1,'#ffffff48')
 }
 box(x+1,y+2,w-2,9,b);box(x+1,y+2,w-2,5,a);box(x+2,y+2,w-4,2,'#fffbb38a');
 for(let i=3;i<w-8;i+=8){let v=3+round(2*Math.cos(i+seed));box(x+i,y+9,5,v,b);box(x+i,y+5,4,v,a)}
}
function flowers(x,y,n){
 for(let j=0;j<n;j++){
 let a=x+j*13,b=y-6-Math.sin(j)*3;box(a,b,2,10,'#28765b');box(a-3,b+4,4,2,'#70ce33');box(a-2,b,6,3,j%2?'#ff6581':white);box(a,b-2,2,6,gold)
 }
}
function tree(x,y,s){
 box(x-4*s,y-36*s,8*s,36*s,ink);box(x-2*s,y-36*s,4*s,36*s,'#a85533');
 for(let [a,b,r] of [[-10,-31,13],[10,-32,14],[0,-45,16]]){
 for(let k=0;k<3;k++)oval(x+a*s,y+(b-k*2)*s,(r-k*2)*s,(r-k*2)*s,[ink,biomes[theme][5],biomes[theme][4]][k])
 }
}
const font={S:'11111/10000/10000/11111/00001/00001/11111',K:'10001/10010/10100/11000/10100/10010/10001',Y:'10001/10001/01010/00100/00100/00100/00100',H:'10001/10001/10001/11111/10001/10001/10001',O:'01110/10001/10001/10001/10001/10001/01110',P:'11110/10001/10001/11110/10000/10000/10000'};
function logo(y){
 let s=Math.min(W/44,H/45,12),x=W/2-18*s;
 for(let n=0;n<3;n++)[...'SKYHOP'].forEach((letter,i)=>font[letter].split('/').forEach((row,j)=>[...row].forEach((v,k)=>{
 if(v==='0')return;
 let a=x+(i*6+(i>2?1:0)+k)*s,b=y+j*s,m=round(s*.42);
 if(n===0)box(a-m,b-m,s+2*m,s+3*m,ink);
 else if(n===1)box(a,b+m,s+1,s+1,i>2?'#be4926':'#5989ce');
 else box(a,b,s+1,s+1,i>2?(j===0?'#fff298':j>4?'#ffae22':gold):j>4?'#bbfbff':white)
 })));
 ctx.font='bold '+Math.max(11,round(s*1.6))+'px sans-serif';ctx.textAlign='center';ctx.fillStyle=ink;ctx.fillText('구 름 섬   원 정 대',W/2,y+s*10.9)
}
function splash(){
 theme=0;let y=round(H*(W<H?.68:.64)),s=Math.min(W/240,H/370,1.55);
 scene(y,time*4);if(H>W*1.3){let b=H*.41;tree(18,b,.8);land(-14,b,62,23,2);land(W-46,b+28,72,25,1);flowers(W-41,b+28,3)}tree(W*.11,y,1.7*s);tree(W*.91,y,1.25*s);flowers(W*.13,y,3);flowers(W*.73,y,4);land(-3,y,W+6,H-y+6,3);
 let a=Math.abs(Math.sin(time*2));
 hero(profile.id,W/2-24*s,y-48*s-a*35*s,3*s,false,true,a>.2);
 slime(W*.79,y-18*s,2*s);
 for(let i=-1;i<=1;i++)coin(W/2+i*50*s,y-(i?79:94)*s+Math.sin(time*3+i)*2,2*s);
 logo(H*(W<H?.155:.067))
}
