// SHADOW LEAP — fixed browser version for GitHub Pages
// AdMob is disabled in this web build; native Android ads need a Capacitor build.

const $ = id => document.getElementById(id);
const levels = [
'Collapsing Floor','Hidden Spikes','Moving Wall','Bait & Hazards','Reversed Controls',
'Fake Platforms','Spring & Spikes','Warp Maze',"Devil's Tower",'Key of Doom',
'Upside Down','Wall Jump Shaft','Runaway Door',"Devil's Finale",'Pixel Perfect',
'Timing Hell','Tower of Tears','Gravity Hell','Fake Everything','The Impossible'
];
const themes = ['#b98df0','#c4f3b6','#b5a0ef','#f1c18d','#a7d9f0'];
const W=960,H=540, canvas=$('gameCanvas'), ctx=canvas?.getContext('2d');
let unlocked=1, totalCoins=0, current=1, lives=5, coins=0, elapsed=0, last=0;
let running=false, paused=false, gravity=1, camera=0, width=1550;
let player=null, platforms=[], spikes=[], keyObj=null, door=null;
let held={left:false,right:false};

try {
  const s=JSON.parse(localStorage.getItem('shadowLeapSave')||'{}');
  unlocked=Math.max(1,Math.min(20,Number(s.unlocked)||1));
  totalCoins=Math.max(0,Number(s.coins)||0);
} catch(e) {}

