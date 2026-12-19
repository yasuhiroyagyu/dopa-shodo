// ドパ書道 — 本体スクリプト
{
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d'),paper=$('paper'),fx=$('fx'),fc=fx.getContext('2d');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

const RAR={N:{w:42,m:1,c:'#9aa0a6'},R:{w:30,m:1.1,c:'#2f80ff'},SR:{w:18,m:1.25,c:'#a64dff'},SSR:{w:8,m:1.45,c:'#ffb800'},UR:{w:2,m:1.8,c:''},'題目':{w:5,m:1.8,c:''}};
const ODAI={N:['一','山','川','火','木','人','心'],R:['推し','神','爆','光','祭','夢'],SR:['優勝','天才','脳汁','無敵','爆速'],SSR:['覚醒','ドーパミン','限界突破'],UR:['全部盛り','一生青春'],'題目':['南無妙法蓮華経']};
const DMC=['髭が光のように四方へ伸びている。','七字に気が通っている。','太鼓の音が聞こえてきそうだ。','筆に迷いがない。','心をこめた題目は、それだけで尊い。'];
const WORDS=[['いいね','ナイス','それな','よき'],['えぐ!','神筆!','天才か?','脳汁!','うまっ!'],['優勝!!','覚醒!!!','ドパドパ!!','限界突破!!','伝説!!']];
const CMT={'神':['筆を置いて泣いた。','これは美術館行き。','もはや書が君を書いている。'],'SSS':['墨汁が喜んでる。','とめ、はね、はらい、ドパ。全部ある。','半紙が光って見える。'],'SS':['勢いがえぐい。','あと一押しで神域。','その一画、脳に直接くる。'],'S':['普通にうまい。ずるい。','線に推しへの愛がある。','いい余白、いい人生。'],'A':['伸びしろしかない。','次の一枚で化ける。','筆、楽しんでるね。'],'B':['まず書いたのがえらい。','墨をもっと浴びよう。','ここからが本番。']};
const RANKS=['B','A','S','SS','SSS','神'];
const pick=a=>a[Math.random()*a.length|0];

let W=0,H=0,DPR=1,strokes=[],cur=null,last=null,mode='sumi',hue=0;
let score=0,shown=0,combo=0,maxCombo=0,lastEnd=0,dopa=0,fever=0,feverCount=0,best=0,plays=0;
let strokeGain=0,speedSum=0,speedN=0,soundOn=true,ac=null,master=null,brushG=null,brushF=null,volI=0,lastInk=1,odai={r:'SR',t:'優勝'},parts=[],works=[],rolling=false;

/* ---------- sound ---------- */
const VOLS=[['大',2.2],['特大',3.6],['OFF',0]];
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let outEl=null;
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
function unlock(){
  if(ac&&ac.state!=='running')ac.resume().catch(()=>{});
  if(outEl&&outEl.paused)outEl.play().catch(()=>{});
}
function audio(){unlock();if(ac)return;try{
  ac=new(window.AudioContext||window.webkitAudioContext)();
  if(ac.state!=='running')ac.resume().catch(()=>{});
  {const z=ac.createBuffer(1,1,22050),zs=ac.createBufferSource();zs.buffer=z;zs.connect(ac.destination);zs.start(0)}
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=6;comp.attack.value=.003;
  master=ac.createGain();master.gain.value=VOLS[volI][1];master.connect(comp);
  // iPhone: Web Audioはマナーモードやiframeで無音になることがあるので、<audio>要素経由で鳴らす
  let routed=false;
  if(isIOS&&ac.createMediaStreamDestination){try{
    const dest=ac.createMediaStreamDestination();comp.connect(dest);
    outEl=document.createElement('audio');outEl.setAttribute('playsinline','');outEl.autoplay=true;outEl.srcObject=dest.stream;document.body.appendChild(outEl);routed=true;
    outEl.play().catch(()=>{try{comp.disconnect(dest)}catch(e){}comp.connect(ac.destination);outEl.remove();outEl=null});
  }catch(e){routed=false}}
  if(!routed)comp.connect(ac.destination);
  const len=ac.sampleRate*2|0,b=ac.createBuffer(1,len,ac.sampleRate),d=b.getChannelData(0);let l=0;
  for(let i=0;i<len;i++){const w=Math.random()*2-1;l=(l+.05*w)/1.05;d[i]=w*.45+l*3.2}
  const src=ac.createBufferSource();src.buffer=b;src.loop=true;brushF=ac.createBiquadFilter();brushF.type='bandpass';brushF.Q.value=.9;brushF.frequency.value=900;
  brushG=ac.createGain();brushG.gain.value=0;src.connect(brushF).connect(brushG).connect(master);src.start();
}catch(e){ac=null}}
const soundLive=()=>ac&&ac.state==='running'&&(!outEl||!outEl.paused);
function brushSound(sp,ink){if(!brushG||!soundOn)return;const t=ac.currentTime;brushG.gain.setTargetAtTime(Math.min(1.1,.25+sp*.35),t,.03);brushF.frequency.setTargetAtTime(450+sp*1300+(1-ink)*2200,t,.04);brushF.Q.setTargetAtTime(ink<.4?2.5:.9,t,.05)}
function brushStop(){if(brushG)brushG.gain.setTargetAtTime(0,ac.currentTime,.06)}
function tone(f,d=.08,type='square',v=.05,to=0,delay=0){
  if(!soundOn||!ac)return;
  try{const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g).connect(master);o.start(t);o.stop(t+d+.03)}catch(e){}
}
const chord=(base,n=4,step=.07)=>{for(let i=0;i<n;i++)tone(base*[1,1.26,1.5,2,2.52,3][i%6],.18,'square',.045,0,i*step)};

