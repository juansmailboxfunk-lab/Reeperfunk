
(function(){
"use strict";

function el(tag,cls,text){
 var e=document.createElement(tag);
 e.className=cls||"";
 if(text)e.textContent=text;
 return e;
}

function svg(tag,attrs,text){
 var e=document.createElementNS(
  "http://www.w3.org/2000/svg",tag);
 Object.keys(attrs||{}).forEach(function(k){
  e.setAttribute(k,attrs[k]);
 });
 if(text)e.textContent=text;
 return e;
}

function create(id){
 var family=id.split("-")[0];
 var n=Number(id.split("-")[1]);
 var root=el("div","rfm-study rfm-"+id);
 var brand=el("div","rfm-brand","REEPERFUNK");
 var assembly=el("div","rfm-assembly");
 var status=el("div","rfm-status","READY");
 var editor=el("div","rfm-editor");

 root.style.setProperty("--rfm-face","#eee7d2");
 root.style.setProperty("--rfm-ink","#454b40");
 root.style.setProperty("--rfm-accent","#d16637");
 root.style.setProperty("--rfm-size","100%");
 root.style.setProperty("--rfm-lamp","#e9ac62");
 root.style.setProperty("--rfm-lens","14px");
 root.style.setProperty("--rfm-radius","3px");

 function meters(){
  var circular=[1,4,7,11,12].indexOf(n)>=0;
  var vertical=n===6;
  var count=n===3||n===11?2:1;
  var needles=[];

  if(n===7){
   root.style.setProperty("--rfm-face","#303b31");
   root.style.setProperty("--rfm-ink","#d4dfcb");
  }

  if(n===10)
   root.style.setProperty("--rfm-face","#f0dfb6");

  if(n===8)
   root.style.setProperty("--rfm-size","65%");

  for(var j=0;j<count;j++){
   var unit=el("div","rfm-meter");
   var width=vertical?65:180;
   var height=vertical?180:circular?180:100;

   if(circular)unit.classList.add("circular");
   if(vertical)unit.classList.add("vertical");
   if(count===2)unit.classList.add("paired");

   var drawing=svg("svg",{
    viewBox:"0 0 "+width+" "+height
   });

   function line(x1,y1,x2,y2,weight,color){
    drawing.appendChild(svg("line",{
     x1:x1,y1:y1,x2:x2,y2:y2,
     stroke:color||"var(--rfm-ink)",
     "stroke-width":weight
    }));
   }

   function text(x,y,value,size){
    drawing.appendChild(svg("text",{
     x:x,y:y,
     "font-size":size,
     "font-family":"Helvetica,Arial,sans-serif",
     "text-anchor":"middle",
     fill:"var(--rfm-ink)"
    },value));
   }

   if(n===12){
    for(var i=0;i<60;i++){
     var a=i*Math.PI/30;
     var r=i%5===0?68:74;
     line(90+r*Math.sin(a),
      90-r*Math.cos(a),
      90+79*Math.sin(a),
      90-79*Math.cos(a),
      i%5===0?2:.7);
    }

    [12,3,6,9].forEach(function(v,i){
     var a=i*Math.PI/2;
     text(90+55*Math.sin(a),
      94-55*Math.cos(a),String(v),13);
    });

    var hour=svg("line",{
     x1:90,y1:90,x2:90,y2:49,
     stroke:"var(--rfm-ink)",
     "stroke-width":4,
     "stroke-linecap":"round"
    });

    var minute=svg("line",{
     x1:90,y1:90,x2:90,y2:28,
     stroke:"var(--rfm-ink)",
     "stroke-width":2
    });

    var second=svg("line",{
     x1:90,y1:105,x2:90,y2:24,
     stroke:"var(--rfm-accent)",
     "stroke-width":1
    });

    var now=new Date();

    hour.setAttribute("transform",
     "rotate("+((now.getHours()%12)*30+
     now.getMinutes()*.5)+" 90 90)");

    minute.setAttribute("transform",
     "rotate("+(now.getMinutes()*6)+" 90 90)");

    second.setAttribute("transform",
     "rotate("+(now.getSeconds()*6)+" 90 90)");

    drawing.appendChild(hour);
    drawing.appendChild(minute);
    drawing.appendChild(second);
    drawing.appendChild(svg("circle",{
     cx:90,cy:90,r:4,fill:"var(--rfm-ink)"
    }));

    status.textContent="LOCAL TIME / SNAPSHOT";

   }else if(vertical){
    for(var i=0;i<=20;i++){
     var y=160-i*7;
     line(12,y,i%5===0?26:20,y,
      i%5===0?1.2:.6);
    }

    ["0","25","50","75","100"].forEach(
     function(v,i){text(39,163-i*35,v,8)}
    );

    var bar=svg("rect",{
     x:48,y:90,width:5,height:70,
     fill:"var(--rfm-accent)"
    });

    drawing.appendChild(bar);

    needles.push(function(v){
     bar.setAttribute("y",160-v*1.4);
     bar.setAttribute("height",v*1.4);
    });

   }else{
    var cx=90;
    var cy=circular?118:91;
    var radius=circular?66:76;
    var start=-150;
    var end=-30;

    for(var i=0;i<=30;i++){
     var a=(start+i*(end-start)/30)*Math.PI/180;
     var r=radius-(i%5===0?11:5);
     line(cx+r*Math.cos(a),
      cy+r*Math.sin(a),
      cx+radius*Math.cos(a),
      cy+radius*Math.sin(a),
      i%5===0?1.2:.6,
      i>25?"var(--rfm-accent)":null);
    }

    var labels=n===5?
     ["-3","-2","-1","0","+1","+2","+3"]:
     n===4||n===9?
     ["0","20","40","60","80","100"]:
     ["-20","-10","-5","0","+3"];

    labels.forEach(function(v,i){
     var a=(start+i*(end-start)/
      (labels.length-1))*Math.PI/180;
     var r=radius-21;
     text(cx+r*Math.cos(a),
      cy+r*Math.sin(a)+3,v,8);
    });

    var needle=svg("line",{
     x1:cx,y1:cy,
     x2:cx,y2:cy-radius+3,
     stroke:"var(--rfm-accent)",
     "stroke-width":1.6
    });

    drawing.appendChild(needle);
    drawing.appendChild(svg("circle",{
     cx:cx,cy:cy,r:3.5,
     fill:"var(--rfm-ink)"
    }));

    text(90,circular?149:80,
     n===4||n===9?"SIGNAL":
     n===5?"TUNING":"VU",10);

    (function(arm,x,y,index){
     needles.push(function(v){
      var adjusted=Math.max(0,
       Math.min(100,v-(index?7:0)));
      arm.setAttribute("transform",
       "rotate("+(-60+adjusted*1.2)+
       " "+x+" "+y+")");
     });
    })(needle,cx,cy,j);
   }

   unit.appendChild(drawing);
   unit.appendChild(el("div","rfm-glass"));
   assembly.appendChild(unit);
  }

  if(n!==12){
   var control=el("input","rfm-range");
   control.type="range";
   control.min=0;
   control.max=100;
   control.value=45;
   control.setAttribute("aria-label","Meter level");

   function update(){
    var v=Number(control.value);
    needles.forEach(function(fn){fn(v)});
    status.textContent="TEST LEVEL / "+v;
   }

   root.setLevel=v=>{control.value=v;update()};
   control.oninput=update;
   root.appendChild(brand);
   root.appendChild(assembly);
   root.appendChild(control);
   update();
  }else{
   root.appendChild(brand);
   root.appendChild(assembly);
  }
 }

 function lamps(){
  var count=[1,1,2,4,3,1,1,1,5,3,1,1][n-1];
  var labels=n===3?["LEFT","RIGHT"]:
   n===4?["1","2","3","4"]:
   n===10?["POWER","STEREO","MEMORY"]:
   n===9?["1","2","3","4","5"]:
   n===12?["STATUS"]:["POWER"];

  if(n===2||n===11)
   root.style.setProperty("--rfm-lamp","#d16637");

  if(n===3||n===6||n===9)
   root.style.setProperty("--rfm-lamp","#b7e5ce");

  if(n===7){
   root.style.setProperty("--rfm-lamp","#c84f38");
   root.style.setProperty("--rfm-lens","9px");
  }

  if(n===9)assembly.classList.add("vertical");

  for(var i=0;i<count;i++){
   (function(index){
    var unit=el("div","rfm-lamp-unit");
    var socket=el("div","rfm-lamp-socket");
    var lens=el("button","rfm-lens");
    var active=index===0;

    lens.type="button";
    lens.setAttribute("aria-label",
     labels[index]||"Indicator "+(index+1));

    if(n===5)socket.classList.add("rectangular");
    if(n===6||n===11)socket.classList.add("strip");
    if(n===8)socket.classList.add("key");
    if(n===12)socket.classList.add("flag");

    if(n===10)
     lens.style.setProperty("--rfm-lamp",
      ["#e9ac62","#b7e5ce","#d16637"][index]);

    function update(){
     lens.classList.toggle("lit",active);
     lens.setAttribute("aria-pressed",String(active));

     if(n===12)
      lens.textContent=active?"LIVE":"OFF";

     status.textContent=(labels[index]||
      "INDICATOR "+(index+1))+
      " / "+(active?"ON":"OFF");
    }

    lens.onclick=function(){
     active=!active;
     update();
    };

    socket.appendChild(lens);
    unit.appendChild(socket);
    unit.appendChild(el("div","rfm-label",
     labels[index]||String(index+1)));

    assembly.appendChild(unit);
    update();
   })(i);
  }

  root.appendChild(brand);
  root.appendChild(assembly);
 }

 function setting(name,input){
  var row=el("label","rfm-setting");
  row.appendChild(el("span","",name));
  row.appendChild(input);
  editor.appendChild(row);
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

 function range(name,prop,min,max,val,unit){
  var input=el("input");
  input.type="range";
  input.min=min;
  input.max=max;
  input.value=val;
  input.oninput=function(){
   root.style.setProperty(prop,input.value+unit);
  };
  setting(name,input);
 }

 if(family==="MET"){
  meters();

  color("Face","--rfm-face",
   root.style.getPropertyValue("--rfm-face"));

  color("Typography","--rfm-ink",
   root.style.getPropertyValue("--rfm-ink"));

  color("Needle","--rfm-accent","#d16637");

  range("Size","--rfm-size",50,100,
   parseInt(root.style.getPropertyValue("--rfm-size")),"%");
 }else{
  lamps();

  color("Lamp colour","--rfm-lamp",
   root.style.getPropertyValue("--rfm-lamp"));

  range("Lens size","--rfm-lens",6,28,
   parseInt(root.style.getPropertyValue("--rfm-lens")),"px");
 }

 range("Radius","--rfm-radius",0,10,3,"px");

 var edit=el("button","rfm-edit","Edit component");
 edit.type="button";
 editor.hidden=true;

 edit.onclick=function(){
  editor.hidden=!editor.hidden;
  edit.textContent=editor.hidden?
   "Edit component":"Close editor";
 };

 root.appendChild(status);
 root.appendChild(edit);
 root.appendChild(editor);

 return root;
}

window.RFMeters={create:create};
})();
