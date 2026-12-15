// Each score has a tempo, tonic, chord roots and an eighth-note motif.
const scores=[
 [118,60,[0,4,5,3],'0246421-4201243-'],
 [124,62,[0,3,1,4],'0424-6512402-432'],
 [132,65,[5,3,0,4],'420-2464564-2102'],
 [125,57,[0,5,3,4],'024-654232-14542'],
 [130,60,[3,4,2,5],'642042-1354-2104'],
 [138,62,[0,2,3,4],'0464542-01312464'],
 [132,59,[0,5,2,6],'4202456-5310421-'],
 [138,60,[0,3,6,4],'024634524021-464'],
 [144,62,[0,6,5,4],'6542-02431546420'],
 [136,55,[0,5,3,6],'0402465420642314'],
 [144,57,[0,6,3,4],'0420546240645321'],
 [152,59,[0,5,6,4],'0246465421346542']
];
let band,track=0,beat=0,due=0;
function stopBand(){
 if(band){let old=band;old.gain.setTargetAtTime(0,audio.currentTime,.02);setTimeout(()=>old.disconnect(),180)}
 band=null;track=0
}
function synth(note,t,length,type,volume,drop=1){
 const osc=audio.createOscillator(),gain=audio.createGain(),hz=440*2**((note-69)/12);
 osc.type=type;osc.frequency.value=hz;
 if(drop!==1)osc.frequency.exponentialRampToValueAtTime(hz*drop,t+length);
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+.009);
 gain.gain.exponentialRampToValueAtTime(.0001,t+length);
 osc.connect(gain);gain.connect(band);osc.start(t);osc.stop(t+length+.01)
}
function music(){
 if(!audio||audio.state!=='running'||!profile.music||document.hidden||mode!=='play'){if(band)stopBand();return}
 if(track!==stage){
 stopBand();band=audio.createGain();band.gain.value=.65;band.connect(audio.destination);
 track=stage;beat=0;due=audio.currentTime+.025
 }
 let [tempo,root,chords,melody]=scores[track-1],dur=30/tempo,epic=track>=10;
 let scale=track>=7?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11];
 const pitch=n=>root+scale[n%7]+12*Math.floor(n/7);
 due=Math.max(audio.currentTime,due);
 while(due<audio.currentTime+.14){
 let j=beat%8,bar=Math.floor(beat/8),chord=chords[bar%4],m=melody[beat%16];
 if(m!=='-'){
 let n=pitch(chord+(+m)+(bar%8>=4&&j>4?2:0));
 synth(n,due,dur*1.55,epic?'sawtooth':'square',epic?.042:.036);
 synth(n+12,due+dur*.72,dur,'sine',.024)
 }
 if(!(j%2)||j===7)synth(pitch(chord+(j===4?4:0))-24,due,dur*2.1,'triangle',.15);
 if(j===0||j===4||j===3&&track>4)synth(48,due,.16,'sine',.19,.25);
 if(j===2||j===6)synth(62,due,.115,'triangle',.093,.35);
 if(j%2||epic)synth(101,due,.048,'square',.009,.62);
 if(epic&&j%4===0)for(let k of [0,2,4])synth(pitch(chord+k)-12,due,dur*5,'sawtooth',.024);
 if(track>=7&&j%2)synth(pitch(chord+(j%3)*2),due,dur*.9,'triangle',.065);
 beat=(beat+1)%64;due+=dur
 }
}
setInterval(music,45);

