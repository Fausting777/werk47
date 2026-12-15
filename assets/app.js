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
'use strict';
const track=document.querySelector('.hero-track'), stageRoot=track.querySelector('.hero-stage'), panels=[...track.querySelectorAll('.hero-panel')];
const picks=[...track.querySelectorAll('[data-goto]')], scrollLabel=document.querySelector('#scroll-label');
const pinned=matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 575px)');
const chapters=['SCROLLEN F\u00dcR MEHR','FAHRZEUGANNAHME','HEBEB\u00dcHNE & UNTERBODEN','R\u00c4DER & BREMSEN','RADMONTAGE & ABGASANLAGE'];
let activeScene=-1, paintPending=false;
const clips=panels.map(panel=>panel.querySelector('.hero-video'));
clips.forEach((v,i)=>{if(!v)return;v.muted=true;
 v.addEventListener('playing',()=>{if(i===activeScene&&pinned.matches&&!document.hidden)v.classList.add('is-playing');});
 v.addEventListener('error',()=>v.classList.remove('is-playing'));
});
let mediaScene=-1;
function playScene(){
 const rect=stageRoot.getBoundingClientRect();
 const target=pinned.matches&&!document.hidden&&rect.bottom>80&&rect.top<innerHeight-80?activeScene:-1;
 if(target===mediaScene)return;
 mediaScene=target;
 clips.forEach((v,i)=>{if(!v)return;if(i===target){v.play().catch(()=>v.classList.remove('is-playing'));}
 else{v.pause();v.classList.remove('is-playing');if(v.readyState>0)v.currentTime=0;}});
}
document.addEventListener('visibilitychange',playScene);

function showScene(i){
 if(activeScene===i)return;
 const focus=document.activeElement;
 if(activeScene>=0&&panels[activeScene].contains(focus))picks[i].focus({preventScroll:true});
 activeScene=i;
 panels.forEach((p,k)=>{p.classList.toggle('is-active',k===i);p.inert=k!==i;if(k===i)p.removeAttribute('aria-hidden');else p.setAttribute('aria-hidden','true');});
 picks.forEach((p,k)=>{if(i===k)p.setAttribute('aria-current','step');else p.removeAttribute('aria-current');});
 scrollLabel.textContent=String(i+1).padStart(2,'0')+' / '+String(panels.length).padStart(2,'0')+' · '+chapters[i];
}
function paintHero(){
 paintPending=false;
 const shop=document.querySelector('.show-visual'),r=shop.getBoundingClientRect();
 shop.style.setProperty('--shopZoom',1.025+Math.max(0,Math.min(1,1-r.top/innerHeight))*.10);
 if(!pinned.matches)return;
 const distance=track.offsetHeight-stageRoot.offsetHeight,top=-track.getBoundingClientRect().top;
 const t=Math.max(0,Math.min(1,top/Math.max(1,distance)));
 const i=t<.19?0:t<.39?1:t<.60?2:t<.80?3:4;showScene(i);playScene();
 const starts=[0,.19,.39,.60,.80], ends=[.19,.39,.60,.80,1];
 const frame=(t-starts[i])/(ends[i]-starts[i]);
 panels[i].style.setProperty('--sceneZoom',(frame*.115).toFixed(3));
 panels[i].style.setProperty('--raise',Math.round(frame*11)+'px');
}
function requestPaint(){if(!paintPending){paintPending=true;requestAnimationFrame(paintHero);}}
function setMode(){
 track.classList.toggle('is-pinned',pinned.matches);
 track.style.height=pinned.matches?'430svh':'';
 activeScene=-1;
 if(pinned.matches)paintHero();else {panels.forEach(p=>{p.inert=false;p.removeAttribute('aria-hidden');});playScene();}
}
picks.forEach((p,i)=>p.addEventListener('click',()=>{
 const y=track.getBoundingClientRect().top+scrollY+(track.offsetHeight-stageRoot.offsetHeight)*[0,.21,.412,.625,.824][i];
 scrollTo({top:y,behavior:'smooth'});
}));
setMode();
addEventListener('scroll',requestPaint,{passive:true});
addEventListener('resize',requestPaint);
pinned.addEventListener('change',setMode);
