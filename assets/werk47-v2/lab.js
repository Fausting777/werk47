(() => {
 const lab=document.querySelector('.wk-lab'); if(!lab)return;
 const modes=['annahme','bremsen','lift','diagnose'];
 const buttons=[...lab.querySelectorAll('[data-wk]')];
 const chapters=lab.querySelector('.wk-chapters');
 const next=lab.querySelector('[data-wk-next]');
 const caption=lab.querySelector('[data-wk-caption]');
 const visual=lab.querySelector('.wk-visual');
 const car=lab.querySelector('.wk-lift-car');
 const scan=lab.querySelector('.wk-scan'),values=scan.querySelector('.wk-scan-values');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let origin=null, motionTimer=0, exitTimer=0, scanTimer=0, lightTimer=0, hoodTimer=0;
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
 function clearScan(){
  clearTimeout(scanTimer);clearTimeout(lightTimer);clearTimeout(hoodTimer);
  lab.dataset.diagnostic='idle';lab.dataset.lit='false';lab.dataset.hood='closed';scan.hidden=true;values.hidden=true;
 }
 function startScan(delay=0){
  const replay=lab.dataset.hood==='open';
  clearScan();scan.hidden=false;
  const start=Math.max(delay,replay?710:0);
  lab.dataset.diagnostic='scanning';
  caption.textContent='Demo-Prüfung läuft …';
  setAction('Prüfung wiederholen','↻');
  const finish=()=>{lab.dataset.diagnostic='ready';values.hidden=false;caption.textContent='Demo-Prüfung abgeschlossen';};
  if(reduced.matches){lab.dataset.hood='open';lab.dataset.lit='true';finish();return;}
  hoodTimer=setTimeout(()=>{if(lab.dataset.mode==='diagnose')lab.dataset.hood='open';},start+35);
  lightTimer=setTimeout(()=>{if(lab.dataset.mode==='diagnose')lab.dataset.lit='true';},start+355);
  scanTimer=setTimeout(()=>{if(lab.dataset.mode==='diagnose')finish();},start+1180);
 }
 function select(index, focus=false){
  const key=modes[index];
  if(lab.dataset.mode!==key){
   clearTimeout(motionTimer);clearScan();
   if(lab.dataset.mode==='lift'&&!reduced.matches&&lab.dataset.raised==='true'){
    clearTimeout(exitTimer);
    lab.dataset.liftExit='';
    exitTimer=setTimeout(()=>delete lab.dataset.liftExit,1200);
   } else if(key==='lift') {clearTimeout(exitTimer);delete lab.dataset.liftExit;}
   lab.dataset.mode=key;
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
   lab.querySelectorAll('[data-wk-copy]').forEach(p=>p.hidden=p.dataset.wkCopy!==key);
   if(key==='lift')raise(true);
   else if(key==='diagnose'){lab.dataset.raised='false';startScan('liftExit' in lab.dataset?900:0);}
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
  select(e.key==='Home'?0:e.key==='End'?modes.length-1:(i+(e.key==='ArrowLeft'?modes.length-1:1))%modes.length,true);
 });
 next.addEventListener('click',()=>{
  if(lab.dataset.mode==='lift')raise(lab.dataset.raised!=='true');
  else if(lab.dataset.mode==='diagnose')startScan();
  else select(modes.indexOf(lab.dataset.mode)+1);
 });
 car.addEventListener('transitionend',e=>{if(e.propertyName==='transform'){clearTimeout(motionTimer);liftStatus();}});
 visual.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.pointerType!=='mouse')origin={id:e.pointerId,x:e.clientX,y:e.clientY};});
 visual.addEventListener('pointerup',e=>{
  if(!origin||origin.id!==e.pointerId)return;
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y;origin=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.25)select(Math.min(modes.length-1,Math.max(0,modes.indexOf(lab.dataset.mode)+(dx<0?1:-1))));
 });
 visual.addEventListener('pointercancel',()=>origin=null);
})();
