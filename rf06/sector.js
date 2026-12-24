
(function(){
"use strict";
var NS="http://www.w3.org/2000/svg";
var serial=0;
function svg(tag,attrs,parent){
  var e=document.createElementNS(NS,tag);
  Object.keys(attrs||{}).forEach(function(k){
    e.setAttribute(k,attrs[k]);
  });
  if(parent)parent.appendChild(e);
  return e;
}
function el(tag,cls,parent){
  var e=document.createElement(tag);
  e.className=cls||"";
  if(parent)parent.appendChild(e);
  return e;
}
function create(id){
  var programme=id==="SCL-14";
  var assembly=id==="ASM-17";
  var illuminated=id==="SCL-15";
  var large=id==="DIA-21";
  var uid="sector"+(++serial);
  var root=el("div","rft41-study");
  var face=el("div","rft41-face",root);
  var value=programme?2:0.45;
  var min=88,max=108,steps=6;
  var palette="ivory";
  var light=illuminated;
  var width=assembly?420:260;
  var height=260;
  var start=-50,end=50;
  var cx=assembly?292:130,cy=190;
  var radius=110;
  var drawing=svg("svg",{
    viewBox:"0 0 "+width+" "+height,
    role:"slider",tabindex:"0",
    "aria-label":programme?"Programme":"Tuning",
    "aria-valuemin":programme?1:min,
    "aria-valuemax":programme?steps:max
  },face);

  function point(r,a){
    var t=a*Math.PI/180;
    return [cx+r*Math.sin(t),cy-r*Math.cos(t)];
  }
  function sector(r){
    var a=point(r,start),b=point(r,end);
    return "M "+cx+" "+cy+" L "+a.join(" ")+
      " A "+r+" "+r+" 0 0 1 "+b.join(" ")+" Z";
  }
  function label(x,y,t,size,parent){
    var n=svg("text",{x:x,y:y,
      "text-anchor":"middle",
      "font-size":size,
      "class":"rft41-label"},parent||drawing);
    n.textContent=t;
    return n;
  }
  var defs=svg("defs",{},drawing);
  var grad=svg("radialGradient",{
    id:uid+"light",cx:"50%",cy:"100%",r:"100%"
  },defs);
  svg("stop",{offset:"0%","stop-color":"#ffdc93"},grad);
  svg("stop",{offset:"45%","stop-color":"#806039"},grad);
  svg("stop",{offset:"100%","stop-color":"#282820"},grad);
  var aperture=svg("path",{
    d:sector(radius),"class":"rft41-aperture"
  },drawing);
  var marks=svg("g",{},drawing);
  var needle=svg("g",{},drawing);
  svg("path",{
    d:"M "+(cx-2)+" "+cy+" L "+(cx-1.2)+" "+
      (cy-91)+" L "+(cx+1.2)+" "+(cy-91)+
      " L "+(cx+2)+" "+cy+" Z",
    fill:"#c65b32",stroke:"#a74b29","stroke-width":0.5
  },needle);

  if(assembly){
    var grille=svg("g",{},drawing);
    for(var row=0;row<16;row++){
      for(var col=0;col<10;col++){
        svg("circle",{
          cx:22+col*13,cy:27+row*13,r:3.3,
          fill:"#34362f"
        },grille);
      }
    }
    svg("line",{x1:158,y1:15,x2:158,y2:245,
      stroke:"#77786c","stroke-opacity":0.35},drawing);
    label(352,241,"reeperfunk",10);
  }

  var knob=svg("g",{"class":"rft41-knob"},drawing);
  var kr=large?42:32;
  svg("circle",{cx:cx,cy:cy+4,r:kr,
    "class":"rft41-knob-side"},knob);
  svg("circle",{cx:cx,cy:cy,r:kr,
    "class":"rft41-knob-top"},knob);
  var marker=svg("g",{},knob);
  svg("line",{x1:cx,y1:cy-kr+5,x2:cx,
    y2:cy-kr+10,stroke:"#a39e8d",
    "stroke-width":1.5},marker);

  var screws=svg("g",{},drawing);
  if(large){
    [[14,14],[width-14,14],
     [14,height-14],[width-14,height-14]]
      .forEach(function(p){
        svg("circle",{cx:p[0],cy:p[1],r:4,
          fill:"#a8a99e",stroke:"#77796e"},screws);
        svg("line",{x1:p[0]-2.5,y1:p[1]-2.5,
          x2:p[0]+2.5,y2:p[1]+2.5,
          stroke:"#56584f"},screws);
      });
    screws.style.display="none";
  }

  function drawMarks(){
    while(marks.firstChild)marks.removeChild(marks.firstChild);
    var count=programme?steps-1:25;
    for(var j=0;j<=count;j++){
      var a=start+(end-start)*j/count;
      var major=programme||j%5===0;
      var p=point(major?77:80,a),q=point(87,a);
      svg("line",{x1:p[0],y1:p[1],x2:q[0],y2:q[1],
        "class":"rft41-tick",
        "stroke-width":major?1.5:0.7},marks);
      if(major){
        var pos=point(99,a);
        label(pos[0],pos[1]+3,
          programme?j+1:Math.round(min+(max-min)*j/count),
          programme?13:10,marks);
      }
    }
    if(!programme){
      label(cx-87,cy-120,"FM",10,marks);
      label(cx+87,cy-26,"MHz",9,marks);
    }
  }

  function update(notify){
    var fraction=programme?value/(steps-1):value;
    var angle=start+(end-start)*fraction;
    needle.setAttribute("transform",
      "rotate("+angle+" "+cx+" "+cy+")");
    marker.setAttribute("transform",
      "rotate("+angle+" "+cx+" "+cy+")");
    drawing.setAttribute("aria-valuenow",programme?
      value+1:(min+(max-min)*value).toFixed(1));
    root.setAttribute("data-light",light?"on":"off");
    aperture.style.fill=light?"url(#"+uid+"light)":"";
    if(notify&&typeof root.onValueChange==="function")
      root.onValueChange(programme?value+1:value);
  }
  function setFraction(n,notify){
    n=Math.max(0,Math.min(1,n));
    value=programme?Math.round(n*(steps-1)):n;
    update(notify);
  }
  root.setValue=function(n){
    setFraction(programme?(n-1)/(steps-1):n,false);
  };
  root.getValue=function(){
    return programme?value+1:value;
  };
  root.setIlluminated=function(on){
    light=!!on;update(false);
  };
  function commit(){
    if(typeof root.onCommit==="function")
      root.onCommit(root.getValue());
  }

  var dragging=false;
  function move(e){
    var r=drawing.getBoundingClientRect();
    var x=(e.clientX-r.left)*width/r.width;
    var y=(e.clientY-r.top)*height/r.height;
    var a=Math.atan2(x-cx,cy-y)*180/Math.PI;
    setFraction((a-start)/(end-start),true);
  }
  drawing.addEventListener("mousedown",function(e){
    e.preventDefault();e.stopPropagation();
    dragging=true;move(e);
  });
  document.addEventListener("mousemove",function(e){
    if(dragging)move(e);
  });
  document.addEventListener("mouseup",function(){
    if(dragging){dragging=false;commit();}
  });
  drawing.addEventListener("touchstart",function(e){
    e.preventDefault();e.stopPropagation();
    dragging=true;move(e.touches[0]);
  },{passive:false});
  drawing.addEventListener("touchmove",function(e){
    if(dragging){e.preventDefault();move(e.touches[0]);}
  },{passive:false});
  drawing.addEventListener("touchend",function(){
    dragging=false;commit();
  });
  drawing.addEventListener("touchcancel",function(){
    dragging=false;
  });
  drawing.addEventListener("keydown",function(e){
    var direction=e.key==="ArrowRight"||e.key==="ArrowUp"?1:
      e.key==="ArrowLeft"||e.key==="ArrowDown"?-1:0;
    if(!direction)return;
    e.preventDefault();e.stopPropagation();
    setFraction(programme?
      (value+direction)/(steps-1):
      value+direction*0.02,true);
    commit();
  });

  var editor=el("div","rft41-editor",root);
  function control(name,type,initial,change){
    var wrap=el("label","",editor);
    wrap.appendChild(document.createTextNode(name+" "));
    var input=el("input","",wrap);
    input.type=type;
    if(type==="checkbox")input.checked=initial;
    else input.value=initial;
    input.addEventListener("change",function(){
      change(type==="checkbox"?input.checked:input.value);
    });
    return input;
  }
  var colour=el("select","",editor);
  ["ivory","grey","charcoal","orange"].forEach(function(c){
    var o=el("option","",colour);o.value=c;o.textContent=c;
  });
  colour.onchange=function(){
    palette=colour.value;root.setAttribute("data-finish",palette);
  };
  control("Illumination","checkbox",light,function(v){
    root.setIlluminated(v);
  });
  if(large)control("Visible screws","checkbox",false,function(v){
    screws.style.display=v?"":"none";
  });
  if(programme){
    control("Positions","number",steps,function(v){
      steps=Math.max(2,Math.min(12,Number(v)||6));
      value=Math.min(value,steps-1);
      drawing.setAttribute("aria-valuemax",steps);
      drawMarks();update(false);
    });
  }else{
    control("Minimum","number",min,function(v){
      if(isFinite(Number(v))&&Number(v)<max){
        min=Number(v);
        drawing.setAttribute("aria-valuemin",min);
        drawMarks();update(false);
      }
    });
    control("Maximum","number",max,function(v){
      if(isFinite(Number(v))&&Number(v)>min){
        max=Number(v);
        drawing.setAttribute("aria-valuemax",max);
        drawMarks();update(false);
      }
    });
  }
  root.setAttribute("data-finish","ivory");
  root.style.width=width+"px";
  drawMarks();update(false);
  return root;
}
window.RFSector={create:create};
})();
