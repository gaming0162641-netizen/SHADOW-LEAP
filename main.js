import { AdMob, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';

const $ = (id) => document.getElementById(id);
const screens = ['menu','levels','settings','game'];
const names = ['Collapsing Floor','Hidden Spikes','Moving Wall','Bait & Hazards','Reversed Controls','Fake Platforms','Spring & Spikes','Warp Maze',"Devil's Tower",'Key of Doom','Upside Down','Wall Jump Shaft','Runaway Door',"Devil's Finale",'Pixel Perfect','Timing Hell','Tower of Tears','Gravity Hell','Fake Everything','The Impossible'];
const themes = ['#b98df0','#c4f3b6','#b5a0ef','#f1c18d','#a7d9f0'];
const saved = JSON.parse(localStorage.getItem('shadowLeapSave') || '{}');
let unlocked = Math.max(1, saved.unlocked || 1), totalCoins = saved.coins || 0, currentLevel=1, lives=5, coins=0, paused=false, running=false, last=0, elapsed=0;
let player, platforms, spikes, key, door, cameraX, levelWidth, gravity, controls={left:false,right:false}, particles=[];
const canvas=$('gameCanvas'), ctx=canvas.getContext('2d');
const W=960,H=540;
// Google-provided TEST IDs are used until you replace them with your own AdMob IDs.
// Never test with live ads by repeatedly clicking them.
const adConfig={
  appId:'ca-app-pub-3328372425543902~2125768059',
  bannerId:'ca-app-pub-3328372425543902/1287329104',
  interstitialId:'ca-app-pub-3328372425543902/9022348898',
  rewardedId:'ca-app-pub-3328372425543902/5076858318'
};
let adsReady=false;

async function initAds(){
  if(!window.Capacitor?.isNativePlatform?.()) return;
  try{
    await AdMob.initialize();
    adsReady=true;
    if(adConfig.bannerId.startsWith('ca-app-pub-')){
      await AdMob.showBanner({adId:adConfig.bannerId,adSize:BannerAdSize.BANNER,position:BannerAdPosition.BOTTOM_CENTER,margin:0});
    }
  }catch(e){console.info('Ads are not configured yet.',e);}
}
async function showInterstitial(){
  if(!adsReady || !adConfig.interstitialId.startsWith('ca-app-pub-')) return;
  try{await AdMob.prepareInterstitial({adId:adConfig.interstitialId});await AdMob.showInterstitial();}catch(e){console.info('Interstitial unavailable',e);}
}
async function watchRewardedAd(){
  if(!adsReady || !adConfig.rewardedId.startsWith('ca-app-pub-')){
    alert('Rewarded ad is available in the installed Android app only.');
    return;
  }
  try{
    await AdMob.prepareRewardVideoAd({adId:adConfig.rewardedId});
    const reward = await AdMob.showRewardVideoAd();
    if(reward && Number(reward.amount) > 0){
      const earned = Math.max(1, Number(reward.amount));
      totalCoins += earned;
      save();
      buildLevels();
      alert(`Reward earned: ${earned} coins!`);
    }
  }catch(e){console.info('Rewarded ad unavailable or not completed',e);alert('Ad could not be completed. Please try again later.');}
}
initAds();

function save(){localStorage.setItem('shadowLeapSave',JSON.stringify({unlocked,coins:totalCoins}));}
function show(name){screens.forEach(s=>$(s).classList.toggle('hidden',s!==name));$('pause').classList.add('hidden');$('result').classList.add('hidden');}
function buildLevels(){
  $('levelGrid').innerHTML='';
  names.forEach((n,i)=>{
    const num=i+1, b=document.createElement('button');b.className='level-card '+(num>unlocked?'locked':num<unlocked?'done':'');
    b.innerHTML=`<strong>${String(num).padStart(2,'0')}. ${n}</strong><small>${num>unlocked?'🔒 Locked':num<unlocked?'✓ Completed':'PLAY NOW'}</small>`;
    b.disabled=num>unlocked;b.addEventListener('click',()=>startLevel(num));$('levelGrid').appendChild(b);
  });
  $('levelLives').textContent=lives;$('topStats').textContent=`♥ ${lives}　● ${totalCoins}`;
}
function platform(x,y,w,h=18,type='normal'){return {x,y,w,h,type,baseY:y,phase:Math.random()*6.28};}
function makeLevel(n){
  const theme=themes[(n-1)%themes.length];document.documentElement.style.setProperty('--unused',theme);
  platforms=[platform(0,470,260),platform(330,470,170),platform(570,400,120),platform(760,330,120),platform(960,430,160),platform(1200,360,140),platform(1450,460,260)];
  spikes=[];key={x:1050,y:365,got:false};door={x:1580,y:390,w:42,h:80};levelWidth=1750;
  if(n===1){platforms=[platform(0,470,340),platform(390,470,160),platform(680,420,130),platform(930,360,130),platform(1200,470,300)];spikes=[{x:770,y:402,w:38,h:18}];key={x:1000,y:325,got:false};door={x:1400,y:390,w:42,h:80};levelWidth=1550;}
  if(n===2||n===7||n===14||n===16){spikes=[{x:270,y:452,w:170,h:18},{x:600,y:452,w:230,h:18},{x:1020,y:452,w:200,h:18}];}
  if(n===3||n===6||n===10||n===15){platforms[2].type='moving';platforms[3].type='moving';platforms[5].type='moving';}
  if(n===4||n===8||n===19){platforms[1].type='fake';platforms[3].type='fake';}
  if(n===5||n===11||n===18){gravity=-1;player={x:70,y:100,vx:0,vy:0,w:28,h:38,ground:false,face:1};}
  else {gravity=1;player={x:70,y:410,vx:0,vy:0,w:28,h:38,ground:false,face:1};}
  if(n===9||n===12||n===17||n===20){spikes.push({x:400,y:452,w:250,h:18},{x:900,y:452,w:250,h:18});platforms.push(platform(350,360,70),platform(700,300,80),platform(1100,250,90));}
  if(n===13){door.x=1640;levelWidth=1800;platforms.push(platform(1580,470,240));}
  if(n===20){key={x:1200,y:215,got:false};door={x:1700,y:390,w:42,h:80};levelWidth=1850;spikes.push({x:600,y:452,w:650,h:18});}
  if(n===18){player.y=100;gravity=-1;}
  cameraX=0;coins=0;elapsed=0;particles=[];paused=false;
  $('levelName').textContent=`LEVEL ${String(n).padStart(2,'0')}: ${names[n-1].toUpperCase()}`;
  $('coins').textContent='0';$('hearts').textContent='♥'.repeat(lives);$('timer').textContent='0:00';
}
function startLevel(n){currentLevel=n;makeLevel(n);show('game');running=true;last=performance.now();requestAnimationFrame(loop);}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function draw(){
  const theme=themes[(currentLevel-1)%themes.length];rect(0,0,W,H,theme);
  // soft background details
  ctx.globalAlpha=.14;for(let i=0;i<9;i++){ctx.beginPath();ctx.arc((i*137-cameraX*.18)%W,90+(i%3)*50,35,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();}ctx.globalAlpha=1;
  ctx.save();ctx.translate(-cameraX,0);
  platforms.forEach(p=>{if(p.type==='fake'&&Math.floor(elapsed*2)%4===0)return;rect(p.x,p.y,p.w,p.h,p.type==='fake'?'#9b7890':'#33263d');rect(p.x,p.y,p.w,5,p.type==='moving'?'#e8b66d':'#63445e');});
  spikes.forEach(s=>{ctx.fillStyle='#b43f35';for(let x=s.x;x<s.x+s.w;x+=24){ctx.beginPath();ctx.moveTo(x,s.y+s.h);ctx.lineTo(x+12,s.y);ctx.lineTo(x+24,s.y+s.h);ctx.fill();}});
  if(!key.got){ctx.fillStyle='#f3b83e';ctx.beginPath();ctx.arc(key.x,key.y,10+Math.sin(elapsed*5)*2,0,Math.PI*2);ctx.fill();ctx.fillRect(key.x+6,key.y-3,18,6);ctx.fillRect(key.x+18,key.y,4,9);}
  // exit door
  rect(door.x,door.y,door.w,door.h,'#382a43');rect(door.x+5,door.y+5,door.w-10,door.h-5,key.got?'#f7e7bd':'#8b7a8d');ctx.fillStyle='#e5ae54';ctx.beginPath();ctx.arc(door.x+door.w-12,door.y+42,3,0,Math.PI*2);ctx.fill();
  // player
  rect(player.x+5,player.y+8,18,25,'#252033');ctx.fillStyle='#e6b77b';ctx.beginPath();ctx.arc(player.x+14,player.y+7,9,0,Math.PI*2);ctx.fill();rect(player.x+5,player.y+31,7,8,'#33263d');rect(player.x+17,player.y+31,7,8,'#33263d');
  ctx.restore();
  if(!key.got){ctx.fillStyle='#33263d';ctx.font='bold 16px Nunito';ctx.fillText('FIND THE KEY',18,30);}
}
function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function update(dt){
  elapsed+=dt;
  platforms.forEach(p=>{if(p.type==='moving')p.y=p.baseY+Math.sin(elapsed*1.8+p.phase)*36;});
  const speed=(currentLevel===5||currentLevel===11)?190:230;
  player.vx=(controls.right?1:0)-(controls.left?1:0);if(currentLevel===5)player.vx*=-1;
  player.vx*=speed;player.x+=player.vx*dt;player.x=Math.max(0,Math.min(levelWidth-player.w,player.x));
  player.vy+=gravity*1050*dt;player.y+=player.vy*dt;player.ground=false;
  platforms.forEach(p=>{
    if(p.type==='fake'&&Math.floor(elapsed*2)%4===0)return;
    if(player.x+player.w>p.x&&player.x<p.x+p.w){
      if(gravity>0&&player.vy>=0&&player.y+player.h<=p.y+16&&player.y+player.h>=p.y-5){player.y=p.y-player.h;player.vy=0;player.ground=true;}
      if(gravity<0&&player.vy<=0&&player.y>=p.y+p.h-5&&player.y<=p.y+p.h+16){player.y=p.y+p.h;player.vy=0;player.ground=true;}
    }
  });
  if(player.y>H+80||player.y<-80||spikes.some(s=>hit(player,{x:s.x,y:s.y,w:s.w,h:s.h}))){loseLife();return;}
  if(!key.got&&hit(player,{x:key.x-10,y:key.y-10,w:30,h:30})){key.got=true;coins+=1;totalCoins++;$('coins').textContent=coins;save();}
  if(key.got&&hit(player,door)){completeLevel();return;}
  cameraX=Math.max(0,Math.min(levelWidth-W,player.x-W*.34));
  $('timer').textContent=`${Math.floor(elapsed/60)}:${String(Math.floor(elapsed%60)).padStart(2,'0')}`;
}
function loop(t){if(!running||paused)return;const dt=Math.min((t-last)/1000,.032);last=t;update(dt);draw();if(running&&!paused)requestAnimationFrame(loop);}
function loseLife(){lives--;running=false;$('hearts').textContent='♥'.repeat(lives);if(lives<=0){lives=5;showResult(false,'Out of lives!','Try again. You have been given 5 new lives.');}else{showResult(false,'TRY AGAIN','You hit a trap. Give this level another try.');}}
function showResult(win,title,msg){$('resultTitle').textContent=title;$('resultText').textContent=msg;$('resultIcon').textContent=win?'✦':'↻';$('nextBtn').style.display=win?'block':'none';$('retryBtn').textContent=win?'PLAY AGAIN':'RETRY';$('result').classList.remove('hidden');}
function completeLevel(){running=false;unlocked=Math.max(unlocked,Math.min(20,currentLevel+1));save();buildLevels();showResult(true,'LEVEL COMPLETE!',`You escaped ${names[currentLevel-1]}! Coins collected: ${coins}`);if(currentLevel%3===0)showInterstitial();}
function jump(){if(!running||paused)return;if(player.ground){player.vy=gravity>0?-470:470;player.ground=false;}}
function bindHold(id,key){const b=$(id);const down=e=>{e.preventDefault();controls[key]=true;};const up=e=>{e.preventDefault();controls[key]=false;};b.addEventListener('pointerdown',down);['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,up));}
bindHold('leftBtn','left');bindHold('rightBtn','right');$('jumpBtn').addEventListener('pointerdown',e=>{e.preventDefault();jump();});
$('playBtn').onclick=()=>startLevel(Math.min(unlocked,20));$('levelsBtn').onclick=()=>{buildLevels();show('levels');};$('settingsBtn').onclick=()=>show('settings');$('rewardBtn').onclick=watchRewardedAd;
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{running=false;show(b.dataset.back);});
$('pauseBtn').onclick=()=>{paused=true;running=false;$('pause').classList.remove('hidden');};
$('resumeBtn').onclick=()=>{paused=false;running=true;last=performance.now();$('pause').classList.add('hidden');requestAnimationFrame(loop);};
$('restartBtn').onclick=()=>startLevel(currentLevel);$('retryBtn').onclick=()=>startLevel(currentLevel);$('nextBtn').onclick=()=>startLevel(currentLevel<20?currentLevel+1:1);
$('resetBtn').onclick=()=>{if(confirm('Reset all saved progress?')){unlocked=1;totalCoins=0;lives=5;save();buildLevels();show('menu');}};
$('soundToggle').onchange=e=>localStorage.setItem('shadowLeapSound',e.target.checked?'1':'0');
$('musicToggle').onchange=e=>localStorage.setItem('shadowLeapMusic',e.target.checked?'1':'0');
window.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='a')controls.left=true;if(e.key==='ArrowRight'||e.key==='d')controls.right=true;if(e.key===' '||e.key==='ArrowUp')jump();});
window.addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='a')controls.left=false;if(e.key==='ArrowRight'||e.key==='d')controls.right=false;});
buildLevels();draw();
// Branded splash screen; the game menu appears after the short intro.
window.addEventListener('load',()=>{setTimeout(()=>{const splash=document.getElementById('splash');if(splash){splash.style.opacity='0';splash.style.visibility='hidden';setTimeout(()=>splash.remove(),500);}},1250);});
