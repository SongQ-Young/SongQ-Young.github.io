(()=>{
 const box=document.querySelector('#notebook-intro'),main=document.querySelector('#main');
 if(!box||!main||typeof box.showModal!=='function')return;
 const stage=document.querySelector('#intro-stage'),canvas=document.querySelector('#intro-canvas'),go=document.querySelector('#intro-enter'),skip=document.querySelector('#intro-skip'),pause=document.querySelector('#intro-pause'),replay=document.querySelector('#intro-replay');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');let seen=false, book=null,view=0, leaving=false,paused=false,timer;
 const key='songq-intro-seen-v1';
 try{seen=sessionStorage.getItem(key)==='1';}catch{}
 replay.hidden=false;
 function staticOnly(){
  book?.dispose();book=null;
  pause.hidden=true;delete stage.dataset.render;
 }
 function loadBook(seq){
  if(reduce.matches||!box.open||seq!==view||leaving)return;
  const ready=()=>{
   if(reduce.matches||!box.open||seq!==view||leaving)return;
   try{
    book=window.NotebookIntro.mountBook(canvas);stage.dataset.render='webgl';pause.hidden=false;
   }catch{staticOnly();}
  };
  if(window.NotebookIntro){ready();return;}
  const inline=document.querySelector('#intro-source');
  if(inline){const tag=document.createElement('script');tag.text=inline.textContent;document.head.append(tag);ready();return;}
  const external=document.createElement('script');external.src=new URL('./notebook.bundle.js',document.currentScript?.src||new URL('js/intro.js',location.href)).href;
  external.addEventListener('load',ready,{once:true});document.head.append(external);
 }
 function show(){
  if(box.open)return;view++;paused=false;pause.textContent='暂停动画';leaving=false;
  box.showModal();const seq=view;
  if(!reduce.matches){
   if('requestIdleCallback' in window)window.requestIdleCallback(()=>loadBook(seq),{timeout:350});
   else window.setTimeout(()=>loadBook(seq),50);
  }
 }
 function finish(){
  clearTimeout(timer);staticOnly();delete box.dataset.closing;
  if(box.open)box.close();
  main.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
 }
 function enter(animate){
  if(leaving){if(!animate)finish();return;}
  view++;leaving=true;
  try{sessionStorage.setItem(key,'1');}catch{}
  if(animate&&!reduce.matches&&book&&!paused){book.open();box.dataset.closing='';timer=setTimeout(finish,470);}
  else finish();
 }
 go.addEventListener('click',()=>enter(true));skip.addEventListener('click',()=>enter(false));
 box.addEventListener('cancel',e=>{e.preventDefault();enter(false);});
 replay.addEventListener('click',show);
 pause.addEventListener('click',()=>{if(!book)return;paused=!paused;book.pause(paused);pause.textContent=paused?'继续动画':'暂停动画';});
 reduce.addEventListener?.('change',()=>{if(reduce.matches){if(leaving)finish();else staticOnly();}});
 if(!seen&&!location.hash)show();
})();
