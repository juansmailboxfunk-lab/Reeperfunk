
(function(){
"use strict";
var NS="http://www.w3.org/2000/svg";

function el(tag,cls,parent,text){
 var e=document.createElement(tag);
 e.className=cls||"";
 if(text!==undefined)e.textContent=text;
 if(parent)parent.appendChild(e);
 return e;
}
function svg(tag,attrs,parent){
 var e=document.createElementNS(NS,tag);
 Object.keys(attrs).forEach(function(k){
  e.setAttribute(k,attrs[k]);
 });
 if(parent)parent.appendChild(e);
 return e;
}
function clamp(v){return Math.max(0,Math.min(1,v));}

function motion(node,initial,positions,paint,notify,axis){
 var value=initial,active=false,start=0,base=0;
 function set(v,silent){
  v=clamp(Number(v)||0);
  if(positions>1)v=Math.round(v*(positions-1))/(positions-1);
  value=v;
  paint(v);
  node.setAttribute("aria-valuenow",Math.round(v*100));
  if(!silent&&notify)notify(v);
 }
 node.setAttribute("role","slider");
 node.setAttribute("tabindex","0");
 node.setAttribute("aria-valuemin","0");
 node.setAttribute("aria-valuemax","100");
 function begin(e){
  active=true;base=value;
  start=axis==="x"?e.clientX:e.clientY;
 }
 function move(e){
  if(!active)return;
  var delta=axis==="x"?e.clientX-start:start-e.clientY;
  set(base+delta/130);
 }
 node.addEventListener("mousedown",function(e){
  e.preventDefault();e.stopPropagation();begin(e);
 });
 document.addEventListener("mousemove",move);
 document.addEventListener("mouseup",function(){active=false;});
 node.addEventListener("touchstart",function(e){
  e.preventDefault();e.stopPropagation();begin(e.touches[0]);
 },{passive:false});
 node.addEventListener("touchmove",function(e){
  if(active){e.preventDefault();move(e.touches[0]);}
 },{passive:false});
 node.addEventListener("touchend",function(){active=false;});
 node.addEventListener("touchcancel",function(){active=false;});
 node.addEventListener("keydown",function(e){
  var d=e.key==="ArrowRight"||e.key==="ArrowUp"?1:
   e.key==="ArrowLeft"||e.key==="ArrowDown"?-1:0;
  if(!d)return;
  e.preventDefault();e.stopPropagation();
  set(value+d*(positions>1?1/(positions-1):0.025));
 });
 node.addEventListener("wheel",function(e){
  e.preventDefault();e.stopPropagation();
  set(value+(e.deltaY<0?1:-1)*
   (positions>1?1/(positions-1):0.025));
 },{passive:false});
 set(initial,true);
 return {set:set,get:function(){return value;}};
}

function wheel(parent,notify){
 var body=el("div","rf16-wheel",parent);
 var slot=el("div","rf16-wheel-slot",body);
 var roller=el("div","rf16-roller",slot);
 var ticks=el("div","rf16-wheel-index",body);
 body.setAttribute("aria-label","Edge tuning wheel");
 return motion(body,.5,0,function(v){
  roller.style.backgroundPosition="0 "+Math.round(v*180)+"px";
 },notify,"y");
}

function dial(parent,positions,notify){
 var body=el("div","rf16-dial",parent);
 var marks=svg("svg",{viewBox:"0 0 120 120"},body);
 var count=positions||9;
 for(var j=0;j<count;j++){
  var a=(-130+j*260/(count-1))*Math.PI/180;
  var x=60+49*Math.sin(a),y=60-49*Math.cos(a);
  svg("circle",{cx:x,cy:y,r:1.5,fill:"currentColor"},marks);
  if(positions){
   var t=svg("text",{
    x:60+57*Math.sin(a),y:63-57*Math.cos(a),
    "text-anchor":"middle","font-size":"10",
    fill:"currentColor"
   },marks);
   t.textContent=j+1;
  }
 }
 var recess=el("div","rf16-dial-recess",body);
 var knob=el("div","rf16-knob",recess);
 el("i","rf16-pointer",knob);
 body.setAttribute("aria-label",positions?"Programme selector":"Rotary control");
 return motion(body,.5,positions,function(v){
  knob.style.transform="rotate("+(-130+260*v)+"deg)";
 },notify,"y");
}

function scale(parent,notify){
 var body=el("div","rf16-scale",parent);
 var glass=el("div","rf16-scale-glass",body);
 var s=svg("svg",{viewBox:"0 0 360 76"},glass);
 function text(x,y,t,size,anchor){
  var n=svg("text",{x:x,y:y,"font-size":size,
   "text-anchor":anchor||"middle",fill:"currentColor"},s);
  n.textContent=t;
 }
 text(13,15,"FM",10,"start");
 text(347,15,"MHz",10,"end");
 for(var j=0;j<=40;j++){
  var x=22+j*316/40;
  var major=j%8===0;
  svg("line",{x1:x,x2:x,y1:major?46:52,y2:63,
   stroke:"currentColor","stroke-width":major?1.2:.65},s);
  if(major)text(x,39,88+j/2,12);
 }
 var needle=svg("line",{
  x1:180,x2:180,y1:16,y2:69,
  stroke:"#c65b32","stroke-width":3
 },s);
 body.setAttribute("aria-label","Tuning scale");
 var m=motion(body,.5,0,function(v){
  var x=22+316*v;
  needle.setAttribute("x1",x);
  needle.setAttribute("x2",x);
 },notify,"x");
 return m;
}

function keys(parent,notify){
 var bank=el("div","rf16-keys",parent);
 var names=["POWER","PLAY","STOP","PREV","NEXT"];
 var symbols=["●","▶","■","◀◀","▶▶"];
 var buttons=[];
 var powered=false,playing=false;
 function paint(){
  buttons[0].classList.toggle("rf16-on",powered);
  buttons[1].classList.toggle("rf16-on",playing);
  buttons[2].classList.toggle("rf16-on",powered&&!playing);
  buttons[0].setAttribute("aria-pressed",String(powered));
  buttons[1].setAttribute("aria-pressed",String(playing));
 }
 names.forEach(function(name,i){
  var b=el("button","rf16-key",bank,symbols[i]);
  b.type="button";
  b.setAttribute("aria-label",name);
  b.addEventListener("mousedown",function(e){e.stopPropagation();});
  b.addEventListener("touchstart",function(e){e.stopPropagation();});
  b.addEventListener("click",function(e){
   e.stopPropagation();
   if(i===0){powered=!powered;if(!powered)playing=false;}
   if(i===1){powered=true;playing=true;}
   if(i===2)playing=false;
   paint();
   if(notify)notify(name,{powered:powered,playing:playing});
  });
  buttons.push(b);
 });
 paint();
 bank.setState=function(on,live){powered=on;playing=live;paint()};
 return bank;
}

function grille(parent){
 return el("div","rf16-grille",parent);
}

function create(id){
 var root=el("div","rf16-study rf16-"+id);
 root.setAttribute("data-finish","ivory");
 var face=el("div","rf16-face",root);
 var controls={};
 function changed(name,v){
  if(typeof root.onValueChange==="function")
   root.onValueChange(name,v);
 }
 function tuning(v){changed("tuning",v);}
 function volume(v){changed("volume",v);}
 function transport(name,state){
  if(typeof root.onAction==="function")root.onAction(name,state);
 }
 if(id==="DIA-22"){
  controls.tuning=wheel(face,tuning);
 }else if(id==="DIA-23"){
  controls.programme=dial(face,5,function(v){
   changed("programme",1+Math.round(v*4));
  });
 }else if(id==="SCL-16"){
  controls.tuning=scale(face,tuning);
 }else if(id==="REC-17"){
  var bank=keys(face,transport);
  root.setState=function(on,live){
   bank.setState(on,live);
  };
 }else if(id==="ARC-17"){
  var joint=el("div","rf16-joint",face);
  for(var i=0;i<4;i++)el("div","rf16-tile",joint);
  root.setSpacing=function(n){
   joint.style.gap=Math.max(2,Math.min(18,Number(n)||4))+"px";
  };
 }else if(id==="ASM-18"){
  grille(face);
  var side=el("div","rf16-side",face);
  controls.tuning=dial(side,0,tuning);
  controls.volume=dial(side,0,volume);
 }else if(id==="ASM-19"){
  grille(face);
  var centre=el("div","rf16-centre",face);
  controls.tuning=scale(centre,tuning);
  keys(centre,transport);
  controls.volume=dial(face,0,volume);
 }
 root.setFinish=function(name){
  if(["ivory","sage","grey","charcoal","orange"].indexOf(name)>=0)
   root.setAttribute("data-finish",name);
 };
 root.setValue=function(name,v){
  if(controls[name])controls[name].set(v,true);
 };
 root.getValue=function(name){
  return controls[name]?controls[name].get():null;
 };
 return root;
}
window.RFArchitectural={create:create};
})();