function save(){
  try{localStorage.setItem('shadowLeapSave',JSON.stringify({unlocked,coins:totalCoins}));}catch(e){}
}
function showScreen(id){
  ['menu','levels','settings','game'].forEach(n=>$(n)?.classList.toggle('hidden',n!==id));
  $('pause')?.classList.add('hidden'); $('result')?.classList.add('hidden');
}
function buildLevels(){
  const grid=$('levelGrid'); if(!grid)return;
  grid.innerHTML='';
  levels.forEach((name,i)=>{
    const n=i+1,b=document.createElement('button');
    b.className='level-card '+(n>unlocked?'locked':n<unlocked?'done':'');
    b.innerHTML=`<strong>${String(n).padStart(2,'0')}. ${name}</strong><small>${n>unlocked?'🔒 Locked':n<unlocked?'✓ Completed':'PLAY NOW'}</small>`;
    b.disabled=n>unlocked;b.onclick=()=>startLevel(n);grid.appendChild(b);
  });
  if($('levelLives'))$('levelLives').textContent=lives;
  if($('topStats'))$('topStats').textContent=`♥ ${lives}　● ${totalCoins}`;
}
const plat=(x,y,w,h=18,type='normal')=>({x,y,w,h,type,base:y,phase:Math.random()*6.28});
function makeLevel(n){
  if(!ctx)return;
  gravity=([5,11,18].includes(n))?-1:1;
  width=([13,20].includes(n))?1850:1550;
  platforms=[plat(0,470,340),plat(390,470,160),plat(680,420,130),plat(930,360,130),plat(1200,470,300)];
  spikes=[]; keyObj={x:1000,y:325,got:false};door={x:1400,y:390,w:42,h:80};
  if(n===1)spikes=[{x:770,y:402,w:38,h:18}];
  else {
    spikes=[{x:270,y:452,w:150,h:18},{x:600,y:452,w:180,h:18},{x:1020,y:452,w:170,h:18}];
    if([3,6,10,15].includes(n)){platforms[2].type='moving';platforms[3].type='moving';}
    if([4,8,19].includes(n)){platforms[1].type='fake';platforms[3].type='fake';}
    if([9,12,17,20].includes(n))platforms.push(plat(350,360,80),plat(700,300,90),plat(1100,250,100));
  }
  if(n===13){door.x=1640;platforms.push(plat(1580,470,240));}
  if(n===20){keyObj={x:1200,y:215,got:false};door.x=1700;spikes.push({x:600,y:452,w:600,h:18});}
  player={x:70,y:gravity>0?410:100,vx:0,vy:0,w:28,h:38,ground:false};
  camera=0;coins=0;elapsed=0;paused=false;
  if($('levelName'))$('levelName').textContent=`LEVEL ${String(n).padStart(2,'0')}: ${levels[n-1].toUpperCase()}`;
  if($('coins'))$('coins').textContent='0';
  if($('hearts'))$('hearts').textContent='♥'.repeat(lives);
  if($('timer'))$('timer').textContent='0:00';
}
function startLevel(n){
  current=n;makeLevel(n);showScreen('game');running=true;last=performance.now();requestAnimationFrame(loop);
}
function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function draw(){
  if(!ctx||!player||!keyObj||!door)return;
  ctx.fillStyle=themes[(current-1)%themes.length];ctx.fillRect(0,0,W,H);
  ctx.globalAlpha=.15;for(let i=0;i<10;i++){ctx.beginPath();ctx.arc((i*137-camera*.18)%W,85+(i%3)*55,32,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();}ctx.globalAlpha=1;
  ctx.save();ctx.translate(-camera,0);
  platforms.forEach(p=>{
    if(p.type==='fake'&&Math.floor(elapsed*2)%4===0)return;
    ctx.fillStyle='#33263d';ctx.fillRect(p.x,p.y,p.w,p.h);
    ctx.fillStyle=p.type==='moving'?'#e8b66d':'#63445e';ctx.fillRect(p.x,p.y,p.w,5);
  });
  spikes.forEach(s=>{ctx.fillStyle='#b43f35';for(let x=s.x;x<s.x+s.w;x+=24){ctx.beginPath();ctx.moveTo(x,s.y+s.h);ctx.lineTo(x+12,s.y);ctx.lineTo(x+24,s.y+s.h);ctx.fill();}});
  if(!keyObj.got){ctx.fillStyle='#f3b83e';ctx.beginPath();ctx.arc(keyObj.x,keyObj.y,11,0,Math.PI*2);ctx.fill();ctx.fillRect(keyObj.x+5,keyObj.y-3,20,6);}
  ctx.fillStyle='#382a43';ctx.fillRect(door.x,door.y,door.w,door.h);
  ctx.fillStyle=keyObj.got?'#f7e7bd':'#8b7a8d';ctx.fillRect(door.x+5,door.y+5,door.w-10,door.h-5);
  ctx.fillStyle='#252033';ctx.fillRect(player.x+5,player.y+8,18,25);
  ctx.fillStyle='#e6b77b';ctx.beginPath();ctx.arc(player.x+14,player.y+7,9,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#33263d';ctx.fillRect(player.x+5,player.y+31,7,8);ctx.fillRect(player.x+17,player.y+31,7,8);
  ctx.restore();
  if(!keyObj.got){ctx.fillStyle='#33263d';ctx.font='bold 16px sans-serif';ctx.fillText('FIND THE KEY',18,30);}
}
function lose(){
  lives--;running=false;
  if($('hearts'))$('hearts').textContent='♥'.repeat(Math.max(0,lives));
  if(lives<=0)lives=5;
  result(false,'TRY AGAIN','You hit a trap. Give this level another try.');
}
function result(win,title,msg){
  if($('resultTitle'))$('resultTitle').textContent=title;
  if($('resultText'))$('resultText').textContent=msg;
  if($('resultIcon'))$('resultIcon').textContent=win?'✦':'↻';
  if($('nextBtn'))$('nextBtn').style.display=win?'block':'none';
  if($('retryBtn'))$('retryBtn').textContent=win?'PLAY AGAIN':'RETRY';
  $('result')?.classList.remove('hidden');
}
function complete(){
  running=false;unlocked=Math.max(unlocked,Math.min(20,current+1));save();buildLevels();
  result(true,'LEVEL COMPLETE!',`You escaped ${levels[current-1]}! Coins collected: ${coins}`);
}
function update(dt){
  elapsed+=dt;platforms.forEach(p=>{if(p.type==='moving')p.y=p.base+Math.sin(elapsed*1.8+p.phase)*30;});
  let dir=(held.right?1:0)-(held.left?1:0);if(current===5)dir*=-1;
  player.x=Math.max(0,Math.min(width-player.w,player.x+dir*220*dt));
  player.vy+=gravity*1050*dt;player.y+=player.vy*dt;player.ground=false;
  platforms.forEach(p=>{
    if(p.type==='fake'&&Math.floor(elapsed*2)%4===0)return;
    if(player.x+player.w>p.x&&player.x<p.x+p.w){
      if(gravity>0&&player.vy>=0&&player.y+player.h<=p.y+16&&player.y+player.h>=p.y-5){player.y=p.y-player.h;player.vy=0;player.ground=true;}
      if(gravity<0&&player.vy<=0&&player.y>=p.y+p.h-5&&player.y<=p.y+p.h+16){player.y=p.y+p.h;player.vy=0;player.ground=true;}
    }
  });
  if(player.y>H+80||player.y<-80||spikes.some(s=>hit(player,s))){lose();return;}
  if(!keyObj.got&&hit(player,{x:keyObj.x-10,y:keyObj.y-10,w:30,h:30})){
    keyObj.got=true;coins++;totalCoins++;save();if($('coins'))$('coins').textContent=coins;
  }
  if(keyObj.got&&hit(player,door)){complete();return;}
  camera=Math.max(0,Math.min(width-W,player.x-W*.34));
  if($('timer'))$('timer').textContent=`${Math.floor(elapsed/60)}:${String(Math.floor(elapsed%60)).padStart(2,'0')}`;
}
function loop(t){
  if(!running||paused)return;
  const dt=Math.min((t-last)/1000,.032);last=t;update(dt);draw();
  if(running&&!paused)requestAnimationFrame(loop);
}
function jump(){if(running&&!paused&&player?.ground){player.vy=gravity>0?-470:470;player.ground=false;}}
function bindHold(id,k){
  const b=$(id);if(!b)return;
  const down=e=>{e.preventDefault();held[k]=true;},up=e=>{e.preventDefault();held[k]=false;};
  b.addEventListener('pointerdown',down);
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,up));
}
bindHold('leftBtn','left');bindHold('rightBtn','right');
$('jumpBtn')?.addEventListener('pointerdown',e=>{e.preventDefault();jump();});
if($('playBtn'))$('playBtn').onclick=()=>startLevel(Math.min(unlocked,20));
if($('levelsBtn'))$('levelsBtn').onclick=()=>{buildLevels();showScreen('levels');};
if($('settingsBtn'))$('settingsBtn').onclick=()=>showScreen('settings');
if($('rewardBtn'))$('rewardBtn').onclick=()=>alert('Rewarded ads will be available in the Android app build.');
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{running=false;showScreen(b.dataset.back);});
if($('pauseBtn'))$('pauseBtn').onclick=()=>{paused=true;running=false;$('pause')?.classList.remove('hidden');};
if($('resumeBtn'))$('resumeBtn').onclick=()=>{paused=false;running=true;last=performance.now();$('pause')?.classList.add('hidden');requestAnimationFrame(loop);};
if($('restartBtn'))$('restartBtn').onclick=()=>startLevel(current);
if($('retryBtn'))$('retryBtn').onclick=()=>startLevel(current);
if($('nextBtn'))$('nextBtn').onclick=()=>startLevel(current<20?current+1:1);
if($('resetBtn'))$('resetBtn').onclick=()=>{if(confirm('Reset all saved progress?')){unlocked=1;totalCoins=0;lives=5;save();buildLevels();showScreen('menu');}};
$('soundToggle')?.addEventListener('change',e=>localStorage.setItem('shadowLeapSound',e.target.checked?'1':'0'));
$('musicToggle')?.addEventListener('change',e=>localStorage.setItem('shadowLeapMusic',e.target.checked?'1':'0'));
window.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='a')held.left=true;if(e.key==='ArrowRight'||e.key==='d')held.right=true;if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();jump();}});
window.addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='a')held.left=false;if(e.key==='ArrowRight'||e.key==='d')held.right=false;});
window.addEventListener('blur',()=>{held.left=false;held.right=false;});

// Important: create player/platform/key/door before the first draw.
buildLevels();
makeLevel(1);
draw();
window.addEventListener('load',()=>{
  setTimeout(()=>{const splash=$('splash');if(splash){splash.style.opacity='0';splash.style.visibility='hidden';setTimeout(()=>splash.remove(),500);}},1250);
});