['touchend','click','pointerup','keydown'].forEach(t=>addEventListener(t,()=>{if(soundOn)audio()},{capture:true,passive:true}));

/* ---------- canvas ---------- */
function resize(){
  DPR=Math.min(devicePixelRatio||1,2);W=paper.clientWidth;H=paper.clientHeight;if(!W||!H)return;
  cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);redraw();
  fx.width=Math.round(innerWidth*DPR);fx.height=Math.round(innerHeight*DPR);fc.setTransform(DPR,0,0,DPR,0,0);
  fitGuide();
}
function fitGuide(){const g=$('guide'),n=[...odai.t].length;g.style.fontSize=Math.min(H*.86/n,W*.78)+'px'}
function dab(x,y,r,c,glow,cx=ctx){
  if(glow){cx.globalAlpha=.18;cx.fillStyle=c;cx.beginPath();cx.arc(x,y,r*1.9,0,7);cx.fill();cx.globalAlpha=1}
  cx.fillStyle=c;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
}
const hh=a=>{a=Math.sin(a)*43758.5453;return a-Math.floor(a)};
function seg(a,b,cx=ctx,S=W){
  const ax=a.x*S,ay=a.y*S,bx=b.x*S,by=b.y*S,d=Math.hypot(bx-ax,by-ay),ra=a.r*S,rb=b.r*S;
  const n=Math.max(1,Math.ceil(d/Math.max(.6,Math.min(ra,rb)*.35))),ink=b.k??1,dry=ink<.4?(.4-ink)/.4:0,nx=d?-(by-ay)/d:0,ny=d?(bx-ax)/d:1;
  for(let i=1;i<=n;i++){const k=i/n,x=ax+(bx-ax)*k,y=ay+(by-ay)*k,r=ra+(rb-ra)*k;
    if(!dry){dab(x,y,r,b.c,b.g&&i%3===0,cx);continue}
    for(let j=0;j<8;j++){if(hh(j*78.233+(b.s||0))*.75+hh(i*12.9898+j*4.1+b.x*997)*.3<dry*.9)continue;const o=(j/7-.5)*1.8*r;dab(x+nx*o,y+ny*o,r*.28,b.c,false,cx)}
  }
}
function drawStroke(s,cx=ctx,S=W){const p=s.pts;if(!p.length)return;dab(p[0].x*S,p[0].y*S,p[0].r*S*1.15,p[0].c,false,cx);for(let i=1;i<p.length;i++)seg(p[i-1],p[i],cx,S);if(s.hige)drawHige(s.hige,cx,S)}
function redraw(){ctx.clearRect(0,0,W,H);for(const s of strokes)drawStroke(s)}
function inkColor(){
  if(fever){hue=(hue+7)%360;return`hsl(${hue} 100% 50%)`}
  if(mode==='game'){hue=(hue+4)%360;return`hsl(${hue} 100% 48%)`}
  if(mode==='hige')return '#101010';
  if(mode==='gold')return pick(['#c8961a','#d9a92a','#b8860b','#e6b93a']);
  return '#141414';
}

/* ---------- 髭題目 + 団扇太鼓 ---------- */
const zen=()=>mode==='hige'||odai.r==='題目';
const bk=()=>zen()?'p':mode==='gold'?'g':'s';
function makeHige(s){
  const p=s.pts,n=p.length;if(n<3)return[];
  const a=p[n-1],b=p[Math.max(0,n-5)],base=Math.atan2(a.y-b.y,a.x-b.x),cnt=3+Math.min(3,Math.round((s.sp||0)*1.5)),out=[];
  for(let k=0;k<cnt;k++)out.push({x:a.x,y:a.y,a:base+(k-(cnt-1)/2)*.17+(Math.random()-.5)*.08,len:.1+Math.min(s.sp||0,3)*.04+Math.random()*.08,r:Math.max(a.r*.6,.006),c:a.c,bend:(Math.random()-.5)*.7});
  return out;
}
function drawHige(h,cx=ctx,S=W){
  for(const w of h){const n=Math.max(10,Math.ceil(w.len*S/1.2));
    for(let i=0;i<=n;i++){const k=i/n,ang=w.a+w.bend*k,d=w.len*S*k;
      if(k>.55&&((i*7919)%10)/10<k*.45)continue;
      dab(w.x*S+Math.cos(ang)*d,w.y*S+Math.sin(ang)*d,w.r*S*Math.pow(1-k,1.3)+.4*S/W,w.c,false,cx)}}
}
function drum(v=.4,delay=0){
  if(!soundOn||!ac)return;
  try{const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(46,t+.28);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.38);o.connect(g).connect(master);o.start(t);o.stop(t+.42);
  tone(1800,.03,'square',.02,300,delay)}catch(e){}
}
const BEAT=[1,1,2,1];
function taiko(c){const h=BEAT[(c-1)%4];drum(.42);if(h===2)drum(.34,.15);return h===2?'ドドン!':'ドン!'}
function daimokuRoll(){[0,.3,.6,.75,1.05,1.35,1.5].forEach((d,i)=>drum(i===6?.5:.4,d))}

