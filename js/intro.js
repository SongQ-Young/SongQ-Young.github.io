(()=>{
 const box=document.querySelector('#cinema-intro'),main=document.querySelector('#main');
 if(!box||!main||typeof box.showModal!=='function')return;
 const scene=box.querySelector('.cinema-scene'),img=box.querySelector('img'),replayButtons=document.querySelectorAll('[data-intro-replay]');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),key='songq-cinema-seen-v1';
 let seen=false,closing=false,timer,pending,trigger;
 try{seen=sessionStorage.getItem(key)==='1';}catch{}
 function show(from){
  if(box.open)return;
  trigger=from;closing=false;delete box.dataset.opening;box.showModal();
  if(!img.hasAttribute('src')){
   img.addEventListener('load',()=>{scene.dataset.loaded='';},{once:true});
   img.src=img.dataset.src;
   if(img.complete&&img.naturalWidth)scene.dataset.loaded='';
  }
 }
 function finish(){
  clearTimeout(timer);if(pending)cancelAnimationFrame(pending);pending=null;delete box.dataset.opening;
  if(box.open)box.close();
  if(trigger){trigger.focus({preventScroll:true});trigger=null;}
  else{main.focus({preventScroll:true});window.scrollTo(0,0);}
 }
 function leave(animate){
  if(closing){if(!animate)finish();return;}
  closing=true;try{sessionStorage.setItem(key,'1');}catch{}
  if(animate&&!reduce.matches&&img.complete&&img.naturalWidth){
   const current=getComputedStyle(img).transform;
   img.style.transform=current;img.style.animation='none';
   pending=requestAnimationFrame(()=>{
    pending=null;if(!box.open)return;
    img.style.transform='';box.dataset.opening='';timer=setTimeout(()=>{img.style.animation='';finish();},680);
   });
  }else finish();
 }
 box.querySelector('#intro-enter').addEventListener('click',()=>leave(true));
 box.querySelector('#intro-skip').addEventListener('click',()=>leave(false));
 box.addEventListener('cancel',e=>{e.preventDefault();leave(false);});
 replayButtons.forEach(button=>{
  button.hidden=false;
  button.addEventListener('click',()=>{img.style.animation='';img.style.transform='';show(button);});
 });
 reduce.addEventListener?.('change',()=>{if(reduce.matches&&closing)finish();});
 if(!seen&&!location.hash)show();
})();
