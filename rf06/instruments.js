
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
 var root=el("div","rfi-study rfi-"+id);
 var brand=el("div","rfi-brand","REEPERFUNK");
 var assembly=el("div","rfi-assembly");
 var status=el("div","rfi-status","READY");
 var editor=el("div","rfi-editor");

 root.style.setProperty("--rfi-accent","#d16637");
 root.style.setProperty("--rfi-paper","#eae6d8");
 root.style.setProperty("--rfi-ink","#454b40");
 root.style.setProperty("--rfi-size","100%");
 root.style.setProperty("--rfi-digit","29px");
 root.style.setProperty("--rfi-radius","3px");

 function scale(){
  var vertical=n===4||n===5;
  var circular=n===6||n===7;
  var dark=n===2||n===3||n===5;
  var programme=n===7||n===11;
  var balance=n===12;
  var value=35;

  var housing=el("div","rfi-scale-housing");
  if(dark)housing.classList.add("dark");
  if(vertical)housing.classList.add("vertical");
  if(circular)housing.classList.add("circular");
  if(n===8)housing.classList.add("compact");

  var width=vertical?82:circular?180:260;
  var height=vertical?180:circular?180:82;

  var drawing=svg("svg",{
   viewBox:"0 0 "+width+" "+height,
   "class":"rfi-scale-svg"
  });

  var tickColor=dark?"#b7d5be":"var(--rfi-ink)";
  var needle;
  var carriageText;

  function label(x,y,text,size,anchor){
   drawing.appendChild(svg("text",{
    x:x,y:y,
    "font-size":size,
    "font-family":"Helvetica,Arial,sans-serif",
    "text-anchor":anchor||"middle",
    fill:tickColor
   },text));
  }

  function line(x1,y1,x2,y2,weight,color){
   drawing.appendChild(svg("line",{
    x1:x1,y1:y1,x2:x2,y2:y2,
    stroke:color||tickColor,
    "stroke-width":weight
   }));
  }

  var labels=programme?
   ["1","2","3","4","5","6"]:
   balance?["L","2","0","2","R"]:
   ["87.5","90","95","100","105","108"];

  function fraction(i){
   if(programme||balance)
    return i/(labels.length-1);
   return (Number(labels[i])-87.5)/20.5;
  }

  if(circular){
   for(var i=0;i<=40;i++){
    var a=(-225+i*270/40)*Math.PI/180;
    var r=i%5===0?65:70;
    line(90+r*Math.cos(a),90+r*Math.sin(a),
     90+77*Math.cos(a),90+77*Math.sin(a),
     i%5===0?1.2:.6);
   }

   labels.forEach(function(text,i){
    var a=(-225+fraction(i)*270)*Math.PI/180;
    label(90+53*Math.cos(a),
     93+53*Math.sin(a),text,9);
   });

   needle=svg("g",{});
   needle.appendChild(svg("line",{
    x1:90,y1:90,x2:90,y2:24,
    stroke:"var(--rfi-accent)",
    "stroke-width":2
   }));
   drawing.appendChild(needle);
   drawing.appendChild(svg("circle",{
    cx:90,cy:90,r:5,fill:tickColor
   }));
   label(90,132,programme?"PROGRAMME":"MHz",8);

  }else if(vertical){
   for(var i=0;i<=41;i++){
    var y=166-i*152/41;
    line(26,y,i%5===0?38:33,y,
     i%5===0?1:.6);
   }

   labels.forEach(function(text,i){
    label(44,169-fraction(i)*152,text,8,"start");
   });

   needle=svg("g",{});
   needle.appendChild(svg("line",{
    x1:9,y1:0,x2:38,y2:0,
    stroke:"var(--rfi-accent)",
    "stroke-width":2
   }));
   drawing.appendChild(needle);

  }else{
   var start=14,end=246;

   for(var i=0;i<=41;i++){
    var x=start+i*(end-start)/41;
    line(x,34,x,i%5===0?46:40,
     i%5===0?1:.6);
   }

   labels.forEach(function(text,i){
    label(start+fraction(i)*(end-start),
     25,text,9);
   });

   if(n===11){
    for(var i=0;i<6;i++)
     label(start+i*(end-start)/5,65,
      "P"+(i+1),8);
   }else{
    label(130,68,balance?"BALANCE":
     programme?"PROGRAMME":"FM / MHz",8);
   }

   needle=svg("g",{});

   if(n===10){
    needle.appendChild(svg("rect",{
     x:-12,y:31,width:24,height:22,
     rx:2,fill:"var(--rfi-accent)"
    }));
    carriageText=svg("text",{
     x:0,y:45,
     "font-size":7,
     "text-anchor":"middle",
     fill:"#fff4e6"
    },"");
    needle.appendChild(carriageText);
   }else{
    needle.appendChild(svg("line",{
     x1:0,y1:29,x2:0,y2:55,
     stroke:"var(--rfi-accent)",
     "stroke-width":2
    }));
   }

   drawing.appendChild(needle);
  }

  function update(v){
   value=Math.max(0,Math.min(100,v));

   if(circular)
    needle.setAttribute("transform",
     "rotate("+(-135+value*2.7)+" 90 90)");
   else if(vertical)
    needle.setAttribute("transform",
     "translate(0 "+(166-value*1.52)+")");
   else
    needle.setAttribute("transform",
     "translate("+(14+value*2.32)+" 0)");

   var frequency=(87.5+value*.205).toFixed(1);

   if(carriageText)carriageText.textContent=frequency;

   status.textContent=programme?
    "PROGRAMME / "+(1+Math.round(value/20)):
    balance?
    "BALANCE / "+Math.round(value):
    frequency+" MHz";
  }

  var control=el("input","rfi-range");
  control.type="range";
  control.min=0;
  control.max=100;
  control.value=35;
  control.setAttribute("aria-label","Tuning");
  control.oninput=function(){update(Number(this.value))};

  housing.appendChild(drawing);
  assembly.appendChild(housing);
  assembly.appendChild(control);
  update(value);
 }

 function counter(){
  var count=n===6?2:
   n===4||n===5||n===11?4:3;

  var value=n===5?917:24;
  var limit=Math.pow(10,count);
  var bank=el("div","rfi-counter");
  var drums=[];

  if(n===8)bank.classList.add("graphite");
  if(n===9)bank.classList.add("orange");
  if(n===12)bank.classList.add("illuminated");
  if(n===7)root.style.setProperty("--rfi-digit","38px");
  if(n===6)root.style.setProperty("--rfi-digit","23px");

  for(var i=0;i<count;i++){
   var windowBox=el("div","rfi-window");
   var reel=el("div","rfi-reel");

   for(var j=0;j<=9;j++)
    reel.appendChild(el("div","rfi-digit",String(j)));

   windowBox.appendChild(reel);
   windowBox.appendChild(el("div","rfi-glass"));
   bank.appendChild(windowBox);
   drums.push(reel);
  }

  function update(v){
   value=(v%limit+limit)%limit;

   var digits=("000000"+value).slice(-count);

   drums.forEach(function(reel,i){
    reel.style.transform="translateY(-"+
     Number(digits[i])*10+"%)";
   });

   status.textContent=n===5?
    (value/10).toFixed(1)+" MHz":
    (n===4?"COUNTER / ":"PROGRAMME / ")+digits;
  }

  root.setNumber=update;
  var controls=el("div","rfi-counter-controls");
  var minus=el("button","rfi-step","−");
  var plus=el("button","rfi-step","+");

  minus.type=plus.type="button";
  minus.setAttribute("aria-label","Decrease");
  plus.setAttribute("aria-label","Increase");

  minus.onclick=function(){update(value-1)};
  plus.onclick=function(){update(value+1)};

  controls.appendChild(minus);

  if(n===10){
   var wheel=el("button","rfi-thumbwheel");
   wheel.type="button";
   wheel.setAttribute("aria-label","Advance counter");
   wheel.onclick=function(){update(value+1)};
   wheel.addEventListener("wheel",function(e){
    update(value+(e.deltaY<0?1:-1));
    e.preventDefault();
   },{passive:false});
   controls.appendChild(wheel);
  }

  controls.appendChild(plus);

  bank.addEventListener("wheel",function(e){
   update(value+(e.deltaY<0?1:-1));
   e.preventDefault();
  },{passive:false});

  assembly.appendChild(bank);
  assembly.appendChild(controls);
  update(value);
 }

 function setting(name,input){
  var row=el("label","rfi-setting");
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

 if(family==="SCL")scale();
 else counter();

 color("Accent","--rfi-accent","#d16637");
 color("Face","--rfi-paper","#eae6d8");
 color("Typography","--rfi-ink","#454b40");

 range("Radius","--rfi-radius",0,10,3,"px");

 if(family==="SCL")
  range("Scale size","--rfi-size",55,100,100,"%");
 else
  range("Digit size","--rfi-digit",18,42,
   parseInt(root.style.getPropertyValue("--rfi-digit")),"px");

 var edit=el("button","rfi-edit","Edit component");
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

window.RFInstruments={create:create};
})();