/* ---------- fx ---------- */
function burst(x,y,n,kind,spread=5){
  if(RM)n=Math.min(n,4);
  for(let i=0;i<n&&parts.length<500;i++){
    const a=Math.random()*Math.PI*2,s=Math.random()*spread+1;
    parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(kind==='c'?4:1),life:kind==='c'?90:kind==='p'?70:36,max:kind==='c'?90:kind==='p'?70:36,k:kind,
      s:kind==='c'?6+Math.random()*7:3+Math.random()*6,rot:Math.random()*6,vr:(Math.random()-.5)*.4,
      c:pick(kind==='p'?['#ffb3cf','#ff7fb0','#fff0f6','#ffd34d']:kind==='g'?['#ffd34d','#fff3a0','#ffb800']:['#ff2e88','#ffe600','#00e5ff','#7a2bff','#ffffff','#39ff6a'])});
  }
}
function confetti(n){for(let i=0;i<6;i++)burst(innerWidth*(.1+.16*i),innerHeight*.35,n/6|0,'c',11)}
function pop(x,y,text,cls){
  const d=document.createElement('div');d.className='pp '+cls;d.textContent=text;
  d.style.left=Math.max(40,Math.min(innerWidth-40,x))+'px';d.style.top=y+'px';
  $('pops').appendChild(d);setTimeout(()=>d.remove(),950);
}
function shake(){if(RM)return;const m=$('main');m.classList.remove('shake');void m.offsetWidth;m.classList.add('shake')}

/* ---------- drawing input ---------- */
function pos(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/W,y:(e.clientY-r.top)/W}}
cv.addEventListener('pointerdown',e=>{
  if(rolling)return;audio();cv.setPointerCapture(e.pointerId);
  const p=pos(e),r0=.03,seed=Math.random()*100;cur={m:mode,ink:1,seed,pts:[{x:p.x,y:p.y,r:r0,c:inkColor(),g:!!fever,k:1,s:seed}]};strokes.push(cur);
  last={x:p.x,y:p.y,t:performance.now(),r:r0};strokeGain=0;speedSum=0;speedN=0;
  dab(p.x*W,p.y*W,r0*W*1.15,cur.pts[0].c);tone(180,.08,'triangle',.12,90);
  if(lastInk<.3){pop(e.clientX,e.clientY-30,'墨つぎ','word');tone(1200,.18,'sine',.12,420)}
  $('inkbar').style.height='100%';
});
cv.addEventListener('pointermove',e=>{
  if(!cur)return;
  let evs=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!evs.length)evs=[e];
  for(const ev of evs){
    const p=pos(ev),t=performance.now(),dpx=Math.hypot(p.x-last.x,p.y-last.y)*W;
    if(dpx<1.5)continue;
    const dt=Math.max(4,t-last.t),sp=Math.min(4,dpx/dt);
    let target=.034*(1.2-sp*.3);
    if(ev.pointerType==='pen'&&ev.pressure>0)target=.008+ev.pressure*.04;
    target=Math.max(.006,Math.min(.042,target));
    cur.ink=Math.max(0,cur.ink-dpx/(W*1.5)*(1+sp*.3));
    const r=last.r*.75+target*.25*(.75+cur.ink*.25),pt={x:p.x,y:p.y,r,c:inkColor(),g:!!fever,k:cur.ink,s:cur.seed};
    brushSound(sp,cur.ink);
    seg(cur.pts[cur.pts.length-1],pt);cur.pts.push(pt);
    const mult=(fever?2:1)*(1+combo*.25)*(gold>0?3:1),g=dpx*(1+sp)*mult*10;
    strokeGain+=g;speedSum+=sp;speedN++;
    if(!fever)dopa=Math.min(100,dopa+g*.0038);
    trail.push({x:ev.clientX,y:ev.clientY,t,h:hue});
    if(Math.random()<.25+sp*.15)burst(ev.clientX,ev.clientY,fever?3:1,bk(),3+sp*2);
    if(Math.random()<.08)tone(300+Math.min(strokeGain,3000)*.25,.05,'square',.05);
    last={x:p.x,y:p.y,t,r};
  }
  $('inkbar').style.height=Math.round(cur.ink*100)+'%';
  if(dopa>=100&&!fever)startFever();
});
function endStroke(e){
  if(!cur)return;
  const now=performance.now(),gain=Math.round(strokeGain);
  if(cur.pts.length<2&&gain<5){/* tap = dot */}
  combo=(now-lastEnd<2500)?combo+1:1;lastEnd=now;maxCombo=Math.max(maxCombo,combo);
  cur.sp=speedN?speedSum/speedN:0;cur.gain=gain;
  if(cur.m==='hige'){cur.hige=makeHige(cur);drawHige(cur.hige)}
  brushStop();lastInk=cur.ink;
  const hihaku=cur.ink<.25&&cur.pts.length>8;
  const pts=Math.round(Math.max(10,gain)*(hihaku?1.3:1));score+=pts;
  if(hihaku){achieve('hihaku')}if(hihaku)setTimeout(()=>pop(e.clientX,e.clientY-90,'飛白!かすれ美 ×1.3','word'),220);
  const tier=pts>25000?2:pts>9000?1:0;
  hypeUp(e,tier,pts);
  pop(e.clientX,e.clientY-10,'+'+pts.toLocaleString(),'pts');
  if(zen()){const w=taiko(combo);setTimeout(()=>pop(e.clientX,e.clientY-50,w,'word'),60)}
  else if(tier||combo%5===0)setTimeout(()=>pop(e.clientX,e.clientY-50,pick(WORDS[tier]),tier===2?'huge':'word'),120);
  burst(e.clientX,e.clientY,8+tier*14,bk(),4+tier*3);
  if(!zen())tone(520+combo*40,.14,'square',.1,900+combo*60);
  if(tier>=1)shake();
  const cb=$('combo');cb.textContent=combo+' COMBO';cb.classList.toggle('on',combo>1);cb.classList.remove('bump');void cb.offsetWidth;cb.classList.add('bump');
  $('maxc').textContent=maxCombo;
  cur=null;
}
cv.addEventListener('pointerup',endStroke);
cv.addEventListener('pointercancel',endStroke);

