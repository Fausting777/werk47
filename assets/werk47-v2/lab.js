(() => {
 const lab=document.querySelector('.wk-lab'); if(!lab)return;
 const modes=['annahme','bremsen','lift'];
 const buttons=[...lab.querySelectorAll('[data-wk]')];
 const chapters=lab.querySelector('.wk-chapters');
 const next=lab.querySelector('[data-wk-next]');
 const caption=lab.querySelector('[data-wk-caption]');
 const visual=lab.querySelector('.wk-visual');
 const car=lab.querySelector('.wk-lift-car');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let origin=null, motionTimer=0, exitTimer=0;
 function liftStatus(){
  if(lab.dataset.mode==='lift')caption.textContent=lab.dataset.raised==='true'?'Unterboden im Blick':'Fahrzeug steht auf dem Boden';
 }
 function setAction(label, icon){
  next.firstChild.nodeValue=label+' ';
  next.lastElementChild.textContent=icon;
 }
 function raise(up){
  clearTimeout(motionTimer);
  lab.dataset.raised=String(up);
  setAction(up?'Fahrzeug absenken':'Fahrzeug anheben',up?'↓':'↑');
  if(reduced.matches)liftStatus();
  else{
   caption.textContent=up?'Hebebühne fährt hoch':'Hebebühne fährt runter';
   motionTimer=setTimeout(liftStatus,1150);
  }
 }
 function select(index, focus=false){
  const key=modes[index];
  if(lab.dataset.mode!==key){
   clearTimeout(motionTimer);
   if(lab.dataset.mode==='lift'&&!reduced.matches&&lab.dataset.raised==='true'){
    clearTimeout(exitTimer);
    lab.dataset.liftExit='';
    exitTimer=setTimeout(()=>delete lab.dataset.liftExit,1200);
   } else if(key==='lift') {clearTimeout(exitTimer);delete lab.dataset.liftExit;}
   lab.dataset.mode=key;
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
   lab.querySelectorAll('[data-wk-copy]').forEach(p=>p.hidden=p.dataset.wkCopy!==key);
   if(key==='lift')raise(true);
   else {
    lab.dataset.raised='false';
    caption.textContent=key==='bremsen'?'Bremsscheibe freigelegt':'Fahrzeug steht bereit';
    setAction(key==='bremsen'?'Zur Hebebühne':'Bremsen ansehen','→');
   }
  }
  if(focus)buttons[index].focus();
 }
 buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
 chapters.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const i=modes.indexOf(lab.dataset.mode);
  select(e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowLeft'?2:1))%3,true);
 });
 next.addEventListener('click',()=>{
  if(lab.dataset.mode==='lift')raise(lab.dataset.raised!=='true');
  else select(modes.indexOf(lab.dataset.mode)+1);
 });
 car.addEventListener('transitionend',e=>{if(e.propertyName==='transform'){clearTimeout(motionTimer);liftStatus();}});
 visual.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.pointerType!=='mouse')origin={id:e.pointerId,x:e.clientX,y:e.clientY};});
 visual.addEventListener('pointerup',e=>{
  if(!origin||origin.id!==e.pointerId)return;
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y;origin=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.25)select(Math.min(2,Math.max(0,modes.indexOf(lab.dataset.mode)+(dx<0?1:-1))));
 });
 visual.addEventListener('pointercancel',()=>origin=null);
})();
