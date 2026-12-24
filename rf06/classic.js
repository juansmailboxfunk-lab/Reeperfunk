
(function(){
"use strict";

function el(tag,cls,text){
 var e=document.createElement(tag);
 e.className=cls||"";
 if(text)e.textContent=text;
 return e;
}

function svg(tag,attrs){
 var e=document.createElementNS(
  "http://www.w3.org/2000/svg",tag);
 Object.keys(attrs||{}).forEach(function(k){
  e.setAttribute(k,attrs[k]);
 });
 return e;
}

function create(id){
 var family=id.split("-")[0];
 var n=Number(id.split("-")[1]);
 var root=el("div","rfc-study rfc-"+family+" rfc-"+id);
 var brand=el("div","rfc-brand","REEPERFUNK");
 var assembly=el("div","rfc-assembly");
 var status=el("div","rfc-status","READY");
 var editor=el("div","rfc-editor");
 var controls=[];

 root.style.setProperty("--rfc-accent","#d16637");
 root.style.setProperty("--rfc-ivory","#eae6d8");
 root.style.setProperty("--rfc-size","48px");
 root.style.setProperty("--rfc-depth","5px");
 root.style.setProperty("--rfc-spacing","10px");
 root.style.setProperty("--rfc-radius","3px");

 function select(button,label){
  controls.forEach(function(b){
   b.classList.remove("selected");
   b.setAttribute("aria-pressed","false");
  });
  button.classList.add("selected");
  button.setAttribute("aria-pressed","true");
  status.textContent=label;
 }

 function circular(){
  var counts=[1,1,1,4,4,5,1,3,3,1,1,2,3,4,1,3];
  var sizes=[58,48,54,32,37,25,76,38,43,66,54,52,32,36,45,46];
  var count=counts[n-1];

  root.style.setProperty("--rfc-size",sizes[n-1]+"px");

  if([3,4,14,15].indexOf(n)>=0){
   root.classList.add("flush");
   root.style.setProperty("--rfc-depth","2px");
  }

  if(n===13)assembly.classList.add("vertical");

  for(var i=0;i<count;i++){
   (function(j){
    var unit=el("div","rfc-unit");
    var socket=el("div","rfc-round-socket");
    var b=el("button","rfc-round");
    var face=el("span","rfc-face");
    var label=n===7?"POWER":
     n===8?["PREV","PLAY","NEXT"][j]:
     count===1?"SELECT":String(j+1);

    b.type="button";
    b.setAttribute("aria-label",label);
    b.setAttribute("aria-pressed","false");

    if(n===2||n===15||(count>1&&j===1&&n!==8))
     b.classList.add("orange");

    if(n===8)b.classList.add("graphite");
    if(n===11)b.classList.add("metal");

    if(n===9){
     face.appendChild(el("i","rfc-lamp"));
    }

    if(n===10){
     face.appendChild(el("i","rfc-inner-circle"));
    }

    if(n===7){
     face.appendChild(el("span","rfc-symbol","I / O"));
    }

    if(n===16){
     socket.style.width=(32+j*12)+"px";
     socket.style.height=(32+j*12)+"px";
    }

    b.appendChild(face);
    socket.appendChild(b);
    unit.appendChild(socket);
    unit.appendChild(el("span","rfc-label",label));
    assembly.appendChild(unit);
    controls.push(b);

    b.onclick=function(){
     select(b,label+" / ACTIVE");
    };
   })(i);
  }
 }

 function dial(){
  var sizes=[88,48,65,84,66,48,80,92,58,48,
   56,60,78,58,38,90,74,65,48,84];

  var count=[11,18,19].indexOf(n)>=0?2:1;

  root.style.setProperty("--rfc-size",sizes[n-1]+"px");

  if(n===8||n===5||n===14){
   root.style.setProperty("--rfc-depth","2px");
  }

  if(n===19)assembly.classList.add("vertical");

  for(var i=0;i<count;i++){
   (function(j){
    var unit=el("div","rfc-unit");
    var surround=el("div","rfc-dial-surround");
    var scale=svg("svg",{
     viewBox:"0 0 120 120",
     "class":"rfc-dial-scale"
    });

    var ticks=n===12?6:n===13||n===20?41:21;

    for(var k=0;k<ticks;k++){
     var a=(-225+k*270/(ticks-1))*Math.PI/180;
     var r=k%5===0?49:53;
     scale.appendChild(svg("line",{
      x1:60+r*Math.cos(a),
      y1:60+r*Math.sin(a),
      x2:60+57*Math.cos(a),
      y2:60+57*Math.sin(a),
      stroke:"#70786c",
      "stroke-width":k%5===0?1.2:.7
     }));
    }

    var socket=el("div","rfc-dial-socket");
    var knob=el("div","rfc-knob");
    var face=el("div","rfc-face");
    var marker=el("i","rfc-marker");
    var value=35;

    knob.tabIndex=0;
    knob.setAttribute("role","slider");
    knob.setAttribute("aria-valuemin","0");
    knob.setAttribute("aria-valuemax","100");
    knob.setAttribute("aria-label","Rotary control");

    if([2,10,14].indexOf(n)>=0)
     knob.classList.add("orange");

    if([3,15].indexOf(n)>=0)
     knob.classList.add("metal");

    if([6,16].indexOf(n)>=0)
     knob.classList.add("graphite");

    if([4,16,20].indexOf(n)>=0)
     knob.classList.add("ribbed");

    if([9,10].indexOf(n)>=0)
     face.appendChild(el("i","rfc-pointer"));

    face.appendChild(marker);
    knob.appendChild(face);

    if(n===7||n===18){
     var inner=el("button","rfc-concentric");
     var innerValue=0;
     inner.type="button";
     inner.setAttribute("aria-label","Inner selector");
     inner.onclick=function(e){
      e.stopPropagation();
      innerValue=(innerValue+45)%360;
      inner.style.transform="rotate("+innerValue+"deg)";
      status.textContent="INNER / "+innerValue;
     };
     knob.appendChild(inner);
    }

    root.setVolume = v => update(v,true);
    function update(v,silent){
     value=Math.max(0,Math.min(100,v));
     if(n===12)value=Math.round(value/20)*20;
     knob.style.transform=
      "rotate("+(-135+value*2.7)+"deg)";
     knob.setAttribute("aria-valuenow",Math.round(value));
     if(!silent && root.onVolume) root.onVolume(value);
     status.textContent=n===20?
      (87.5+value*.205).toFixed(1)+" MHz":
      "SETTING / "+Math.round(value);
    }

    var startY=0,startX=0,startValue=0,drag=false;

    function start(x,y){
     drag=true;
     startY=y;
     startX=x;
     startValue=value;
    }

    function move(x,y){
     if(drag)update(startValue+
      (startY-y+x-startX)*.6);
    }

    knob.addEventListener("mousedown",function(e){
     if(e.target.classList.contains("rfc-concentric"))return;
     start(e.clientX,e.clientY);
     e.preventDefault();
    });

    window.addEventListener("mousemove",function(e){
     move(e.clientX,e.clientY);
    });

    window.addEventListener("mouseup",function(){
     drag=false;
    });

    knob.addEventListener("touchstart",function(e){
     if(e.target.classList.contains("rfc-concentric"))return;
     start(e.touches[0].clientX,e.touches[0].clientY);
     e.preventDefault();
    },{passive:false});

    knob.addEventListener("touchmove",function(e){
     move(e.touches[0].clientX,e.touches[0].clientY);
     e.preventDefault();
    },{passive:false});

    knob.addEventListener("touchend",function(){
     drag=false;
    });

    knob.addEventListener("touchcancel",function(){
     drag=false;
    });

    knob.addEventListener("keydown",function(e){
     if(e.key==="ArrowRight"||e.key==="ArrowUp"){
      update(value+(n===12?20:2));
      e.preventDefault();
     }
     if(e.key==="ArrowLeft"||e.key==="ArrowDown"){
      update(value-(n===12?20:2));
      e.preventDefault();
     }
    });

    knob.addEventListener("wheel",function(e){
     update(value+(e.deltaY<0?2:-2));
     e.preventDefault();
    },{passive:false});

    socket.appendChild(knob);
    surround.appendChild(scale);
    surround.appendChild(socket);
    unit.appendChild(surround);

    unit.appendChild(el("span","rfc-label",
     count===2?(j===0?"VOLUME":"BALANCE"):
     n===20?"FREQUENCY":"TUNING"));

    assembly.appendChild(unit);
    update(value);
   })(i);
  }
 }

 function switches(){
  var vertical=[3,12,15].indexOf(n)>=0;
  var rocker=[6,7,13].indexOf(n)>=0;
  var toggle=[9,10].indexOf(n)>=0;
  var count=[8,15,16].indexOf(n)>=0?2:1;
  var positions=[4,12].indexOf(n)>=0?3:2;

  for(var i=0;i<count;i++){
   (function(j){
    var unit=el("div","rfc-unit");
    var housing=el("div","rfc-switch");
    var track=el("div","rfc-track");
    var handle=el("button","rfc-handle");
    var state=0;

    handle.type="button";
    handle.setAttribute("aria-label","Mode switch");

    if(vertical)housing.classList.add("vertical");
    if(rocker)housing.classList.add("rocker");
    if(toggle)housing.classList.add("toggle");
    if([1,3,7,11,14].indexOf(n)>=0||
      (n===16&&j===1)){
     handle.classList.add("orange");
    }
    if(n===9)handle.classList.add("metal");
    if(n===10)handle.classList.add("graphite");
    if(n===5)housing.classList.add("mini");
    if(n===14)housing.classList.add("shallow");

    if(n===13)handle.appendChild(el("i","rfc-lamp"));

    var legend=el("div","rfc-switch-labels");
    var labels=positions===3?
     ["LIVE","AUTO","MEM"]:["OFF","ON"];

    labels.forEach(function(label,index){
     var b=el("button","rfc-position",label);
     b.type="button";
     b.onclick=function(){update(index)};
     legend.appendChild(b);
    });

    function update(v){
     state=Math.max(0,Math.min(positions-1,v));
     var pct=state*100/(positions-1);
     housing.style.setProperty("--position",pct+"%");
     housing.setAttribute("data-state",state);
     handle.setAttribute("aria-pressed",String(state>0));
     status.textContent=labels[state];
    }

    handle.onclick=function(){
     update((state+1)%positions);
    };

    handle.onkeydown=function(e){
     if(e.key==="ArrowRight"||e.key==="ArrowUp"){
      update(state+1);e.preventDefault();
     }
     if(e.key==="ArrowLeft"||e.key==="ArrowDown"){
      update(state-1);e.preventDefault();
     }
    };

    track.appendChild(handle);
    housing.appendChild(track);
    unit.appendChild(housing);
    unit.appendChild(legend);
    assembly.appendChild(unit);
    update(0);
   })(i);
  }
 }

 function setting(name,input){
  var row=el("label","rfc-setting");
  row.appendChild(el("span","",name));
  row.appendChild(input);
  editor.appendChild(row);
 }

 function range(name,prop,min,max,val){
  var input=el("input");
  input.type="range";
  input.min=min;
  input.max=max;
  input.value=val;
  input.oninput=function(){
   root.style.setProperty(prop,input.value+"px");
  };
  setting(name,input);
 }

 function color(name,prop,val){
  var input=el("input");
  input.type="color";
  input.value=val;
  input.oninput=function(){
   root.style.setProperty(prop,input.value);
  };
  setting(name,input);
 }

 if(family==="CIR")circular();
 if(family==="DIA")dial();
 if(family==="SWT")switches();

 color("Accent","--rfc-accent","#d16637");
 color("Body","--rfc-ivory","#eae6d8");

 if(family!=="SWT"){
  range("Diameter","--rfc-size",24,100,
   parseInt(root.style.getPropertyValue("--rfc-size")));
 }else{
  range("Size","--rfc-size",30,85,48);
  range("Radius","--rfc-radius",0,10,3);
 }

 range("Depth","--rfc-depth",1,10,
  parseInt(root.style.getPropertyValue("--rfc-depth")));

 range("Spacing","--rfc-spacing",3,24,10);

 var edit=el("button","rfc-edit","Edit component");
 edit.type="button";
 editor.hidden=true;

 edit.onclick=function(){
  editor.hidden=!editor.hidden;
  edit.textContent=editor.hidden?
   "Edit component":"Close editor";
 };

 root.appendChild(brand);
 root.appendChild(assembly);
 root.appendChild(status);
 root.appendChild(edit);
 root.appendChild(editor);

 return root;
}

window.RFClassic={create:create};
})();