function startFever(){
  fever=performance.now()+8000;feverCount++;dopa=0;nextBeat=ac?ac.currentTime+.05:0;achieve('fever');$('ftag').textContent=zen()?'光明!!':'FEVER!!';document.body.classList.add('fever');
  const f=$('ftag');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');
  chord(523,6,.06);confetti(60);shake();
}

/* ---------- DOPA ENGINE ---------- */
let trail=[],lv=1,gold=0,nextBeat=0,beatN=0;const got={};
const HYPE=[['ナイス!','いいね!!','うまっ!','それな!!'],['GREAT!!','えぐい!!','天才か!?','脳汁!!!'],['PERFECT!!!','神!!!!','限界突破!!!','優勝!!!!']];
const ACH={first:'はじめての一画',c5:'5コンボ達成',c10:'10コンボの鬼',fever:'はじめてのFEVER',jack:'大当たりを引いた',lv5:'Lv.5 到達',m100k:'10万ドパ突破',m1m:'100万ドパ突破',god:'「神」ランク獲得',hihaku:'飛白の使い手'};
function achieve(id){if(got[id]||!ACH[id])return;got[id]=1;const d=document.createElement('div');d.className='toast';d.innerHTML='<b>実績解除!</b>';d.append(ACH[id]);const ts=$('toasts');ts.appendChild(d);while(ts.children.length>2)ts.firstChild.remove();tone(988,.1,'square',.08);tone(1319,.2,'square',.08,0,.1);setTimeout(()=>d.remove(),2600)}
function flashScreen(c,a=1){const f=$('flashc');f.style.background=c;f.style.opacity='';f.classList.remove('go');void f.offsetWidth;f.style.animationDuration=(.18+a*.15)+'s';f.classList.add('go')}
function hype(text,size){const h=$('hype');h.textContent=text;h.style.fontSize=size;h.classList.remove('go');void h.offsetWidth;h.classList.add('go')}
function hypeUp(e,tier,pts){
  flashScreen(pick(['#ff2e88','#ffe600','#00e5ff','#7a2bff']),tier);
  paper.classList.remove('thump');void paper.offsetWidth;paper.classList.add('thump');
  if(!zen())hype(pick(HYPE[tier]),['clamp(40px,9vw,80px)','clamp(56px,13vw,120px)','clamp(70px,17vw,160px)'][tier]);
  burst(e.clientX,e.clientY,20+tier*30,'c',6+tier*4);
  if(tier===2){confetti(80);chord(784,5,.05)}
  achieve('first');if(combo>=5)achieve('c5');if(combo>=10)achieve('c10');
  if(gold>0)gold--;
  if(Math.random()<(fever?.22:.12))setTimeout(jackpot,350);
}
function jackpot(){
  if(rolling||!$('slot').hidden)return;
  const sl=$('slot'),reels=[...sl.querySelectorAll('b')],SY=['7','墨','神','⚡','ド'],big=Math.random()<.25,fin=big?'神':'7';
  sl.hidden=false;$('slotTxt').textContent='ボーナスチャンス!';let i=0;
  const spin=()=>{
    reels.forEach((r,k)=>{if(i<8+k*4)r.textContent=pick(SY);else r.textContent=fin});tone(600+i*20,.04,'square',.06);
    if(i++<16)return setTimeout(spin,55);
    const bonus=big?300000:77777;score+=bonus;achieve('jack');
    $('slotTxt').textContent=(big?'超大当たり!! +':'大当たり!! +')+bonus.toLocaleString();
    if(big){gold=5;setTimeout(()=>hype('金の筆 降臨!! ×3','clamp(40px,9vw,84px)'),700)}
    chord(523,6,.06);chord(1047,6,.06);flashScreen('#ffe600',2);confetti(big?220:140);shake();
    for(let k=0;k<6;k++)setTimeout(()=>burst(innerWidth*Math.random(),innerHeight*.2,30,'g',9),k*120);
    setTimeout(()=>sl.hidden=true,1500);
  };spin();
}
function checkLevel(){
  const need=lv=>Math.round(20000*Math.pow(lv,1.35));
  while(score>=need(lv)){lv++;$('lv').textContent='Lv.'+lv;hype('LEVEL UP!! Lv.'+lv,'clamp(44px,10vw,96px)');chord(659,6,.05);confetti(90);flashScreen('#00e5ff',2);if(lv>=5)achieve('lv5')}
  if(score>=1e5)achieve('m100k');if(score>=1e6)achieve('m1m');
}
function beat(){
  if(!ac||!soundOn||!fever)return;
  while(nextBeat<ac.currentTime+.12){
    const d=nextBeat-ac.currentTime;
    if(beatN%2===0)drum(.55,Math.max(0,d));
    tone(beatN%2?7000:9000,.03,'square',.03,0,Math.max(0,d+.125));
    tone([262,330,392,523,392,330,294,349][beatN%8],.12,'sawtooth',.06,0,Math.max(0,d));
    nextBeat+=.25;beatN++;
  }
}
function drawTrail(t){
  trail=trail.filter(p=>t-p.t<380);if(trail.length<2)return;
  fc.globalCompositeOperation='lighter';fc.lineCap='round';
  for(let i=1;i<trail.length;i++){const a=trail[i-1],b=trail[i],k=1-(t-b.t)/380;
    fc.strokeStyle=`hsla(${(b.h+i*6)%360},100%,60%,${k*.35})`;fc.lineWidth=26*k;fc.beginPath();fc.moveTo(a.x,a.y);fc.lineTo(b.x,b.y);fc.stroke();
    fc.strokeStyle=`hsla(${(b.h+i*6)%360},100%,85%,${k})`;fc.lineWidth=7*k;fc.stroke()}
  fc.globalCompositeOperation='source-over';
}

