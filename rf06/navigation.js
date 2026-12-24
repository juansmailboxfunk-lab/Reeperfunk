// One gesture owns one destination. Navigation never changes the audio view.
function installTowerNavigation(app,faces,changed){
 'use strict';
 const banks=faces.map(face=>face.shadowRoot.querySelector('.bank'));
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const active=()=>document.documentElement.classList.contains('rf');
 const y=()=>window.pageYOffset;
 const height=()=>window.innerHeight;
 const top=k=>Math.round(faces[k].getBoundingClientRect().top+y()-8);
 const bottom=k=>top(k)+Math.max(0,Math.ceil(faces[k].getBoundingClientRect().height-height()+16));
 const bound=(v,a,b)=>Math.max(a,Math.min(v,b));
 let offset=0,viewport=window.innerWidth,viewportHeight=height();
 let index=0,frame=0,touch=null,wheel=null,idle,resize,manual;
 function mark(k){
  index=k;
  changed(k);
  banks.forEach(bank=>{
   for(let j=0;j<faces.length;j++)bank.children[j].setAttribute('aria-pressed',String(j===k));
  });
 }
 function cancel(){
  cancelAnimationFrame(frame);frame=0;
  clearTimeout(manual);clearTimeout(idle);
  touch=wheel=null;
 }
 function settle(k,target){
  cancelAnimationFrame(frame);frame=0;
  clearTimeout(manual);
  mark(k);
  offset=Math.max(0,target-top(k));
  const from=y(),distance=target-from;
  const duration=reduced.matches||Math.abs(distance)<2?0:Math.min(340,170+Math.abs(distance)*.15);
  const start=performance.now();
  function tick(time){
   const t=duration?bound((time-start)/duration,0,1):1;
   window.scrollTo(0,Math.round(from+distance*(1-Math.pow(1-t,3))));
   frame=t<1?requestAnimationFrame(tick):0;
  }
  tick(start);
 }
 function select(k){
  cancel();
  k=bound(k,0,faces.length-1);
  settle(k,top(k));
 }
 function layout(){
  if(!active()||!height())return;
  const last=faces[faces.length-1];
  // Leave enough travel for even a short final module to align at 8px.
  app.style.paddingBottom=Math.max(8,Math.ceil(height()-8-last.getBoundingClientRect().height))+'px';
  if(!frame&&!touch&&!wheel){
   const focused=faces[index].shadowRoot.activeElement;
   if(focused&&/INPUT|SELECT|TEXTAREA/.test(focused.tagName))return;
   offset=Math.min(offset,bottom(index)-top(index));
   window.scrollTo(0,top(index)+offset);
  }
 }
 // Oversize modules have a continuous reading range. Reach its edge before
 // changing cabinets, even on a large flick.
 function advance(origin,delta){
  const dir=Math.sign(delta);
  const edge=dir>0?bottom(index):top(index);
  if(dir*(edge-origin)>2){
   const step=Math.min(height()*.82,Math.max(80,Math.abs(delta)*1.6));
   settle(index,bound(origin+step*dir,top(index),bottom(index)));
  }else if(faces[index+dir]){
   settle(index+dir,dir>0?top(index+dir):bottom(index+dir));
  }else settle(index,edge);
 }
 function protectedPath(e){
  const path=e.composedPath?e.composedPath():[e.target];
  return path.some(el=>el.nodeType===1&&(
   el.matches('input,select,textarea,[role=slider],.rf16-wheel,.rf05-shutter,.crate,.artwork,#enlarged,#tuner,#volume,#monitor,#screen')||
   (el.scrollHeight>el.clientHeight+1&&/auto|scroll/.test(getComputedStyle(el).overflowY)&&el!==document.body&&el!==document.documentElement)
  ));
 }
 function blocked(e){
  return !active()||e.defaultPrevented||!$('sheet').hidden||!$('lightbox').hidden||!$('memoryConfirm').hidden;
 }
 app.addEventListener('touchstart',e=>{
  touch=null;
  if(blocked(e)||e.touches.length!==1||protectedPath(e))return;
  const t=e.touches[0];
  touch={x:t.clientX,y:t.clientY,origin:y(),busy:!!frame,axis:''};
  clearTimeout(manual);
 },{passive:true});
 app.addEventListener('touchmove',e=>{
  if(!touch)return;
  if(e.touches.length!==1){touch=null;return}
  const t=e.touches[0],dx=touch.x-t.clientX,dy=touch.y-t.clientY;
  if(!touch.axis&&Math.max(Math.abs(dx),Math.abs(dy))>=6)touch.axis=Math.abs(dx)>Math.abs(dy)*1.3?'x':'y';
  if(e.cancelable)e.preventDefault();
  if(!touch.busy&&touch.axis==='y'){
   window.scrollTo(0,touch.origin+bound(dy,-height()*.55,height()*.55));
  }
 },{passive:false});
 app.addEventListener('touchend',e=>{
  const g=touch;touch=null;
  if(!g||g.busy||!g.axis)return;
  if(e.cancelable)e.preventDefault();
  const t=e.changedTouches[0],dx=g.x-t.clientX,dy=g.y-t.clientY;
  if(g.axis==='x'&&Math.abs(dx)>48&&Math.abs(dx)>1.4*Math.abs(dy))select(index+Math.sign(dx));
  else if(g.axis==='y'&&Math.abs(dy)>=bound(height()*.085,40,78))advance(g.origin,dy);
  else settle(index,g.origin);
 },{passive:false});
 app.addEventListener('touchcancel',()=>{
  const g=touch;touch=null;
  if(g&&!g.busy)settle(index,g.origin);
 });
 app.addEventListener('wheel',e=>{
  if(blocked(e)||e.ctrlKey||e.metaKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  if(!wheel&&protectedPath(e)){
   if(!e.composedPath||!e.composedPath().some(el=>el.nodeType===1&&el!==document.body&&el!==document.documentElement&&el.scrollHeight>el.clientHeight&&/auto|scroll/.test(getComputedStyle(el).overflowY)))e.preventDefault();
   return;
  }
  if(e.cancelable)e.preventDefault();
  if(!wheel)wheel={origin:y(),sum:0,done:!!frame};
  clearTimeout(idle);
  idle=setTimeout(()=>{
   const g=wheel;wheel=null;
   if(g&&!g.done)settle(index,g.origin);
  },190);
  if(wheel.done)return;
  wheel.sum+=e.deltaY*(e.deltaMode===1?20:e.deltaMode===2?height():1);
  if(Math.abs(wheel.sum)>=48){
   wheel.done=true;
   advance(wheel.origin,wheel.sum);
  }
 },{passive:false});
 // Native scrollbar, keyboard, and older WebKit without cancellable gestures.
 window.addEventListener('scroll',()=>{
  if(!active()||frame||touch||wheel)return;
  clearTimeout(manual);
  manual=setTimeout(()=>{
   if(!active()||frame||touch||wheel)return;
   let nearest=index,distance=Infinity;
   faces.forEach((face,k)=>{
    const d=Math.abs(y()-bound(y(),top(k),bottom(k)));
    if(d<distance){distance=d;nearest=k}
   });
   settle(nearest,bound(y(),top(nearest),bottom(nearest)));
  },140);
 },{passive:true});
 function resized(){
  if(viewport!==window.innerWidth||viewportHeight!==height()){
   viewport=window.innerWidth;viewportHeight=height();
   cancel();
   offset=0;
  }
  clearTimeout(resize);
  resize=setTimeout(()=>{clearTimeout(manual);layout()},80);
 }
 window.addEventListener('resize',resized);
 window.addEventListener('orientationchange',resized);
 window.addEventListener('load',layout);
 if(window.ResizeObserver){
  const observer=new ResizeObserver(resized);
  faces.forEach(face=>observer.observe(face));
 }else{
  app.addEventListener('click',()=>setTimeout(layout,410));
 }
 mark(0);
 return {select,cancel,layout};
}
