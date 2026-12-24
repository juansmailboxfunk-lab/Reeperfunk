
(function(){
"use strict";

function el(tag,cls,text){
 var e=document.createElement(tag);
 e.className=cls||"";
 if(text)e.textContent=text;
 return e;
}

var glyphs={
 A:[14,17,17,31,17,17,17],
 B:[30,17,17,30,17,17,30],
 C:[14,17,16,16,16,17,14],
 D:[30,17,17,17,17,17,30],
 E:[31,16,16,30,16,16,31],
 F:[31,16,16,30,16,16,16],
 G:[14,17,16,23,17,17,15],
 H:[17,17,17,31,17,17,17],
 I:[14,4,4,4,4,4,14],
 J:[7,2,2,2,18,18,12],
 K:[17,18,20,24,20,18,17],
 L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],
 N:[17,25,21,19,17,17,17],
 O:[14,17,17,17,17,17,14],
 P:[30,17,17,30,16,16,16],
 Q:[14,17,17,17,21,18,13],
 R:[30,17,17,30,20,18,17],
 S:[15,16,16,14,1,1,30],
 T:[31,4,4,4,4,4,4],
 U:[17,17,17,17,17,17,14],
 V:[17,17,17,17,17,10,4],
 W:[17,17,17,21,21,27,17],
 X:[17,17,10,4,10,17,17],
 Y:[17,17,10,4,4,4,4],
 Z:[31,1,2,4,8,16,31],
 "0":[14,17,19,21,25,17,14],
 "1":[4,12,4,4,4,4,14],
 "2":[14,17,1,2,4,8,31],
 "3":[30,1,1,14,1,1,30],
 "4":[2,6,10,18,31,2,2],
 "5":[31,16,16,30,1,1,30],
 "6":[14,16,16,30,17,17,14],
 "7":[31,1,2,4,8,8,8],
 "8":[14,17,17,14,17,17,14],
 "9":[14,17,17,15,1,1,14],
 ".":[0,0,0,0,0,12,12],
 "-":[0,0,0,31,0,0,0],
 "/":[1,1,2,4,8,16,16],
 " ":[0,0,0,0,0,0,0]
};

function fit(value,width,size){
 const limit=Math.max(5,Math.floor(width/(6*Math.min(size,1.9))));
 return value.length>limit?value.slice(0,limit-3)+'...':value;
}
function create(id){
 var family=id.split("-")[0];
 var n=Number(id.split("-")[1]);

 var root=el("div","rfo-study rfo-"+id);
 var brand=el("div","rfo-brand","REEPERFUNK");
 var housing=el("div","rfo-housing");
 var glass=el("div","rfo-glass");
 var canvas=el("canvas","rfo-canvas");
 var status=el("div","rfo-status","DISPLAY STUDY");
 var editor=el("div","rfo-editor");

 var circular=family==="CRT"&&(n===9||n===12);

 var W=family==="VFD"?320:circular?220:320;
 var H=family==="VFD"?100:circular?220:160;

 canvas.width=W*2;
 canvas.height=H*2;

 canvas.setAttribute("role","img");
 canvas.setAttribute("aria-label",id+" display");

 var ctx=canvas.getContext("2d");
 ctx.scale(2,2);

 if(circular)housing.classList.add("circular");
 if(n===14&&family==="VFD")
  housing.classList.add("miniature");

 var config={
  phosphor:"#b7e5ce",
  glass:"#192d23",
  brightness:80,
  reflection:20,
  scanlines:15,
  glow:3,
  beam:1.2,
  textSize:100,
  radius:3,
  depth:5
 };

 var index=0;
 var level=45;

 var stations=[
  ["BYTE FM","HAMBURG","91.7"],
  ["RADIO NOVA","PARIS","101.5"],
  ["FIP","PARIS","105.1"],
  ["KEXP","SEATTLE","90.3"]
 ];

 function beam(){
  ctx.strokeStyle=config.phosphor;
  ctx.fillStyle=config.phosphor;
  ctx.globalAlpha=config.brightness/100;
  ctx.lineWidth=config.beam;
  ctx.shadowColor=config.phosphor;
  ctx.shadowBlur=config.glow;
 }

 function line(x1,y1,x2,y2){
  ctx.beginPath();
  ctx.moveTo(x1,y1);
  ctx.lineTo(x2,y2);
  ctx.stroke();
 }

 function circle(x,y,r){
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.stroke();
 }

 function text(value,x,y,size){
  ctx.font=size+"px monospace";
  ctx.fillText(value,x,y);
 }

 function matrix(value,y,scale){
  value=fit(value,W-30,scale);
  var size=scale*config.textSize/100;
  size=Math.min(size,(W-30)/
   Math.max(1,value.length*6-1));

  var width=(value.length*6-1)*size;
  var x=(W-width)/2;

  value.toUpperCase().split("").forEach(
   function(ch,i){
    var rows=glyphs[ch]||glyphs[" "];

    rows.forEach(function(bits,r){
     for(var c=0;c<5;c++){
      var lit=bits&(1<<(4-c));

      ctx.globalAlpha=lit?
       config.brightness/100:.035;

      ctx.shadowBlur=lit?config.glow:0;

      ctx.fillRect(
       x+(i*6+c)*size,
       y+r*size,
       size*.76,size*.76
      );
     }
    });
   }
  );

  ctx.globalAlpha=config.brightness/100;
  ctx.shadowBlur=config.glow;
 }

 function drawVFD(){
  var station=root.lines||stations[index];

  beam();

  if(n===14){
   matrix(station[2],20,8);
   text("FM / MHz",130,91,9);

  }else if(n===12){
   matrix(station[0],14,4.6);
   matrix("NIGHT TRANSMISSION",60,2.4);

  }else if(n===15){
   matrix(station[0],13,4.6);
   text("STEREO",24,83,10);

   for(var j=0;j<20;j++){
    ctx.globalAlpha=j<level/5?
     config.brightness/100:.08;

    ctx.fillRect(102+j*9,70,6,12);
   }

  }else if(n===13){
   matrix(station[0],27,6.1);

  }else{
   matrix(station[0],15,5.1);
   matrix(station[1],69,2.5);
  }

  status.textContent=
   station[0]+" / "+station[2]+" MHz";
 }

 function grid(){
  ctx.save();
  ctx.shadowBlur=0;
  ctx.globalAlpha=.16;

  for(var x=20;x<W;x+=20)
   line(x,10,x,H-10);

  for(var y=20;y<H;y+=20)
   line(10,y,W-10,y);

  ctx.restore();
 }

 function drawCRT(){
  beam();

  if(n===9){
   var cx=W/2,cy=H/2,r=91;

   ctx.save();
   ctx.globalAlpha=.35;
   ctx.shadowBlur=0;

   [30,60,90].forEach(function(v){
    circle(cx,cy,v);
   });

   [30,60,90].forEach(function(v){
    ctx.beginPath();
    ctx.ellipse(cx,cy,v,r,0,0,Math.PI*2);
    ctx.stroke();
   });

   line(cx-r,cy,cx+r,cy);
   line(cx,cy-r,cx,cy+r);

   ctx.restore();

   var a=root.point?Math.atan2(root.point[1],root.point[0]):0;

   if(root.point)line(cx,cy,
    cx+r*Math.cos(a),
    cy+r*Math.sin(a));

   (root.point?[root.point]:[])
    .forEach(function(p){
     ctx.beginPath();
     ctx.arc(cx+p[0]*r,cy+p[1]*r,
      2.4,0,Math.PI*2);
     ctx.fill();
    });

   text("MONITOR",84,205,9);

  }else if(n===10){
   grid();

   for(var i=0;i<40;i++){
    var amp=(.55+
     .25*Math.sin(i*.68+level*.06)+
     .16*Math.cos(i*1.9))*
     (1-i/55)*level/100;

    var height=amp*135;

    ctx.fillRect(
     12+i*7.5,145-height,4.5,height
    );
   }

   text("SPECTRUM",14,12,9);

  }else if(n===11){
   grid();

   for(var channel=0;channel<2;channel++){
    ctx.beginPath();

    for(var x=0;x<W-20;x++){
     var y=40+channel*80+
      Math.sin(x*.065+channel*1.1)*
      (level*.28)+
      Math.sin(x*.19)*4;

     if(x===0)ctx.moveTo(x+10,y);
     else ctx.lineTo(x+10,y);
    }

    ctx.stroke();
   }

   text("L",12,12,9);
   text("R",12,92,9);

  }else{
   var cx=W/2,cy=H/2;

   ctx.save();
   ctx.globalAlpha=.3;

   [25,50,80].forEach(function(r){
    circle(cx,cy,r);
   });

   line(20,cy,W-20,cy);
   line(cx,20,cx,H-20);

   ctx.restore();

   var offset=(level-50)*1.5;

   ctx.beginPath();

   for(var x=-85;x<=85;x++){
    var y=Math.exp(
     -Math.pow((x-offset)/20,2)
    )*65;

    if(x===-85)
     ctx.moveTo(cx+x,cy+35-y);
    else ctx.lineTo(cx+x,cy+35-y);
   }

   ctx.stroke();

   text("TUNING",87,202,9);
  }

  status.textContent="SIMULATED SIGNAL / "+level;
 }

 function draw(){
  ctx.globalAlpha=1;
  ctx.shadowBlur=0;

  ctx.fillStyle=config.glass;
  ctx.fillRect(0,0,W,H);

  if(family==="VFD")drawVFD();
  else drawCRT();

  ctx.shadowBlur=0;
  ctx.globalAlpha=config.scanlines/250;
  ctx.fillStyle="#000000";

  for(var y=0;y<H;y+=3)
   ctx.fillRect(0,y,W,1);

  ctx.globalAlpha=1;

  var reflection=ctx.createLinearGradient(
   0,0,W,H
  );

  reflection.addColorStop(0,
   "rgba(255,255,255,"+
   config.reflection/200+")");

  reflection.addColorStop(.45,
   "rgba(255,255,255,0)");

  reflection.addColorStop(1,
   "rgba(255,255,255,.025)");

  ctx.fillStyle=reflection;
  ctx.fillRect(0,0,W,H);

  housing.style.borderRadius=
   circular?"50%":config.radius+"px";

  housing.style.padding=config.depth+"px";
 }

 glass.appendChild(canvas);
 housing.appendChild(glass);

 root.appendChild(brand);
 root.appendChild(housing);

 if(family==="VFD"){
  var stationButton=el(
   "button","rfo-action","Next station"
  );

  stationButton.type="button";

  stationButton.onclick=function(){
   index=(index+1)%stations.length;
   draw();
  };

  root.appendChild(stationButton);
 }else{
  var signal=el("input","rfo-signal");
  signal.type="range";
  signal.min=0;
  signal.max=100;
  signal.value=level;

  signal.setAttribute(
   "aria-label","Simulated signal"
  );

  signal.oninput=function(){
   level=Number(signal.value);
   draw();
  };

  root.appendChild(signal);
 }

 function setting(name,input){
  var row=el("label","rfo-setting");
  row.appendChild(el("span","",name));
  row.appendChild(input);
  editor.appendChild(row);
 }

 function color(name,key){
  var input=el("input");
  input.type="color";
  input.value=config[key];

  input.oninput=function(){
   config[key]=input.value;
   draw();
  };

  setting(name,input);
 }

 function range(name,key,min,max,step){
  var input=el("input");
  input.type="range";
  input.min=min;
  input.max=max;
  input.step=step||1;
  input.value=config[key];

  input.oninput=function(){
   config[key]=Number(input.value);
   draw();
  };

  setting(name,input);
 }

 color("Phosphor","phosphor");
 color("Glass tint","glass");

 range("Brightness","brightness",5,100);
 range("Reflection","reflection",0,70);
 range("Scanlines","scanlines",0,80);
 range("Optical glow","glow",0,10,.5);

 if(family==="VFD")
  range("Character size","textSize",60,120);
 else
  range("Beam thickness","beam",.4,3,.1);

 range("Recess depth","depth",1,12);

 if(!circular)
  range("Corner radius","radius",0,12);

 var edit=el("button","rfo-action","Edit display");
 edit.type="button";
 editor.hidden=true;

 edit.onclick=function(){
  editor.hidden=!editor.hidden;
  edit.textContent=editor.hidden?
   "Edit display":"Close editor";
 };

 root.display=function(first,second){
  root.lines=[first,second];
  canvas.setAttribute("aria-label",first+" "+second);
  draw();
 };
 root.locate=function(lat,lon){
  // Equal-area elliptical projection, north up, zero meridian centred.
  const phi=lat*Math.PI/180,lambda=lon*Math.PI/180;
  const d=Math.sqrt(1+Math.cos(phi)*Math.cos(lambda/2));
  root.point=Number.isFinite(lat)&&Number.isFinite(lon)?[Math.cos(phi)*Math.sin(lambda/2)/d,-Math.sin(phi)/d]:null;
  draw();
 };
 root.appendChild(status);
 root.appendChild(edit);
 root.appendChild(editor);

 draw();

 return root;
}

window.RFOptics={create:create,glyphs:glyphs,fit:fit};

})();