/* ---------- loop ---------- */
function loop(t){
  shown+=(score-shown)*.16;if(Math.abs(score-shown)<1)shown=score;
  $('score').textContent=Math.round(shown).toLocaleString();$('brain').textContent=(shown/2000).toFixed(1);$('mul').textContent=((fever?2:1)*(1+combo*.25)*(gold>0?3:1)).toFixed(1);
  if(!cur)hue=(hue+2)%360;checkLevel();beat();
  if((t|0)%20<17){const need=soundOn&&!inRoom&&!soundLive();if($('sndPill').hidden===need)$('sndPill').hidden=!need}
  if(fever&&t>fever){fever=0;document.body.classList.remove('fever')}
  if(!fever&&!cur)dopa=Math.max(0,dopa-.03);
  const m=fever?(fever-t)/80:dopa;
  $('meter').style.width=m+'%';$('dopaTxt').textContent=fever?'FEVER!!':Math.round(dopa)+'%';
  if(combo&&t-lastEnd>2500&&!cur){combo=0;$('combo').classList.remove('on')}
  fc.clearRect(0,0,innerWidth,innerHeight);
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i];p.x+=p.vx;p.y+=p.vy;p.vy+=p.k==='c'?.18:p.k==='p'?.05:.12;p.vx*=.98;p.rot+=p.vr;p.life--;
    if(p.life<=0){parts.splice(i,1);continue}
    fc.globalAlpha=Math.min(1,p.life/p.max*1.6);fc.fillStyle=p.c;fc.save();fc.translate(p.x,p.y);fc.rotate(p.rot);
    if(p.k==='c')fc.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);
    else if(p.k==='p'){fc.beginPath();fc.ellipse(0,0,p.s,p.s*.45,0,0,7);fc.fill()}
    else{const s=p.s;fc.beginPath();fc.moveTo(0,-s);fc.lineTo(s*.28,0);fc.lineTo(0,s);fc.lineTo(-s*.28,0);fc.closePath();fc.moveTo(-s,0);fc.lineTo(0,s*.28);fc.lineTo(s,0);fc.lineTo(0,-s*.28);fc.closePath();fc.fill()}
    fc.restore();
  }
  fc.globalAlpha=1;drawTrail(t);
  requestAnimationFrame(loop);
}

/* ---------- odai gacha ---------- */
function setOdai(o){
  odai=o;$('odaiTxt').textContent=o.t;$('guide').textContent=o.t;
  paper.classList.toggle('dm',o.r==='題目');const r=$('odaiRar');r.textContent=o.r;r.className='rar '+(o.r==='題目'?'DM':o.r);r.style.background=RAR[o.r].c||'';fitGuide();
}
function rollRar(){let x=Math.random()*Object.values(RAR).reduce((a,r)=>a+r.w,0);for(const k in RAR){x-=RAR[k].w;if(x<0)return k}return 'N'}
function gacha(cb){
  if(rolling)return;audio();rolling=true;
  const final=(()=>{const r=rollRar();return{r,t:pick(ODAI[r])}})(),all=Object.entries(ODAI).flatMap(([r,a])=>a.map(t=>({r,t})));
  let i=0;const n=RM?1:14;
  const step=()=>{
    if(i<n){setOdai(pick(all));tone(700+i*30,.03,'square',.03);i++;setTimeout(step,40+i*i*1.6);return}
    setOdai(final);rolling=false;
    const b=$('odaiTxt').getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
    if(final.r==='題目'){daimokuRoll();burst(x,y,60,'p',9);confetti(60);pop(x,y+40,'題目!!','huge')}
    else if(final.r==='SSR'||final.r==='UR'){chord(659,6,.07);confetti(final.r==='UR'?120:70);pop(x,y+40,final.r+'確定!!','huge');shake()}
    else if(final.r==='SR'){chord(587,4);burst(x,y,24,'s',7);pop(x,y+40,'SR!','word')}
    else{tone(880,.15,'triangle',.05);burst(x,y,10,'s',5)}
    cb&&cb();
  };step();
}

