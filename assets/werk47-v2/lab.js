(() => {
 const lab=document.querySelector('.wk-lab'); if(!lab)return;
 const modes=['annahme','bremsen','lift','diagnose','abfahrt'];
 const buttons=[...lab.querySelectorAll('[data-wk]')];
 const chapters=lab.querySelector('.wk-chapters');
 const next=lab.querySelector('[data-wk-next]');
 const caption=lab.querySelector('[data-wk-caption]');
 const visual=lab.querySelector('.wk-visual');
 const car=lab.querySelector('.wk-lift-car');
 const scan=lab.querySelector('.wk-scan'),values=scan.querySelector('.wk-scan-values');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const track=lab.closest('.wk-scroll');
 const delivery=lab.querySelector('.wk-handover'),booking=lab.querySelector('.wk-final-book');
 const thresholds=[.15,.34,.53,.74], marks=[0,.24,.43,.63,.85];
 let driveTimer=0, driveStart=0, scrollTick=0, scrollActive=false, currentIndex=0;
 function heightOfTrack(){return Math.max(0,track.offsetHeight-lab.offsetHeight);}
 function scrollIndex(p,current){
  let i=current;
  while(i<thresholds.length&&p>thresholds[i]+.012)i++;
  while(i>0&&p<thresholds[i-1]-.012)i--;
  return i;
 }
 function syncScroll(){
  scrollTick=0;
  if(!scrollActive)return;
  const r=track.getBoundingClientRect();
  if(r.top>1||r.bottom<=0)return;
  const p=Math.max(0,Math.min(1,-r.top/Math.max(1,heightOfTrack())));
  select(scrollIndex(p,currentIndex));
 }
 function queueScroll(){if(!scrollTick)scrollTick=requestAnimationFrame(syncScroll);}
 function updateTrack(){
  track.classList.add('is-wk-sticky');
  const view=window.innerHeight,h=lab.offsetHeight;
  scrollActive=!reduced.matches&&view>=540&&h<=view+1;
  track.classList.toggle('is-wk-sticky',scrollActive);
  lab.querySelector('.wk-hint').textContent=scrollActive?'Scrollen oder auswählen':'Wischen oder auswählen';
  const target=scrollActive?(h+Math.max(1380,Math.round(view*2.7)))+'px':'';
  if(track.style.height!==target)track.style.height=target;
  queueScroll();
 }
 function choose(index,focus=false){
  if(scrollActive){
   const y=track.getBoundingClientRect().top+window.scrollY;
   if(y<=window.scrollY+window.innerHeight*.55&&window.scrollY<y+track.offsetHeight){
    window.scrollTo({top:y+heightOfTrack()*marks[index],behavior:'instant'});
   }
  }
  select(index,focus);
 }
 function clearDrive(){
  clearTimeout(driveTimer);clearTimeout(driveStart);
  delete lab.dataset.drive;delete lab.dataset.driveReset;
  delivery.hidden=true;booking.hidden=true;
 }
 function depart(delay=0){
  clearDrive();
  setAction('Abfahrt wiederholen','↻');booking.hidden=false;
  caption.textContent='Bereit zur Abfahrt';
  lab.dataset.drive='parked';lab.dataset.driveReset='';
  const done=()=>{lab.dataset.drive='done';caption.textContent='Gute Fahrt!';delivery.hidden=false;};
  if(reduced.matches){delete lab.dataset.driveReset;done();return;}
  driveStart=setTimeout(()=>{
   if(lab.dataset.mode!=='abfahrt')return;
   delete lab.dataset.driveReset;lab.dataset.drive='moving';caption.textContent='Das Fahrzeug fährt hinaus …';
   driveTimer=setTimeout(()=>{if(lab.dataset.mode==='abfahrt')done();},1760);
  },Math.max(delay,210));
 }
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
   currentIndex=index;
   clearTimeout(motionTimer);clearScan();clearDrive();
   if(lab.dataset.mode==='lift'&&!reduced.matches&&lab.dataset.raised==='true'){
    clearTimeout(exitTimer);
    lab.dataset.liftExit='';
    exitTimer=setTimeout(()=>delete lab.dataset.liftExit,1200);
   } else if(key==='lift') {clearTimeout(exitTimer);delete lab.dataset.liftExit;}
   lab.dataset.mode=key;
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
   const tab=buttons[index],bar=chapters.getBoundingClientRect(),box=tab.getBoundingClientRect();
   if(box.right>bar.right)chapters.scrollLeft+=box.right-bar.right;
   if(box.left<bar.left)chapters.scrollLeft-=bar.left-box.left;
   lab.querySelectorAll('[data-wk-copy]').forEach(p=>p.hidden=p.dataset.wkCopy!==key);
   if(key==='lift')raise(true);
   else if(key==='diagnose'){lab.dataset.raised='false';startScan('liftExit' in lab.dataset?900:0);}
   else if(key==='abfahrt'){lab.dataset.raised='false';depart('liftExit' in lab.dataset?950:210);}
   else {
    lab.dataset.raised='false';
    caption.textContent=key==='bremsen'?'Bremsscheibe freigelegt':'Fahrzeug steht bereit';
    setAction(key==='bremsen'?'Zur Hebebühne':'Bremsen ansehen','→');
   }
  }
  if(focus)buttons[index].focus();
 }
 buttons.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
 chapters.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const i=modes.indexOf(lab.dataset.mode);
  choose(e.key==='Home'?0:e.key==='End'?modes.length-1:(i+(e.key==='ArrowLeft'?modes.length-1:1))%modes.length,true);
 });
 next.addEventListener('click',()=>{
  if(lab.dataset.mode==='lift')raise(lab.dataset.raised!=='true');
  else if(lab.dataset.mode==='diagnose')startScan();
  else if(lab.dataset.mode==='abfahrt')depart();
  else choose(modes.indexOf(lab.dataset.mode)+1);
 });
 car.addEventListener('transitionend',e=>{if(e.propertyName==='transform'){clearTimeout(motionTimer);liftStatus();}});
 visual.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.pointerType!=='mouse')origin={id:e.pointerId,x:e.clientX,y:e.clientY};});
 visual.addEventListener('pointerup',e=>{
  if(!origin||origin.id!==e.pointerId)return;
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y;origin=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.25)choose(Math.min(modes.length-1,Math.max(0,modes.indexOf(lab.dataset.mode)+(dx<0?1:-1))));
 });
 visual.addEventListener('pointercancel',()=>origin=null);
 window.addEventListener('scroll',queueScroll,{passive:true});
 window.addEventListener('resize',updateTrack,{passive:true});
 reduced.addEventListener('change',updateTrack);
 if(typeof ResizeObserver==='function')new ResizeObserver(updateTrack).observe(lab);
 updateTrack();
})();
