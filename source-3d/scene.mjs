import {Scene,PerspectiveCamera,WebGLRenderer,Group,Mesh,MeshStandardMaterial,BoxGeometry,Color,HemisphereLight,DirectionalLight,CanvasTexture,SRGBColorSpace,PlaneGeometry,MeshBasicMaterial,DoubleSide} from 'three';

export function mountBook(canvas){
 const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 const scene=new Scene(),camera=new PerspectiveCamera(36,1,.1,40);
 camera.position.set(.55,.85,8.6);camera.lookAt(.1,0,0);
 const book=new Group();scene.add(book);
 const hemi=new HemisphereLight(0xf9efd7,0x385a4c,2.25);scene.add(hemi);
 const key=new DirectionalLight(0xffebc2,2.1);key.position.set(-3,5,6);scene.add(key);
 const rim=new DirectionalLight(0xa3c5b1,1);rim.position.set(3,0,-1);scene.add(rim);
 const standard=color=>new MeshStandardMaterial({color:new Color(color),roughness:.83});
 const cream=standard('#d9d0b6'),shade=standard('#c4b99d'),back=standard('#385545'),edge=standard('#d9c28c');
 const dims={w:2.45,h:3.22};
 const addBox=(g,w,h,d,material,x,y,z)=>{const o=new Mesh(new BoxGeometry(w,h,d),material);o.position.set(x,y,z);g.add(o);return o;};
 addBox(book,2.54,3.29,.10,back,0,0,-.16);
 addBox(book,2.42,3.14,.18,cream,-.012,0,-.035);
 for(let i=0;i<5;i++){addBox(book,2.40,3.145,.009,i%2?cream:shade,-.016,0,-.087+i*.031);}
 addBox(book,.085,3.29,.20,back,-1.215,0,-.037);
 const cover=new Group();cover.position.set(-dims.w/2,0,.08);book.add(cover);
 addBox(cover,2.53,3.30,.07,cream,1.221,0,0);
 addBox(cover,.04,3.20,.02,edge,.110,0,.047);
 function printArt(front){
  const art=document.createElement('canvas');art.width=768;art.height=1000;
  const c=art.getContext('2d');
  c.fillStyle=front?'#e5dcc2':'#e9e1cd';c.fillRect(0,0,768,1000);
  for(let i=0;i<4300;i++){const x=(i*179+71)%768,y=(i*i*17+53*i)%1000;c.fillStyle=i%2?'rgba(87,73,51,.05)':'rgba(255,255,255,.23)';c.fillRect(x,y,1+(i%4),1);}
  c.strokeStyle='#768172';c.lineWidth=1.8;c.strokeRect(48,52,672,896);
  c.fillStyle='#293d34';c.font='600 21px monospace';c.fillText(front?'THE PERSONAL EDITION':'TABLE OF CONTENTS',80,112);
  c.fillStyle='#21342b';c.font='italic 66px Georgia';c.fillText(front?'SongQ-Young':'Open Notes',79,232);
  c.strokeStyle='#a19876';c.beginPath();c.moveTo(82,267);c.lineTo(683,267);c.stroke();
  if(front){
   c.save();c.translate(384,530);
   c.strokeStyle='#455d4b';c.lineWidth=2;
   for(let i=0;i<9;i++){c.save();c.rotate(i*Math.PI/9);c.beginPath();c.ellipse(0,0,235,87,0,0,2*Math.PI);c.stroke();c.restore();}
   c.fillStyle='#b08648';for(let i=0;i<12;i++){const a=i*2.399;c.beginPath();c.arc(212*Math.cos(a),167*Math.sin(a),3+i%2,0,Math.PI*2);c.fill();}
   c.restore();
  }else{
   c.font='34px Georgia';['01  Things I made','02  Things I read','03  Things I changed my mind about'].forEach((t,i)=>{const y=370+i*145;c.fillText(t,82,y);c.beginPath();c.moveTo(82,y+28);c.lineTo(682,y+28);c.stroke();});
  }
  c.font='600 21px monospace';c.fillStyle='#536153';c.fillText(front?'VOL. 01     /     NOTES IN PROGRESS':'ISSUE 01    /    CONTINUED INSIDE',80,891);
  const texture=new CanvasTexture(art);texture.colorSpace=SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  return texture;
 }
 const image=(parent,front,x,z)=>{
  const material=new MeshBasicMaterial({map:printArt(front),side:DoubleSide});const mesh=new Mesh(new PlaneGeometry(2.39,3.12),material);mesh.position.set(x,0,z);parent.add(mesh);
 };
 image(cover,true,1.232,.037);
 image(book,false,.01,.057);
 const query=matchMedia('(pointer: fine)');let mx=0,my=0,openedAt=0,disposed=false,lastWidth=0,lastHeight=0,begin=performance.now();
 const move=e=>{if(!query.matches||openedAt)return;const r=canvas.getBoundingClientRect();mx=((e.clientX-r.left)/Math.max(r.width,1)-.5)*.24;my=((e.clientY-r.top)/Math.max(r.height,1)-.5)*.18;};
 const leave=()=>{mx=0;my=0;};
 const wrap=canvas.parentElement;
 wrap.addEventListener('pointermove',move,{passive:true});wrap.addEventListener('pointerleave',leave);
 function frame(now){
  if(disposed)return;
  const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;
  if(w!==lastWidth||h!==lastHeight){lastWidth=w;lastHeight=h;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();camera.position.z=camera.aspect<.92?10:8.6;}
  const t=(now-begin)/1000,progress=openedAt?Math.min((now-openedAt)/470,1):0;
  const ease=1-Math.pow(1-progress,3);
  cover.rotation.y=-2.35*ease;
  book.rotation.x+=(-.21+Math.sin(t*.9)*.055+my-book.rotation.x)*.065;
  book.rotation.y+=(-.31+Math.sin(t*.65)*.19+mx+ease*.3-book.rotation.y)*.055;
  book.rotation.z=.15+Math.sin(t*.83)*.022-ease*.16;
  book.position.y=Math.sin(t*1.5)*.18;
  book.position.x=-.04+ease*.46;
  renderer.render(scene,camera);
 }
 frame(performance.now());renderer.setAnimationLoop(frame);
 return {pause(value){renderer.setAnimationLoop(value?null:frame);},open(){openedAt=performance.now();},dispose(){if(disposed)return;disposed=true;renderer.setAnimationLoop(null);wrap.removeEventListener('pointermove',move);wrap.removeEventListener('pointerleave',leave);const materials=new Set();scene.traverse(obj=>{obj.geometry?.dispose();if(obj.material)materials.add(obj.material);});materials.forEach(m=>{m.map?.dispose();m.dispose();});renderer.dispose();}};
}