/* ---------- judge ---------- */
function judge(){
  if(rolling)return;audio();
  if(!strokes.length){const b=$('submit').getBoundingClientRect();pop(b.left+b.width/2,b.top,'まず書こう!','word');shake();return}
  const n=strokes.length,data=ctx.getImageData(0,0,cv.width,cv.height).data;
  let ink=0,tot=0;for(let i=3;i<data.length;i+=64){tot++;if(data[i]>40)ink++}
  const cov=ink/tot,avgSp=strokes.reduce((a,s)=>a+(s.sp||0),0)/n;
  const sc={'勢い':Math.min(100,Math.round(25+avgSp*45)),'余白の美':Math.max(5,Math.round(100-Math.abs(cov-.2)*330)),'ドパ値':Math.min(100,maxCombo*11+feverCount*30+10),'画数':Math.min(100,15+n*10)};
  const luck=Math.random()*18,mul=RAR[odai.r].m;
  const raw=(sc['勢い']*.3+sc['余白の美']*.3+sc['ドパ値']*.25+sc['画数']*.15+luck)*mul;
  const rank=raw>=95?'神':raw>=82?'SSS':raw>=70?'SS':raw>=58?'S':raw>=45?'A':'B';
  const bonus=Math.round(raw*raw*60);
  // thumbnail
  const tc=document.createElement('canvas');tc.width=300;tc.height=400;const tx=tc.getContext('2d');
  tx.fillStyle='#fffdf4';tx.fillRect(0,0,300,400);tx.drawImage(cv,0,0,300,400);
  const url=tc.toDataURL('image/jpeg',.8);
  $('resImg').src=url;$('cmt').textContent='';$('hanko').classList.remove('go');
  const rows=[...Object.entries(sc),['レア倍率',null]];
  $('brk').innerHTML=rows.map(([k,v])=>`<li><span>${k}</span><span class="bar"><div data-w="${v??Math.round((mul-1)/.8*100)}"></div></span><span>${v??'×'+mul}</span></li>`).join('');
  $('ov').hidden=false;$('again').focus();
  const rk=$('rank');rk.className='rank';
  let i=0;const n2=RM?1:18;rolling=true;
  const spin=()=>{
    if(i<n2){rk.textContent=RANKS[i%RANKS.length];tone(400+i*25,.04,'square',.03);i++;setTimeout(spin,35+i*i*1.3);return}
    rolling=false;rk.textContent=rank;rk.classList.add('land');if(rank==='神'){rk.classList.add('god');achieve('god')}flashScreen(top0(rank),2);
    document.querySelectorAll('#brk .bar div').forEach(d=>d.style.width=d.dataset.w+'%');
    setTimeout(()=>{$('hanko').classList.add('go');tone(120,.2,'sawtooth',.08,60)},300);
    $('cmt').textContent=odai.r==='題目'?pick(DMC):pick(CMT[rank]);if(zen()){daimokuRoll();burst(innerWidth/2,innerHeight/2,50,'p',10)}
    const top=RANKS.indexOf(rank);
    if(top>=3){chord(523,6,.07);confetti(top>=5?260:top>=4?180:120);shake();hype(rank==='神'?'神 降 臨':rank+'!!!','clamp(60px,15vw,150px)')}else{chord(440,4,.08);confetti(70)}
    score+=bonus;const rb=rk.getBoundingClientRect();pop(rb.left+rb.width/2,rb.bottom,'審査ボーナス +'+bonus.toLocaleString(),'pts');
    plays++;best=Math.max(best,score);$('best').textContent=best.toLocaleString();
    const img=new Image();img.src=url;works.unshift({url,rank,img,rp:makeReplay(strokes)});works.length=Math.min(works.length,8);renderGal();
  };spin();
}
function top0(r){return r==='神'?'#ffffff':r.startsWith('S')?'#ffe600':'#00e5ff'}
function renderGal(){
  $('galEmpty').hidden=works.length>0;
  $('gal').innerHTML=works.map(w=>`<figure><img src="${w.url}" alt="作品 ランク${w.rank}"><figcaption>${w.rank}</figcaption></figure>`).join('');
}
function fresh(){strokes=[];redraw();combo=0;maxCombo=0;feverCount=0;$('maxc').textContent=0;$('combo').classList.remove('on');$('ov').hidden=true}

/* ---------- controls ---------- */
['sumi','game','gold','hige'].forEach(m=>$('m-'+m).addEventListener('click',()=>{
  mode=m;['sumi','game','gold','hige'].forEach(k=>$('m-'+k).setAttribute('aria-pressed',k===m));audio();tone(660,.06,'triangle',.05);
}));
$('tGuide').addEventListener('click',e=>{const g=$('guide');g.classList.toggle('off');e.currentTarget.setAttribute('aria-pressed',!g.classList.contains('off'))});
$('tUndo').addEventListener('click',()=>{if(strokes.pop()){redraw();audio();tone(300,.08,'triangle',.05,150)}});
$('tClear').addEventListener('click',()=>{if(!strokes.length)return;strokes=[];redraw();audio();tone(200,.25,'sawtooth',.05,50)});
$('submit').addEventListener('click',judge);
$('sndPill').addEventListener('click',()=>{audio();setTimeout(()=>{drum(.5);chord(523,4)},60)});
$('tInfo').addEventListener('click',()=>{$('info').hidden=false;$('infoClose').focus()});
$('infoClose').addEventListener('click',()=>$('info').hidden=true);
$('info').addEventListener('click',e=>{if(e.target.id==='info')$('info').hidden=true});
function swipeUp(el,fn){let y0=null;el.addEventListener('pointerdown',e=>{y0=e.clientY});el.addEventListener('pointerup',e=>{if(y0!==null&&y0-e.clientY>45)fn();y0=null});
  el.addEventListener('touchstart',e=>{y0=e.touches[0].clientY},{passive:true});el.addEventListener('touchend',e=>{const y=e.changedTouches[0].clientY;if(y0!==null&&y0-y>45)fn();y0=null})}
