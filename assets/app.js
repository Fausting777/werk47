const menu=document.querySelector('.navtoggle'),nav=document.querySelector('#nav');
function close(){nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.lastElementChild.textContent='+';}
menu.addEventListener('click',()=>{if(nav.classList.contains('is-open'))close();else{nav.classList.add('is-open');menu.setAttribute('aria-expanded','true');menu.lastElementChild.textContent='−';}});
nav.querySelectorAll('a').forEach(x=>x.addEventListener('click',close));
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('is-open')){close();menu.focus();}});
document.querySelectorAll('[data-service]').forEach(x=>x.addEventListener('click',()=>{document.querySelector('#service').value=x.dataset.service;document.querySelector('#confirmation').hidden=true;}));
const form=document.querySelector('#booking');
form.addEventListener('submit',e=>{
 e.preventDefault();const data=new FormData(form), service=String(data.get('service')),date=String(data.get('date')), note=String(data.get('info')).trim();
 const view=document.querySelector('#confirmation');
 view.textContent='Anfragevorschau\n'+service+(date?' · '+date.split('-').reverse().join('.'):'')+(note?'\n'+note:'')+'\nEs wurde nichts gesendet.';
 view.hidden=false;
});
const track=document.querySelector('.hero-track'), stageRoot=track.querySelector('.hero-stage');
const panels=[...track.querySelectorAll('.hero-panel')], picks=[...track.querySelectorAll('[data-goto]')];
const scrollLabel=document.querySelector('#scroll-label'), film=document.querySelector('#werkstatt-film');
const shop=document.querySelector('.show-visual'), pinned=matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 575px)');
const chapters=['SCROLLEN FÜR MEHR','FAHRZEUGANNAHME','HEBEBÜHNE & UNTERBODEN','RÄDER & BREMSEN','RADMONTAGE & ABGASANLAGE'];
const anchors=[0,.24,.49,.74,.98], stops=[5.75,10.5,21.25,32.5,41.75];
const changes=[6.583,11.333,22.167,33.417];
let activeScene=-1, paintPending=false, intro=false, introTried=false, target=stops[0], frameId=0, ghost=0, prev=0, lastSeek=0;
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const ease=t=>t*t*(3-2*t);
function sceneAt(t){return changes.filter(c=>t>=c).length;}
function showScene(i){
 if(activeScene===i)return;
 const focus=document.activeElement;
 if(activeScene>=0&&panels[activeScene].contains(focus))picks[i].focus({preventScroll:true});
 activeScene=i;
 panels.forEach((p,k)=>{p.classList.toggle('is-active',k===i);p.inert=k!==i;if(k===i)p.removeAttribute('aria-hidden');else p.setAttribute('aria-hidden','true');});
 picks.forEach((p,k)=>{if(i===k)p.setAttribute('aria-current','step');else p.removeAttribute('aria-current');});
 scrollLabel.textContent=String(i+1).padStart(2,'0')+' / '+String(panels.length).padStart(2,'0')+' · '+chapters[i];
}
function scrollTime(p){
 for(let i=0;i<anchors.length-1;i++){
   const from=anchors[i]+.055, to=anchors[i+1]-.055;
   if(p<=from)return stops[i];
   if(p<to)return stops[i]+(stops[i+1]-stops[i])*ease((p-from)/(to-from));
 }
 return stops.at(-1);
}
function tick(now){
 frameId=0;
 if(!pinned.matches||intro||document.hidden||film.readyState===0||film.error)return;
 const dt=prev?Math.min(48,now-prev):16; prev=now;
 const d=target-ghost;
 ghost=Math.abs(d)<.055?target:ghost+d*(1-Math.exp(-dt/105));
 if(!film.seeking&&now-lastSeek>=31){
  const next=ghost===target?target:Math.round(ghost*24)/24;
  if(Math.abs(film.currentTime-next)>.021){film.currentTime=next;lastSeek=now;}
 }
 if(!film.seeking)showScene(sceneAt(film.currentTime));
 if(Math.abs(target-film.currentTime)>.021||film.seeking||ghost!==target){
  frameId=requestAnimationFrame(tick);
 }else prev=0;
}
function scrub(){
 if(!frameId&&!intro&&pinned.matches&&!document.hidden)frameId=requestAnimationFrame(tick);
}
function stopIntro(){
 if(!intro)return;
 intro=false;film.pause();ghost=film.currentTime;scrub();
}
film.muted=true;
film.addEventListener('loadedmetadata',()=>{
 ghost=film.currentTime;
 if(!introTried&&pinned.matches&&Math.abs(track.getBoundingClientRect().top)<6&&!document.hidden){
  introTried=true;intro=true;film.playbackRate=1.45;
  film.play().catch(stopIntro);
 }else scrub();
});
film.addEventListener('loadeddata',()=>track.classList.add('film-ready'));
film.addEventListener('playing',()=>{if(!intro)film.pause();});
film.addEventListener('timeupdate',()=>{if(intro&&film.currentTime>=stops[0]-.12){stopIntro();} });
film.addEventListener('seeked',()=>{if(pinned.matches&&!intro){showScene(sceneAt(film.currentTime));scrub();}});
film.addEventListener('error',()=>{stopIntro();track.classList.remove('film-ready');requestPaint();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopIntro();else requestPaint();});
function paintHero(){
 paintPending=false;
 const r=shop.getBoundingClientRect();
 shop.style.setProperty('--shopZoom',1.025+clamp(1-r.top/innerHeight)*.10);
 if(!pinned.matches)return;
 loadFilmIfNear();
 const distance=track.offsetHeight-stageRoot.offsetHeight,top=-track.getBoundingClientRect().top;
 target=scrollTime(clamp(top/Math.max(1,distance)));
 if(Math.abs(track.getBoundingClientRect().top)>=6)stopIntro();
 const viewport=stageRoot.getBoundingClientRect();
 if(viewport.bottom<=0||viewport.top>=innerHeight)return;
 if(film.readyState<2||film.error)showScene(sceneAt(target));
 scrub();
}
function requestPaint(){if(!paintPending){paintPending=true;requestAnimationFrame(paintHero);}}
function loadFilmIfNear(){
 const r=stageRoot.getBoundingClientRect();
 if(pinned.matches&&!film.getAttribute('src')&&r.top<innerHeight+120&&r.bottom>0){film.preload='auto';film.src=film.dataset.src;}
}
function setMode(){
 track.classList.toggle('is-pinned',pinned.matches);
 track.style.height=pinned.matches?'430svh':'';
 activeScene=-1;
 if(pinned.matches){
  showScene(sceneAt(film.readyState?film.currentTime:0));
  loadFilmIfNear();
  paintHero();
 }else{
  stopIntro();
  panels.forEach(p=>{p.inert=false;p.removeAttribute('aria-hidden');});
 }
}
picks.forEach((p,i)=>p.addEventListener('click',()=>{
 stopIntro();
 const y=track.getBoundingClientRect().top+scrollY+(track.offsetHeight-stageRoot.offsetHeight)*anchors[i];
 scrollTo({top:y,behavior:'smooth'});
 requestPaint();
}));
setMode();
addEventListener('scroll',requestPaint,{passive:true});
addEventListener('resize',requestPaint);
pinned.addEventListener('change',setMode);
