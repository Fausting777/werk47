(() => {
 const lab=document.querySelector('.wk-lab'); if(!lab)return;
 const modes=['annahme','bremsen'];
 const buttons=[...lab.querySelectorAll('[data-wk]')];
 const chapters=lab.querySelector('.wk-chapters');
 const next=lab.querySelector('[data-wk-next]');
 const caption=lab.querySelector('[data-wk-caption]');
 const visual=lab.querySelector('.wk-visual');
 let origin=null;
 function select(index, focus=false){
  const key=modes[index];
  if(lab.dataset.mode===key){if(focus)buttons[index].focus();return;}
  lab.dataset.mode=key;
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  lab.querySelectorAll('[data-wk-copy]').forEach(p=>p.hidden=p.dataset.wkCopy!==key);
  caption.textContent=index?'Bremsscheibe freigelegt':'Fahrzeug steht bereit';
  next.firstChild.nodeValue=index?'Zurück zur Annahme ':'Bremsen ansehen ';
  next.lastElementChild.textContent=index?'←':'→';
  if(focus)buttons[index].focus();
 }
 buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
 chapters.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();select(e.key==='ArrowLeft'||e.key==='Home'?0:1,true);
 });
 next.addEventListener('click',()=>select(lab.dataset.mode==='annahme'?1:0));
 visual.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.pointerType!=='mouse')origin={id:e.pointerId,x:e.clientX,y:e.clientY};});
 visual.addEventListener('pointerup',e=>{
  if(!origin||origin.id!==e.pointerId)return;
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y;origin=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.25)select(dx<0?1:0);
 });
 visual.addEventListener('pointercancel',()=>origin=null);
})();