swipeUp($('bottom'),()=>{if(rolling)return;strokes=[];redraw();gacha();hype('NEXT ▶','clamp(44px,12vw,80px)')});
swipeUp($('ov'),()=>{if(!rolling)$('again').click()});
$('tDaimoku').addEventListener('click',()=>{if(rolling)return;audio();setOdai({r:'題目',t:'南無妙法蓮華経'});$('m-hige').click();daimokuRoll();const b=paper.getBoundingClientRect();burst(b.left+b.width/2,b.top+b.height/3,40,'p',8)});
$('gacha').addEventListener('click',()=>gacha());
$('snd').addEventListener('click',e=>{audio();volI=(volI+1)%VOLS.length;soundOn=VOLS[volI][1]>0;if(master)master.gain.value=VOLS[volI][1];$('sndL').textContent=VOLS[volI][0];e.currentTarget.setAttribute('aria-pressed',soundOn);if(soundOn){tone(880,.1);drum(.4)}else brushStop()});
$('again').addEventListener('click',()=>{if(rolling)return;fresh();gacha()});
$('keep').addEventListener('click',()=>{if(rolling)return;fresh()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('info').hidden){$('info').hidden=true;return}if(e.key==='Escape'){if(!$('ov').hidden){if(!rolling)fresh()}else if(!inRoom)leave()}if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();$('tUndo').click()}});
new ResizeObserver(resize).observe(paper);
addEventListener('resize',resize);

/* ---------- room: TV tower ---------- */
const room=$('room'),wall=$('wall'),app=$('app'),crt=$('crt'),exitB=$('exit');
let inRoom=true,busy=false,zoomT='',lastRoom=0;
const GLY=['ドパ','書','蓮','墨','優勝','妙法','覚醒','爆'],BARS=['#c0c0c0','#c0c000','#00c0c0','#00c000','#c000c0','#c00000','#0000c0'];
const TVS=[...room.querySelectorAll('.tv')].map((el,i)=>{const c=el.querySelector('canvas'),big=el.classList.contains('big');c.width=big?200:72;c.height=big?150:54;return{el,c,x:c.getContext('2d'),big,ph:i*1.37,g:GLY[i%GLY.length],im:null}});
function hiss(d=.3,v=.06){if(!soundOn||!ac)return;try{const b=ac.createBuffer(1,ac.sampleRate*d|0,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);s.connect(g).connect(master);s.start()}catch(e){}}
function noise(t){const w=t.c.width,h=t.c.height;if(!t.im)t.im=t.x.createImageData(w,h);const d=t.im.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*255|0;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}t.x.putImageData(t.im,0,0)}
function bars(t,time){const x=t.x,w=t.c.width,h=t.c.height;BARS.forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*w/7,0,w/7+1,h*.75)});x.fillStyle='#111';x.fillRect(0,h*.75,w,h*.25);x.fillStyle='#fff';x.fillRect(w*.08,h*.8,w*.22,h*.14);const y=(time/14+t.ph*40)%(h*1.6)-h*.3;x.fillStyle='#0006';x.fillRect(0,y,w,h*.16)}
function txt(x,s,fs,cx,cy,fill,align='center'){x.font=fs+'px "Dela Gothic One",sans-serif';x.textAlign=align;x.textBaseline='middle';x.lineWidth=fs*.16;x.strokeStyle='#111';x.strokeText(s,cx,cy);x.fillStyle=fill;x.fillText(s,cx,cy)}
function glyph(t,time){const x=t.x,w=t.c.width,h=t.c.height,hue=(time/18+t.ph*60)%360;x.fillStyle=`hsl(${hue} 90% 45%)`;x.fillRect(0,0,w,h);txt(x,t.g,h*(t.g.length>1?.42:.68),w/2+(Math.random()-.5)*2,h/2,'#fff')}
function makeReplay(ss){
  const c=document.createElement('canvas');c.width=150;c.height=200;const cx=c.getContext('2d'),copy=JSON.parse(JSON.stringify(ss.map(s=>({pts:s.pts,hige:s.hige})))),list=[];
  copy.forEach((s,si)=>s.pts.forEach((_,pi)=>list.push([si,pi])));
  return{c,cx,ss:copy,list,i:0,t0:performance.now(),lp:2};
}
function stepReplay(rp,time){
  const pr=Math.min(1,((time-rp.t0)%7000)/4500);
  if(pr<rp.lp){rp.cx.fillStyle='#fffdf4';rp.cx.fillRect(0,0,150,200);rp.i=0}
  rp.lp=pr;const target=Math.floor(pr*rp.list.length);
  while(rp.i<target){const[si,pi]=rp.list[rp.i],s=rp.ss[si];
    if(pi===0)dab(s.pts[0].x*150,s.pts[0].y*150,s.pts[0].r*150*1.15,s.pts[0].c,false,rp.cx);else seg(s.pts[pi-1],s.pts[pi],rp.cx,150);
    if(pi===s.pts.length-1&&s.hige)drawHige(s.hige,rp.cx,150);rp.i++}
  return pr<1;
}
function work(t,time,wk){const x=t.x,w=t.c.width,h=t.c.height;x.fillStyle='#ff2e88';x.fillRect(0,0,w,h);
  if(t.big&&wk.rp){const live=stepReplay(wk.rp,time),ih=h*.92,iw=ih*.75;x.drawImage(wk.rp.c,(w-iw)/2,(h-ih)/2,iw,ih);if(live)txt(x,'書き順リプレイ',h*.08,w*.04,h*.08,'#fff','left')}
  else if(wk.img.complete&&wk.img.naturalWidth){const ih=h*.92,iw=ih*.75,j=Math.random()<.06?(Math.random()-.5)*w*.1:0;x.drawImage(wk.img,(w-iw)/2+j,(h-ih)/2,iw,ih)}
  txt(x,wk.rank,h*.24,w*.05,h*.84,'#ffe600','left')}
