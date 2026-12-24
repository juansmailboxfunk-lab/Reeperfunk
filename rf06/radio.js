(() => {
 'use strict';
 const app=$('rf06'), html=document.documentElement;
 const labels=['Player','On Air','Discover','Stations','Crate'];
 const faces=[],refresh=[],banks=[];
 let current=0;
 let navigation;
 function show(k){navigation.select(k)}
 function advanced(k){
  navigation.cancel();
  current=k;
  html.classList.remove('rf');
  page([0,2,0,3,3][k]);
  if(k===2){$('player').hidden=true;$('explorePanel').hidden=false;latch(2);window.rfDiscoverRefresh()}
  if(k===4)setMode('saved');
 }
 const back=node(document.body,'button','Return to RF06');
 back.id='returnRF';
 back.onclick=()=>{startTower();show(current)};
 window.rf06Advanced=()=>{closeTray();advanced(current)};
 labels.forEach((label,k)=>{
  const host=node(app,'section','');
  faces.push(host);
  host.dataset.face=label;
  host.setAttribute('aria-label',label);
  const root=host.attachShadow({mode:'open'});
  root.appendChild($('face'+k).content.cloneNode(true));
  const bank=document.createElement('div');
  bank.className='bank';
  const header=root.querySelector('header');
  header.parentNode.insertBefore(bank,header.nextSibling);
  labels.forEach((name,j)=>{
   const key=node(bank,'button',name);
   key.setAttribute('aria-pressed',j===k);
   key.onclick=()=>show(j);
  });
  const now=node(bank,'button','','now');
  now.onclick=()=>active?stop('Stopped'):play(i);
  node(bank,'button','Controls').onclick=()=>{current=k;settings()};
  const mute=node(bank,'button','Mute');
  mute.onclick=toggleMute;
  banks.push({now,mute});
 });
 navigation=installTowerNavigation(app,faces,k=>{current=k});
 function startTower(){
  html.classList.add('rf');
  page(0);
  openAir('live');
  refresh.forEach(fn=>fn());
 }
 function panelAt(k){
  const root=faces[k].shadowRoot;
  const get=id=>root.getElementById(id);
  const find=s=>root.querySelector(s);
  function mount(id,factory,type){return get(id).appendChild(factory.create(type))}
  function shutter(){
   const door=get('door');
   door.onclick=()=>{
    const opened=get('drawer').classList.toggle('open');
    door.setAttribute('aria-expanded',opened);
    if(opened&&get('search'))get('search').focus();
   };
  }
  return {root,get,find,mount,shutter};
 }
 function button(el,label,fn){
  el.tabIndex=0;
  el.setAttribute('role','button');
  el.setAttribute('aria-label',label);
  el.onclick=fn;
  el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();fn()}};
 }
 const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[–—]/g,'-');
 const digits=n=>String(n).padStart(3,'0');
 function player(){
  const {root,get,find,mount,shutter}=panelAt(0);
  const display=mount('display',RFOptics,'VFD-11');
  const meters=['left','right'].map(id=>mount(id,RFMeters,'MET-02'));
  const tuner=mount('tuner',RFSector,'SCL-14');
  const counter=mount('counter',RFInstruments,'DRM-03');
  const keys=mount('transport',RFArchitectural,'REC-17');
  const knob=mount('volume',RFClassic,'DIA-08');
  const drawer=node(find('.instruments'),'div','','rf05-shutter');
  drawer.id='drawer';
  drawer.innerHTML='<button class="rf05-door" id="door" aria-label="Secondary controls" aria-expanded="false"><span class="rf05-handle"></span></button><div class="rf05-secondary"></div>';
  const extras=find('.rf05-secondary');
  const fav=node(extras,'button','FAVOURITE');
  fav.onclick=()=>favourite(i);
  node(extras,'button','RANDOM').onclick=randomStation;
  node(extras,'button','DAY / NIGHT').onclick=()=>{
   lighting=html.dataset.rfLighting==='night'?'day':'night';
   try{localStorage.rfLighting=lighting}catch{}
   paintPower();
  };
  node(extras,'button','SLEEP').onclick=sleepTimer;
  node(extras,'button','SAVE TRACK').onclick=()=>{
   if(active&&statusText==='Live')bookmark();else notifyRadio('Play a station to save a track');
  };
  shutter();
  button(find('.grille'),'Enlarge artwork',enlarge);
  button(get('display'),'Current station and full track information',()=>{
   sheet(stations[i].name);
   note(stations[i].city+' · '+statusText);
   if(currentPair){note(currentPair[0]);note(currentPair[1])}
   if(stations[i].desc)note(stations[i].desc);
  });
  button(find('.meters'),'Toggle VU meters',toggleMeters);
  keys.onAction=name=>({
   POWER:togglePower,PLAY:()=>{if(!active)play(i)},STOP:()=>stop('Stopped'),
   PREV:()=>tune(i-1),NEXT:()=>tune(i+1)
  }[name]());
  knob.onVolume=v=>setLevel(v/100);
  find('.rfc-knob').setAttribute('aria-label','Volume');
  const pool=()=>favs.length?favs:matches;
  tuner.onCommit=n=>{
   const list=pool();
   if(list.length)play(list[Math.round((n-1)*(list.length-1)/5)]);
  };
  let slot=0,lastStation=-1,lastText='';
  const [minus,plus,set]=root.querySelectorAll('.keys button');
  function step(d){
   slot=(100+slot+d)%100;
   const n=receiverMemory.list()[slot];
   if(n>=0)play(n);else notifyRadio('Memory '+digits(slot+1)+' empty');
   sync();
  }
  minus.onclick=()=>step(-1);
  plus.onclick=()=>step(1);
  set.onclick=()=>receiverMemory.assign(slot);
  button(get('counter'),'Select memory slot',()=>{
   sheet('Station memory');
   receiverMemory.list().forEach((n,j)=>action(digits(j+1)+' · '+(n<0?'Empty':stations[n].name),()=>{
    closeTray();slot=j;step(0);
   }));
  });
  window.rf06Volume=(v,muted)=>{
   knob.setVolume(v*100);
   banks.forEach(({mute})=>{
   mute.textContent=muted?'Unmute':'Mute';
   mute.setAttribute('aria-pressed',muted);
   });
  };
  window.rf06Meter=(j,angle)=>{
   meters[j].setLevel((angle+51)*100/102);
  };
  function sync(){
   const s=stations[i];
   if(lastStation!==i){
    const slots=receiverMemory.list(),pos=slots.indexOf(i);
    if(pos>=0&&slots[slot]!==i)slot=pos;
    lastStation=i;
   }
   counter.setNumber(slot+1);
   const lines=lit?[s.name,currentPair?currentPair.join(' / '):s.city+' / '+statusText]:['',''];
   if(lines.join()!==lastText){display.display(...lines.map(clean));lastText=lines.join()}
   display.title=lines.join(' · ');
   fav.setAttribute('aria-pressed',favs.includes(i));
   keys.setState(lit,active);
   rf06Volume(level,radioMuted);
   const list=pool();
   tuner.setValue(1+5*Math.max(0,list.indexOf(i))/Math.max(1,list.length-1));
   meters.forEach((m,j)=>m.setLevel((vuAngles[j]+51)*100/102));
   find('.meters').title=$('levels').textContent;
  }
  refresh[0]=sync;
  window.rf06Render=()=>{
   banks.forEach(({now})=>{
   now.textContent=(active?'■ ':'▶ ')+stations[i].name+' / '+statusText;
   now.title=(active?'Stop ':'Play ')+stations[i].name;
   });
   sync();
  };
 }
 // Shared dot-matrix optics, with the original 2x glass and scanline treatment.
 function optical(canvas,w,h){
  const c=canvas.getContext('2d');
  c.setTransform(2,0,0,2,0,0);
  c.fillStyle='#192d23';c.fillRect(0,0,w,h);
  const words=[];
  return {
   text(value,x,y,size,width,alpha=.8){
    words.push(value);
    const str=RFOptics.fit(clean(value),width,size);
    size=Math.min(size,width/Math.max(1,str.length*6));
    c.fillStyle=c.shadowColor='#b7e5ce';
    [...str].forEach((ch,j)=>{
     (RFOptics.glyphs[ch]||RFOptics.glyphs[' ']).forEach((bits,r)=>{
      for(let col=0;col<5;col++){
       const lit=bits&(16>>col);
       c.globalAlpha=lit?alpha:.035;c.shadowBlur=lit?3:0;
       c.fillRect(x+(j*6+col)*size,y+r*size,size*.76,size*.76);
      }
     });
    });
    c.globalAlpha=1;c.shadowBlur=0;
   },
   bar(x,y,width,height,color='#30483b'){
    c.fillStyle=color;c.fillRect(x,y,width,height);
   },
   finish(){
    c.fillStyle='rgba(0,0,0,.06)';
    for(let y=0;y<h;y+=3)c.fillRect(0,y,w,1);
    const g=c.createLinearGradient(0,0,w,h);
    g.addColorStop(0,'#ffffff1a');g.addColorStop(.45,'#ffffff00');g.addColorStop(1,'#ffffff06');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    canvas.title=words.join(" · ");canvas.setAttribute('aria-label',words.join(' · '));
   }
  };
 }
 // Resolve only exact recordings. Share requests across Player, On Air and Crate.
 const covers=new Map();
 function recordingArt(artist,title){
  const key=JSON.stringify([norm(artist),norm(title)]);
  if(covers.has(key))return covers.get(key);
  const request=new Promise(resolve=>{
   const xhr=new XMLHttpRequest();
   xhr.open('GET','https://itunes.apple.com/search?entity=song&limit=12&term='+encodeURIComponent(artist+' '+title));
   xhr.timeout=6500;
   xhr.onloadend=()=>{
    try{
     const hit=JSON.parse(xhr.responseText).results.find(r=>norm(r.artistName)===norm(artist)&&norm(r.trackName)===norm(title));
     if(hit&&allowedURL(hit.artworkUrl100))return resolve(hit.artworkUrl100.replace('100x100bb','600x600bb'));
    }catch(e){}
    resolve('');
   };
   xhr.send();
  });
  covers.set(key,request);
  setTimeout(()=>covers.delete(key),300000);
  return request;
 }
 window.rf06Art=recordingArt;
 function cover(box,n,url,pair){
  const token=box.artToken=(box.artToken||0)+1;
  box.innerHTML=sleeve(n);
  function load(src,retry){
   if(token!==box.artToken)return;
   if(!allowedURL(src)){if(retry)retry();return}
   const img=new Image();
   img.alt='';img.referrerPolicy='no-referrer';
   img.onload=()=>{
    if(token!==box.artToken||img.naturalWidth<50)return;
    box.textContent='';box.appendChild(img);
   };
   img.onerror=retry||null;
   img.src=src;
  }
  load(url,()=>{
   if(pair&&pair[0]&&pair[1])recordingArt(pair[0],pair[1]).then(src=>load(src));
  });
 }
 // Both monitor and catalogue use a moving selection window over the full results.
 function listing(k,id,capacity,top,pitch,draw){
  const {get,mount,shutter}=panelAt(k);
  const wheel=mount('wheel',RFArchitectural,'DIA-22'),screen=get(id);
  let rows=[],at=0,start=0;
  function select(index){
   at=boundRow(index);
   start=Math.max(0,Math.min(start,at,rows.length-capacity),at-capacity+1);
   wheel.setValue('tuning',at/Math.max(1,rows.length-1));
   draw(rows.slice(start,start+capacity),at-start,start,rows.length);
  }
  wheel.onValueChange=(_,v)=>select(Math.round(v*(rows.length-1)));
  // The optical lists are canvases, so scroll their selection locally.
  let listDrag=null,delta=0,lastWheel=0;
  screen.addEventListener('wheel',e=>{
   if(e.ctrlKey||!e.deltaY)return;
   e.preventDefault();
   const time=Date.now();
   if(time-lastWheel>160)delta=0;
   lastWheel=time;
   delta+=e.deltaY*(e.deltaMode?20:1);
   if(Math.abs(delta)>=32){select(at+Math.sign(delta));delta=0}
  },{passive:false});
  screen.addEventListener('touchstart',e=>{
   listDrag=e.touches.length===1?{y:e.touches[0].clientY,at}:null;
  },{passive:true});
  screen.addEventListener('touchmove',e=>{
   if(!listDrag||e.touches.length!==1)return;
   const distance=listDrag.y-e.touches[0].clientY;
   if(e.cancelable)e.preventDefault();
   const rowHeight=screen.clientHeight*pitch/(screen.height/2);
   const target=boundRow(listDrag.at+Math.round(distance/rowHeight));
   if(target!==at)select(target);
  },{passive:false});
  function boundRow(n){return Math.max(0,Math.min(rows.length-1,n))}
  screen.onclick=e=>{
   const y=(e.clientY-screen.getBoundingClientRect().top)*screen.height/2/screen.getBoundingClientRect().height;
   const j=Math.floor((y-top)/pitch);
   if(j>=0&&j<capacity&&start+j<rows.length)select(start+j);
  };
  screen.onkeydown=e=>{
   const delta={ArrowDown:1,ArrowUp:-1,PageDown:capacity,PageUp:-capacity,Home:-rows.length,End:rows.length}[e.key];
   if(delta){e.preventDefault();select(at+delta)}
   if(e.key==='Enter')get('listen').click();
  };
  
  shutter();
  return {set(items,n){rows=items;select(rows.findIndex(r=>r.n===n))},current:()=>rows[at]};
 }
 function onAir(){
  const {get,find,root}=panelAt(1);
  const defaultSleeve=find('.sleeve').innerHTML;
  const modes=['live','picks','new','schedule'];
  const buttons=root.querySelectorAll('#modes button');
  let previous,saved;
  const list=listing(1,'monitor',5,8,64,(rows,at,start,count)=>{
   const m=optical(get('monitor'),500,335),f=optical(get('featured'),320,100);
   rows.forEach(({n,pair},j)=>{
    const y=12+j*64,s=stations[n];
    if(j===at){m.bar(8,y-4,484,60);m.bar(16,y+7,4,4,'#b7e5ce')}
    m.text(s.name,32,y+4,2.7,440);
    m.text(pair?pair.slice(0,2).join(' / '):s.city+' / '+s.genre,32,y+30,2,440);
   });
   const row=rows[at],msg=get('message');
   get('listen').disabled=!row;
   get('save').disabled=!row||!row.pair||saved===row;
   get('save').textContent=row&&saved===row?'SAVED':'SAVE';
   if(row){
    const {n,pair}=row,s=stations[n];
    f.text(pair&&pair[0]||s.name,14,15,4.2,292);
    f.text(pair&&pair[1]||s.city,14,61,2.7,292);
    cover(find('.sleeve'),n,pair&&pair[2],pair);
    msg.textContent=digits(start+at+1)+' / '+digits(count)+'  ·  '+s.name;
    if(airMode==='schedule')link(msg,'Programme ↗','https://'+namedSchedule(s));
   }else{
    m.text(airBusy?'CHECKING FEEDS':'NO RESULTS',25,30,3,450);
    find('.sleeve').artToken=(find('.sleeve').artToken||0)+1;find('.sleeve').innerHTML=defaultSleeve;
    msg.textContent=airBusy?'CHECKING FEEDS':airMode==='live'?'NO LIVE METADATA · TRY FOR YOU':'NO MATCHES';
   }
   m.finish();f.finish();
  });
  const update=()=>{
   previous=window.broadcastRows;
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',modes[j]===airMode));
   list.set(previous||[],list.current()&&list.current().n);
  };
  buttons.forEach((b,j)=>b.onclick=()=>{get('search').value='';openAir(modes[j]);update()});
  get('search').oninput=e=>{$('search').value=e.target.value;drawAir();update()};
  get('listen').onclick=()=>play(list.current().n);
  get('save').onclick=()=>{
   saved=list.current();
   const pair=saved.pair;
   saveSong(stationName(saved.n),{time:Date.now(),artist:pair[0],text:pair.slice(0,2).join(' — '),art:typeof pair[2]==='string'?pair[2]:''});
   update();
  };
  node(find('.rf05-secondary'),'button','REFRESH').onclick=()=>{get('search').value='';openAir('live');update()};
  refresh[1]=()=>{get('search').value='';update()};
  new MutationObserver(()=>{
   if(previous!==window.broadcastRows&&html.classList.contains('rf'))update();
  }).observe($('list'),{childList:true});
 }
 function geographical(){
  const {get,mount,shutter}=panelAt(2);
  const globe=mount('globe',RFOptics,'CRT-09');
  const display=mount('display',RFOptics,'VFD-11');
  const wheel=mount('wheel',RFArchitectural,'DIA-22');
  const country=s=>countries[s.city]||s.country||'';
  let rows=[],at=0;
  function choose(index){
   at=rows.length?(index+rows.length)%rows.length:0;
   const s=stations[rows[at]];
   get('number').textContent='STATION INDEX / '+digits(s?at+1:0);
   get('name').textContent=s&&s.name||'No matching stations';
   get('description').textContent=s?[s.city,country(s)].filter(Boolean).join(' / ')+' — '+(s.desc||s.genre):'Change filters.';
   get('message').textContent=digits(rows.length)+' STATIONS';
   display.display(s?clean(s.name):'NO RESULTS',s?clean(s.city+' / '+s.genre):'');
   const coords=s&&cities[s.city];
   globe.locate(...(coords||[]));
   get('message').textContent+=' / '+(coords?coords.map((v,j)=>Math.abs(v).toFixed(2)+'°'+(j?(v<0?'W':'E'):(v<0?'S':'N'))).join(' '):'LOCATION UNKNOWN');
   wheel.setValue('tuning',at/Math.max(1,rows.length-1));
   for(const id of ['prev','next','random','listen'])get(id).disabled=!s;
  }
  function filter(){
   const c=get('country').value,g=get('genre').value;
   rows=matches.filter(n=>(!c||country(stations[n])===c)&&(!g||stations[n].genre===g));
   choose(0);
  }
  for(const id of ['country','genre']){
   const select=get(id);
   select.length=1;
   select.setAttribute('aria-label',id);
   const options=stations.slice(0,curatedCount).map(s=>id==='country'?country(s):s.genre);
   [...new Set(options.filter(Boolean))].sort().forEach(x=>select.add(new Option(x,x)));
   select.onchange=filter;
  }
  wheel.onValueChange=(_,v)=>choose(Math.round(v*(rows.length-1)));
  get('next').onclick=()=>choose(at+1);
  get('prev').onclick=()=>choose(at-1);
  get('random').onclick=()=>choose(at+1+Math.floor(Math.random()*(rows.length-1)));
  get('listen').onclick=()=>play(rows[at]);
  shutter();
  refresh[2]=filter;
 }
 function catalogue(){
  const {get,root,find}=panelAt(3);
  let mode='all';
  const list=listing(3,'screen',8,39,37,(rows,at,start,count)=>{
   const m=optical(get('screen'),500,350);
   m.text('STATION',20,14,1.5,300,.65);m.text('LOCATION',365,14,1.5,120,.65);
   m.bar(15,34,470,1,'#52725e');
   rows.forEach(({n,slot},j)=>{
    const y=44+j*37,s=stations[n];
    if(at===j)m.bar(8,y-5,484,33);
    m.text(String(slot||start+j+1).padStart(2,'0'),20,y,1.8,32,.65);
    const width=Math.min(152,s.city.length*10.8);
    m.text(s.name,56,y,2.4,410-width,.85);
    m.text(s.city,480-width,y+2,1.8,width,.7);
   });
   if(!count)m.text('NO RESULTS',20,55,2.8,440);
   m.finish();
   get('count').textContent='';
   for(const digit of digits(count))node(get('count'),'span',digit,'digit');
   const s=rows[at];
   get('favourite').textContent=s&&favs.includes(s.n)?'FAVOURITED':'FAVOURITE';
   get('listen').disabled=get('favourite').disabled=!s;
   get('message').textContent=s?stations[s.n].name+' / '+stations[s.n].genre:'NO STATIONS';
  });
  function filter(keep){
   const q=norm(get('search').value);
   const all=stations.slice(0,curatedCount).map((_,n)=>n).sort((a,b)=>stations[a].name.localeCompare(stations[b].name));
   const pool=mode==='memory'?receiverMemory.list():mode==='favourites'?favs:all;
   list.set(pool.map((n,j)=>({n,slot:mode==='memory'?j+1:null})).filter(({n})=>{
    const s=stations[n];
    return s&&norm([s.name,s.city,s.genre,s.desc,...s.tags].join(' ')).includes(q);
   }),keep);
  }
  root.querySelectorAll('.mode').forEach(el=>el.onclick=()=>{
   mode=el.dataset.mode;
   root.querySelectorAll('.mode').forEach(m=>m.querySelector('button').setAttribute('aria-pressed',el===m));
   filter();
  });
  get('search').oninput=()=>filter();
  get('favourite').onclick=()=>{const n=list.current().n;favourite(n);filter(n)};
  get('listen').onclick=()=>play(list.current().n);
  node(find('.rf05-secondary'),'button','WORLDWIDE').onclick=()=>{advanced(3);setMode('world')};
  refresh[3]=()=>filter(list.current()&&list.current().n);
 }
 onAir();
 geographical();
 catalogue();
 function crate(){
  const {get,shutter}=panelAt(4);
  const colors=['#38483c','#52645d','#b76e48','#384d66','#555650','#8c7865','#687a70','#777583'];
  const box=get('crate'),art=get('artwork'),large=get('enlarged');
  let rows=[],at=0,alphabetical=false;
  function choose(index){
   at=rows.length?(index+rows.length)%rows.length:0;
   const record=rows[at];
   const m=optical(get('screen'),320,100);
   for(const id of ['prev','next','remove','open'])get(id).disabled=!record;
   get('count').textContent=digits(rows.length)+' RECORDS';
   art.artToken=(art.artToken||0)+1;art.textContent='';
   if(record){
    const {row,info,n}=record;
    Array.from(box.children).forEach((b,j)=>{
     b.classList.toggle('selected',j===at);
     b.setAttribute('aria-pressed',j===at);
    });
    const target=box.children[at];
    box.scrollLeft=target.offsetLeft-box.offsetLeft-(box.clientWidth-target.clientWidth)/2;
    cover(art,n,row.art,info.missing?null:[info.artist,info.title]);
    m.text(info.artist,14,15,4,292);m.text(info.title,14,53,2.7,292);
    m.text('RECORD '+digits(at+1),14,84,1.3,292);
    const message=get('message');
    message.textContent=info.station+' · '+info.date;
    if(record.copies.length>1){
     const picker=node(message,'select','');
     picker.setAttribute('aria-label','Saved broadcasts of this track');
     record.copies.forEach((copy,j)=>picker.add(new Option(copy.info.station+' · '+new Date(copy.row.time).toLocaleString(),j,false,copy.row===row)));
     picker.onchange=()=>{Object.assign(record,record.copies[picker.selectedIndex]);choose(at)};
    }
   }else{
    m.text(savedTracks.length?'NO RESULTS':'EMPTY COLLECTION',14,40,2.8,292);
    get('message').textContent=savedTracks.length?'TRY ANOTHER SEARCH':'SAVE A TRACK FROM PLAYER OR ON AIR';
   }
   m.finish();
  }
  function filter(keep){
   const q=norm(get('search').value);
   rows=[];
   const groups=new Map();
   savedTracks.forEach((row,index)=>{
    const n=names.indexOf(row.key);
    if(n<0)return;
    const info=rfRecordInfo(row,n);
    if(norm([info.artist,info.title,info.station,info.date,stations[n].city,stations[n].genre].join(' ')).includes(q))
    {
     const key=info.missing||!row.artist&&!splitTrack(row.text)?index:JSON.stringify([norm(info.artist),norm(info.title)]);
     if(!groups.has(key)){
      const group={row,info,n,index,copies:[]};
      groups.set(key,group);rows.push(group);
     }
     const group=groups.get(key);
     group.copies.push({row,info,n});
     if(row===keep)Object.assign(group,{row,info,n});
    }
   });
   if(alphabetical)rows.sort((a,b)=>a.info.artist.localeCompare(b.info.artist));
   box.textContent='';
   rows.forEach(({info,index},j)=>{
    const b=node(box,'button','','spine');
    b.style.background=colors[index%colors.length];
    b.setAttribute('aria-label',info.artist+' / '+info.title);
    node(b,'span',info.artist);
    b.onclick=()=>choose(j);
   });
   choose(Math.max(0,rows.findIndex(r=>r.row===keep)));
  }
  get('next').onclick=()=>choose(at+1);
  get('prev').onclick=()=>choose(at-1);
  get('search').oninput=()=>filter();
  get('sort').onclick=()=>{
   alphabetical=!alphabetical;
   get('sort').textContent=alphabetical?'NEWEST':'A-Z';
   filter();
  };
  get('journal').onclick=()=>{
   sheet('Listening Journal');
   if(!recent.length)return note('No recent plays yet.');
   entries(tray,recent,'',get('journal').onclick);
  };
  get('history').onclick=()=>passport();
  get('open').onclick=()=>{
   const {row,n}=rows[at];
   rfOpenRecord(row,n);
  };
  get('remove').onclick=()=>{
   const {row,info}=rows[at];
   if(!confirm('Remove '+info.artist+' — '+info.title+' ('+info.station+', '+info.date+') from your Crate?'))return;
   const index=savedTracks.indexOf(row);
   if(index<0)return;
   const next=savedTracks.slice();
   next.splice(index,1);
   if(!writeArray('rfTracks',next))return notifyRadio('Unable to save changes');
   savedTracks.splice(index,1);keepOnline();filter();notifyRadio('Record removed');
  };
  button(art,'Enlarge artwork',()=>{
   if(!rows[at])return;
   const {n,row}=rows[at];
   const info=rows[at].info;
   cover(large,n,row.art,info.missing?null:[info.artist,info.title]);large.classList.add('open');
  });
  large.onclick=()=>large.classList.remove('open');
  document.addEventListener('keydown',e=>{if(e.key==='Escape')large.click()});
  let x,y;
  art.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
  art.ontouchend=e=>{
   const dx=e.changedTouches[0].clientX-x;
   if(Math.abs(dx)>Math.max(35,Math.abs(e.changedTouches[0].clientY-y)*1.5)){e.preventDefault();choose(at+Math.sign(-dx))}
  };
  shutter();
  refresh[4]=()=>filter(rows[at]&&rows[at].row);
  new MutationObserver(()=>{
   if($('sheet').hidden)filter(rows[at]&&rows[at].row);
  }).observe($('sheet'),{attributes:true,attributeFilter:['hidden']});
 }
 crate();
 player();
 window.rf06Library=()=>{refresh[3]();refresh[4]()};
 startTower();
 navigation.layout();
})();