function lines(t){const x=t.x,w=t.c.width,h=t.c.height;x.fillStyle='#00000033';for(let y=0;y<h;y+=3)x.fillRect(0,y,w,1)}
function roomLoop(time){
  if(inRoom&&!room.hidden&&time-lastRoom>66){lastRoom=time;
    TVS.forEach((t,i)=>{
      if(t.big){
        if(works.length){work(t,time,works[0]);if((time/600|0)%2){t.x.fillStyle='#e0203a';t.x.beginPath();t.x.arc(t.c.width*.86,t.c.height*.12,6,0,7);t.x.fill()}}
        else{noise(t);t.x.fillStyle='#000a';t.x.fillRect(0,0,200,150);txt(t.x,'押して',30,100,52,'#ffe600');txt(t.x,'書け',30,100,90,'#ffe600');if((time/500|0)%2)txt(t.x,'▶ PUSH',14,100,128,'#fff')}
      }else{
        const modes=['noise','bars','glyph',works.length?'work':'glyph'],m=modes[((time/2600+t.ph)|0)%4];
        if(m==='noise')noise(t);else if(m==='bars')bars(t,time);else if(m==='glyph')glyph(t,time);else work(t,time,works[i%works.length]);
      }
      lines(t);
    });
  }
  requestAnimationFrame(roomLoop);
}
function updHint(){$('hint').textContent=works.length?'あなたの書がテレビで放送中。まんなかのテレビを押すと、もう一枚書きに入る。':'まんなかのテレビを押すと、テレビの中で書道ができる。'}
function zoomFor(){
  wall.style.transition='none';wall.style.transform='none';
  const b=$('bigtv').querySelector('.scr').getBoundingClientRect(),wr=wall.getBoundingClientRect(),s=Math.max(innerWidth/b.width,innerHeight/b.height)*1.2;
  wall.style.transformOrigin=(b.left+b.width/2-wr.left)+'px '+(b.top+b.height/2-wr.top)+'px';
  zoomT=`translate(${innerWidth/2-(b.left+b.width/2)}px,${innerHeight/2-(b.top+b.height/2)}px) scale(${s})`;
  void wall.offsetWidth;wall.style.transition='';
}
function flash(){const f=$('flash'),x=f.getContext('2d'),im=x.createImageData(80,60);for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}x.putImageData(im,0,0);f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}
function powerOn(){app.style.transformOrigin='50% '+(innerHeight/2)+'px';app.classList.remove('pon');void app.offsetWidth;app.classList.add('pon')}
function enter(){
  if(!inRoom||busy)return;audio();busy=true;hiss(.25,.04);tone(90,.9,'sawtooth',.035,900);
  zoomFor();room.classList.add('zoom');wall.style.transform=zoomT;
  setTimeout(()=>{
    hiss(.35,.09);flash();room.hidden=true;inRoom=false;document.body.classList.remove('inroom');
    crt.hidden=false;exitB.hidden=false;scrollTo(0,0);powerOn();resize();busy=false;
    if(works.length&&!strokes.length)setTimeout(()=>gacha(),550);
  },RM?0:1000);
}
function leave(){
  if(inRoom||busy||rolling)return;audio();busy=true;$('ov').hidden=true;tone(900,.35,'sawtooth',.035,60);
  scrollTo(0,0);app.style.transformOrigin='50% '+(innerHeight/2)+'px';app.classList.add('poff');
  setTimeout(()=>{
    app.classList.remove('poff');crt.hidden=true;exitB.hidden=true;room.hidden=false;document.body.classList.add('inroom');inRoom=true;updHint();
    zoomFor();wall.style.transition='none';wall.style.transform=zoomT;room.classList.add('zoom');void wall.offsetWidth;wall.style.transition='';
    requestAnimationFrame(()=>requestAnimationFrame(()=>{wall.style.transform='';room.classList.remove('zoom')}));
    hiss(.3,.05);setTimeout(()=>{busy=false;$('bigtv').focus()},RM?0:1000);
  },RM?0:380);
}
$('bigtv').addEventListener('click',enter);
$('bigtv').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enter()}});
exitB.addEventListener('click',leave);$('tOut').addEventListener('click',leave);
$('out').addEventListener('click',()=>{if(rolling)return;fresh();leave()});

/* ---------- boot ---------- */
const start=d=>{requestAnimationFrame(roomLoop);updHint();best=d?.best||0;plays=d?.plays||0;$('best').textContent=best.toLocaleString();
  const r=rollRar();setOdai({r,t:pick(ODAI[r])});resize();requestAnimationFrame(loop)};
window.claude?.hot?.snapshot?.(()=>({best,plays}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
