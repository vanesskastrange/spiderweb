'use strict';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const typing = document.querySelector('[data-type]');
if (typing && !reduced) {
  const full = typing.textContent;
  const displayed = document.createElement('span');
  displayed.setAttribute('aria-hidden','true');
  typing.after(displayed);
  typing.style.position = 'absolute';
  typing.style.width = '1px';
  typing.style.height = '1px';
  typing.style.overflow = 'hidden';
  typing.style.clipPath = 'inset(50%)';
  typing.parentElement.classList.add('typing');
  let i = 0;
  setTimeout(function step() {
    displayed.textContent = full.slice(0, ++i);
    if(i < full.length) setTimeout(step,35);
    else typing.parentElement.classList.remove('typing');
  },240);
}
const direct = document.querySelector('#direct-email');
const form = document.querySelector('#brief');
if (direct && form) {
 const copy=document.querySelector('#copy'), copied=document.querySelector('#copy-status'), formStatus=document.querySelector('#form-status');
 form.hidden = false;
 copy.hidden = false;
 function draft() {
   const fields=new FormData(form);
   const name=String(fields.get('name')).trim(), details=String(fields.get('details')).trim(), service=String(fields.get('service'));
   if(!name||!details){formStatus.textContent='Doplň prosím jméno a pár vět o projektu.';return null;}
   return {subject:'Spider Web | '+service+' | '+name.replace(/[\r\n]/g,' '),body:'Ahoj,\n\n'+details+'\n\nDíky,\n'+name};
 }
 async function clipboard(text,status,ok,fail) {
   try{await navigator.clipboard.writeText(text);status.textContent=ok;}
   catch{status.textContent=fail;}
 }
 copy.addEventListener('click',()=>clipboard(direct.textContent,copied,'Adresa zkopírována.','Adresu můžeš zkopírovat přímo z odkazu.'));
 form.addEventListener('submit',e=>{
   e.preventDefault();const m=draft();if(!m)return;
   formStatus.textContent='Pokud se aplikace neotevřela, můžeš text poptávky zkopírovat.';
   window.location.href=direct.getAttribute('href')+'?subject='+encodeURIComponent(m.subject)+'&body='+encodeURIComponent(m.body);
 });
 document.querySelector('#copy-brief').addEventListener('click',()=>{
   if(!form.reportValidity())return;const m=draft();if(!m)return;
   clipboard('Komu: '+direct.textContent+'\nPředmět: '+m.subject+'\n\n'+m.body,formStatus,'Poptávka zkopírována.','Kopírování se nezdařilo. Zkus otevřít e-mail nebo text označit ručně.');
 });
}

(() => {
  const visual=document.querySelector('[data-web]');
  const svg=visual?.querySelector('svg.silk');
  if(!svg)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const rings=[...svg.querySelectorAll('g[stroke] > path')].filter(p=>/^M.*Q.*Z$/s.test(p.getAttribute('d')??'')).map(p=>{
    const numbers=p.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).map(Number);
    const pts=[],controls=[];
    pts.push([numbers[0],numbers[1]]);
    for(let i=2;i<numbers.length;i+=4){controls.push([numbers[i],numbers[i+1]]);if(i+4<numbers.length)pts.push([numbers[i+2],numbers[i+3]])}
    return {pts,controls};
  });
  if(rings.length!==10||rings.some(r=>r.pts.length!==22))return;
  const ns = 'http://www.w3.org/2000/svg';
  function make(tag, attributes = {}, parent = svg) {
    const node = document.createElementNS(ns, tag);
    for (const [k,v] of Object.entries(attributes)) node.setAttribute(k,v);
    parent.append(node);
    return node;
  }
  const spider = make('g',{class:'loom-spider',role:'button',tabindex:'0','aria-label':'Chytit pavouka'});
  const model = make('g',{transform:'scale(1.02)'},spider);
  const legs = 'M-3 -5 -8 -9 -12 -7 M-3 -3 -10 -4 -14 -1 M-3 -1 -10 1 -13 5 M-3 2 -8 6 -10 10';
  function leg(side, shape) {
    const pair = make('g',{transform:shape},model);
    make('path',{d:legs,class:'legs '+side,stroke:'#111210','stroke-width':3.7,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'},pair);
    make('path',{d:legs,class:'legs '+side,stroke:'#b9e27f','stroke-width':1.4,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'},pair);
  }
  leg('left','scale(1 1)'); leg('right','scale(-1 1)');
  make('ellipse',{cx:0,cy:3.3,rx:4.7,ry:6.5,fill:'#a6dc53',stroke:'#18201a','stroke-width':1.1},model);
  make('ellipse',{cx:0,cy:-4,rx:3.4,ry:3.7,fill:'#c4f191',stroke:'#18201a','stroke-width':1},model);

  // Each leg follows the real quadratic thread or one of its straight spokes.
  const path=[];
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const mod=(a,n)=>((a%n)+n)%n;
  let ring=4, knot=17;
  function add(points,pause,speed) {
    const lengths=[0];
    for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+dist(points[i-1],points[i]));
    path.push({points,lengths,length:lengths.at(-1),pause,speed});
  }
  function around(count,dir,pause,speed) {
    const r=rings[ring],points=[r.pts[knot]];
    for(let i=0;i<count;i++){
      const next=mod(knot+dir,22), c=r.controls[dir===1?knot:next],p=r.pts[knot],q=r.pts[next];
      for(let j=1;j<=7;j++){const t=j/7;points.push(lerp(lerp(p,c,t),lerp(c,q,t),t));}
      knot=next;
    }
    add(points,pause,speed);
  }
  function across(target,pause,speed) {
    const points=[rings[ring].pts[knot]], dir=target>ring?1:-1;
    while(ring!==target){ring+=dir;points.push(rings[ring].pts[knot])}
    add(points,pause,speed);
  }
  around(3,1,.65,19); across(6,1.3,15);
  around(5,1,1.65,20); across(5,.48,16);
  around(4,1,1.05,18); across(3,.7,16);
  around(5,1,1.65,19); across(5,.54,16);
  around(5,1,.85,19); across(4,1.2,15);
  let frame=0,last=null,index=0,progress=0,angle=null,seen=true,paused=false;
  let direction=1,dwell=0,pace=0,flee=0,lastPointer=0;
  let returning=false, lowerEdge=Infinity, caught=false, aimed=false;
  let position=path[0].points[0],tangent=[1,0];
  const inIntro=()=>document.documentElement.classList.contains('sw-loading');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const hit=make('circle',{r:25,cx:0,cy:1,fill:'transparent',class:'spider-hit'},spider);
  function measureEdge(){
    const m=svg.getScreenCTM();
    const bounds=visual.getBoundingClientRect();
    const faded=matchMedia('(min-width:721px)').matches?bounds.height*.10:0;
    lowerEdge=m&&m.d>0?(bounds.bottom-faded-m.f)/m.d+5:Infinity;
  }
  function render(leg,d,dt){
    const j=Math.max(1,leg.lengths.findIndex(l=>l>=d));
    const a=leg.points[j-1],b=leg.points[j],segment=leg.lengths[j]-leg.lengths[j-1];
    position=lerp(a,b,segment?Math.max(0,Math.min(1,(d-leg.lengths[j-1])/segment)):0);
    tangent=[b[0]-a[0],b[1]-a[1]];
    const next=90+Math.atan2(tangent[1]*direction,tangent[0]*direction)*180/Math.PI;
    angle=angle===null?next:angle+(mod(next-angle+180,360)-180)*(1-Math.exp(-dt*(flee>0||returning?19:6)));
    spider.setAttribute('transform','translate('+position[0].toFixed(2)+' '+position[1].toFixed(2)+') rotate('+angle.toFixed(2)+')');
  }
  function loop(now){
    if(last===null)last=now;
    const dt=Math.max(0,Math.min(.06,(now-last)/1000));
    last=now; let leg=path[index];
    const isFleeing=flee>0||returning;
    flee=Math.max(0,flee-dt);
    if(isFleeing)dwell=0;else dwell=Math.max(0,dwell-dt);
    const remain=direction>0?leg.length-progress:progress;
    const want=dwell>0?0:returning?Math.max(58,leg.speed*3.4):isFleeing?leg.speed*(1+7.1*Math.min(1,flee/.44)):leg.speed*Math.min(1,Math.max(.32,remain/21));
    pace+=(want-pace)*(1-Math.exp(-dt*(isFleeing?22:4.7)));
    progress+=dt*pace*direction;
    if((direction>0&&progress>=leg.length)||(direction<0&&progress<=0)){
      const spill=direction>0?progress-leg.length:-progress;
      if(!isFleeing)dwell=leg.pause;
      index=mod(index+direction,path.length);
      leg=path[index];progress=direction>0?spill:leg.length-spill;
      if(!isFleeing)pace=0;
    }
    render(leg,Math.min(leg.length,Math.max(0,progress)),dt);
    if(!returning&&position[1]>lowerEdge){direction*=-1;returning=true;flee=0;dwell=0;}
    else if(returning&&position[1]<lowerEdge-28){returning=false;}
    svg.classList.toggle('loom-walking',pace>3&&dwell===0);
    svg.classList.toggle('loom-startled',isFleeing);
    frame=requestAnimationFrame(loop);
  }
  function sync(){
    const focused=document.activeElement===spider&&spider.matches(':focus-visible');
    const run=seen&&!paused&&!caught&&!aimed&&!focused&&!document.hidden&&!motion.matches&&!inIntro();
    if(run&&!frame){last=null;frame=requestAnimationFrame(loop);}
    if(!run&&frame){cancelAnimationFrame(frame);frame=0;last=null;svg.classList.remove('loom-walking','loom-startled');}
    visual.dataset.crawling=run?'running':'paused';
  }
  function dodge(e){
    if(caught||aimed||!fine.matches||e.pointerType!=='mouse'||!frame||returning)return;
    if(e.type==='pointermove' && (e.timeStamp-lastPointer<110 || Math.hypot(e.movementX,e.movementY)<2))return;
    lastPointer=e.timeStamp;
    const ctm=svg.getScreenCTM();if(!ctm)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(ctm.inverse());
    const toward=(p.x-position[0])*tangent[0]+(p.y-position[1])*tangent[1];
    const incoming=e.movementX*tangent[0]+e.movementY*tangent[1];
    if(Math.abs(toward)>2)direction=toward>0?-1:1;
    else if(Math.abs(incoming)>1)direction=incoming>=0?1:-1;
    flee=1.38;dwell=0;
    visual.dataset.lastScare=String((Number(visual.dataset.lastScare)||0)+1);
  }
  function catchSpider(){
    if(caught||inIntro())return;
    caught=true; aimed=false; sync();
    visual.dataset.crawling='caught';
    spider.setAttribute('aria-disabled','true');
    spider.setAttribute('aria-label','Pavouk chycen');
    spider.setAttribute('tabindex','-1');
    const [x,y]=position;
    const a=angle??0;
    const matrix=svg.getScreenCTM();
    const clip=visual.getBoundingClientRect();
    const visibleBottom=matrix&&matrix.d>0?(clip.bottom-matrix.f)/matrix.d:552;
    const endY=Math.max(y,Math.min(y+68,540,visibleBottom-14));
    const thread=make('line',{class:'catch-thread',x1:x,y1:y,x2:x,y2:y});
    svg.insertBefore(thread,spider);
    function pose(t){
      const slide=Math.min(1,t/.72);
      const distance=slide*slide*(3-2*slide);
      const rest=Math.max(0,(t-.72)/.28);
      const sway=4.5*Math.sin(rest*Math.PI*2)*(1-rest);
      const xx=x+sway, yy=y+(endY-y)*distance;
      const tilt=a+(180-a)*distance+sway*3;
      thread.setAttribute('x2',xx.toFixed(2));
      thread.setAttribute('y2',yy.toFixed(2));
      spider.setAttribute('transform','translate('+xx.toFixed(2)+' '+yy.toFixed(2)+') rotate('+tilt.toFixed(2)+')');
    }
    function finish(){
      pose(1); spider.classList.add('spider-dead');
      const note=visual.querySelector('.spider-note');
      if(note)note.textContent='// rip, pavouku :(';
    }
    if(motion.matches){finish();return;}
    const start=performance.now();
    function fall(now){const t=Math.min(1,(now-start)/930);pose(t);if(t<1)requestAnimationFrame(fall);else finish();}
    requestAnimationFrame(fall);
  }
  hit.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0&&!caught){aimed=true;sync();}});
  const stopAim=()=>{if(aimed){aimed=false;sync();}};
  window.addEventListener('pointerup',stopAim,{passive:true});
  window.addEventListener('pointercancel',stopAim,{passive:true});
  spider.addEventListener('click',catchSpider);
  spider.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();catchSpider();}});
  spider.addEventListener('focus',sync);
  spider.addEventListener('blur',sync);
  hit.addEventListener('pointerenter',dodge);
  hit.addEventListener('pointermove',dodge);
  render(path[0],0,0);
  measureEdge();
  if('ResizeObserver' in window){const edges=new ResizeObserver(measureEdge);edges.observe(visual);edges.observe(svg);}
  window.addEventListener('resize',measureEdge,{passive:true});
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('spider:intro-end',sync);
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented){paused=true;sync();}});
  window.addEventListener('pagehide',()=>{if(frame){cancelAnimationFrame(frame);frame=0;last=null;}});
  window.addEventListener('pageshow',sync);
  if('IntersectionObserver' in window){
    seen=false;
    new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;sync()},{threshold:.03}).observe(visual);
  }
  sync();
})();

/* Matrix intro. The real header mark travels from the center to its own box. */
(() => {
  const root=document.documentElement;
  const screen=document.querySelector('.matrix-screen');
  const rain=document.querySelector('#matrix-rain');
  const mark=document.querySelector('.top .brand svg');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  if(!screen||!rain||!mark)return;
  let active=false, rainFrame=0, hold=0, failsafe=0, flight, fade, ctx, columns=[], width=0, height=0, last=0;
  let step=18, draining=false, matrixLocked=false;
  let heroLanes=new WeakMap();
  const alphabet='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789{}[]()<>/;:=$#_+-.*&|';

  const phone=matchMedia('(max-width:720px)');
  let letterMoves=[], parked=[], phaseTimer=0, sizeTimer=0;
  function prepareLetters(){
    if(!phone.matches||motion.matches)return [];
    const elements=document.querySelectorAll('.hero-label,.hero-copy h1,.hero-copy .lede');
    for(const element of elements){
      if(element.querySelector('.sw-matrix-glyph'))continue;
      const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
      const texts=[];
      for(let node=walker.nextNode();node;node=walker.nextNode()){if(/\S/.test(node.data))texts.push(node);}
      for(const node of texts){
        const frag=document.createDocumentFragment();
        for(const token of node.data.split(/(\s+)/)){
          if(!token)continue;
          if(/^\s+$/.test(token)){frag.append(document.createTextNode(token));continue;}
          const word=document.createElement('span');word.className='sw-matrix-word';
          for(const char of Array.from(token)){
            const glyph=document.createElement('span');glyph.className='sw-matrix-glyph';glyph.textContent=char;word.append(glyph);
          }
          frag.append(word);
        }
        node.replaceWith(frag);
      }
    }
    const letters=[...document.querySelectorAll('.hero .sw-matrix-glyph')];
    if(letters.length)root.classList.add('sw-letter-stage');
    return letters;
  }

  const heroHalo='0 0 5px #83ff85b3,0 0 12px #5eff7960';
  function landLetters(letters){
    if(!phone.matches||motion.matches||!columns.length)return 0;
    const field=screen.getBoundingClientRect();
    const taken=new Map();
    let lastLanding=0;
    for(const glyph of letters){
      const box=glyph.getBoundingClientRect();
      if(!box.width||!box.height)continue;
      const column=heroLanes.get(glyph);
      if(!column)continue;
      const lane=column.index, slot=taken.get(lane)||0;
      taken.set(lane,slot+1);
      const lastHead=field.top+column.y-step*.8;
      const startCeiling=field.top+Math.min(9,box.top-field.top-74);
      const startY=lastHead-Math.max(0,Math.ceil((lastHead-startCeiling)/step)+slot)*step;
      const dy=startY-box.top;
      const finalStyle=getComputedStyle(glyph);
      const scale=step/(parseFloat(finalStyle.fontSize)||step);
      const lanePose=(y)=>'translateY('+y+'px) scale('+scale+')';
      const trail='#9dffa0';
      const delay=Math.min(510,lane%347+slot*48);
      const duration=1060+((lane*29)%238)+Math.min(135,slot*21);
      lastLanding=Math.max(lastLanding,delay+duration);
      parked.push({glyph,scale,color:finalStyle.color});
      letterMoves.push(glyph.animate([
        {transformOrigin:'left top',transform:lanePose(dy),opacity:0,color:trail,textShadow:heroHalo},
        {offset:.14,transform:lanePose(dy*.79),opacity:.98,color:trail,textShadow:heroHalo},
        {offset:.48,transform:lanePose(dy*.35),opacity:1,color:trail,textShadow:heroHalo},
        {offset:.86,transform:'translate(0,0) scale('+scale+')',opacity:1,color:trail,textShadow:heroHalo},
        {transform:'translate(0,0) scale('+scale+')',opacity:1,color:finalStyle.color,textShadow:heroHalo}
      ],{delay,duration,easing:'cubic-bezier(.27,.1,.36,1)',fill:'forwards'}));
    }
    return lastLanding;
  }
  function sizeLetters(){
    if(!active)return;
    const duration=430;
    for(const [i,{glyph,scale,color}] of parked.entries()){
      const settle=(v)=>'translate(0,0) scale('+v+')';
      letterMoves.push(glyph.animate([
        {transformOrigin:'left top',transform:settle(scale),color,opacity:1,textShadow:heroHalo,easing:'steps(1,jump-end)'},
        {offset:.36,transform:settle(scale+(1-scale)*.53),color,opacity:1,textShadow:heroHalo,easing:'steps(1,jump-end)'},
        {offset:.64,transform:settle(scale<1?1.045:1),color,opacity:1,textShadow:heroHalo,easing:'steps(1,jump-end)'},
        {transform:settle(1),color,opacity:1,textShadow:heroHalo}
      ],{duration,delay:(i*17)%90,fill:'forwards'}));
    }
    sizeTimer=setTimeout(finish,duration+100);
  }
  function finish() {
    clearTimeout(hold); clearTimeout(failsafe); clearTimeout(phaseTimer); clearTimeout(sizeTimer); clearTimeout(window.spiderIntroFailSafe);
    cancelAnimationFrame(rainFrame);
    root.classList.remove('sw-ready','sw-loading','sw-letter-stage','sw-page-revealed');
    for(const move of letterMoves)move.cancel();
    letterMoves=[];parked=[];
    flight?.cancel();fade?.cancel();
    mark.style.removeProperty('transform');
    screen.hidden=true;
    screen.style.removeProperty('opacity');
    active=false;
    draining=false;matrixLocked=false;
    document.dispatchEvent(new Event('spider:intro-end'));
  }
  function alignRain(letters,bounds){
    heroLanes=new WeakMap();
    if(!letters.length)return;
    const original=columns.filter(c=>!c.seeded);
    const previous=columns.filter(c=>c.seeded);
    const lanes=new Map();
    for(const glyph of letters){
      const box=glyph.getBoundingClientRect();
      if(!box.width||!box.height)continue;
      const x=box.left-bounds.left;
      const key=Math.round(x*100)/100;
      let lane=lanes.get(key);
      if(!lane){
        const prev=previous.find(c=>Math.abs(c.x-x)<.4);
        lane=prev??{x,y:(Math.random()*1.08-.14)*height,v:.62+Math.random()*.91,p:.64+Math.random()*.24,seeded:true,index:Math.round(Math.abs(x)*117)%997};
        lane.x=x;lanes.set(key,lane);
      }
      heroLanes.set(glyph,lane);
    }
    const vertical=[...lanes.values()];
    columns=original.filter(c=>!vertical.some(v=>Math.abs(v.x-c.x)<step*.31)).concat(vertical);
  }
  function fit(letters) {
    const bounds=screen.getBoundingClientRect();
    width=bounds.width||innerWidth;height=bounds.height||innerHeight;
    const dpr=Math.min(devicePixelRatio||1,1.5);
    rain.width=Math.round(width*dpr);rain.height=Math.round(height*dpr);
    step=width<600?14:18;
    ctx=rain.getContext('2d',{alpha:false});
    if(!ctx)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.fillStyle='#020603';ctx.fillRect(0,0,width,height);
    ctx.font=step+'px ui-monospace, monospace';
    columns=Array.from({length:Math.ceil(width/step)},(_,i)=>({x:i*step,y:(Math.random()*1.25-.18)*height,v:.7+Math.random()*1.2,p:Math.random()}));
    alignRain(letters,bounds);
    for(const c of columns){for(let j=12;j>0;j--){
      ctx.globalAlpha=Math.max(0,(c.seeded?.15:.29)*(1-j/13)*(0.35+c.p));
      ctx.fillStyle='#19a63b';ctx.fillText(alphabet[Math.random()*alphabet.length|0],c.x,c.y-j*step);
    }}
    ctx.globalAlpha=1;
  }
  function paint(t) {
    if(!active||!ctx)return;
    if(t-last>34){
      last=t;
      ctx.fillStyle='rgba(2,6,3,.105)';ctx.fillRect(0,0,width,height);
      for(const c of columns){
        if(draining&&c.y>height+step*13)continue;
        const glyph=alphabet[Math.random()*alphabet.length|0];
        if(c.seeded)ctx.globalAlpha=.53;
        ctx.fillStyle=c.p>.79?'#b8ff9a':c.p>.41?'#57eb66':'#25a244';
        if(c.p>.61){
          const tail=ctx.createLinearGradient(0,c.y-step*.4,0,c.y+step*1.35);
          tail.addColorStop(0,'rgba(61,251,91,0)');
          tail.addColorStop(.34,'rgba(61,251,91,.31)');
          tail.addColorStop(1,'rgba(61,251,91,0)');
          ctx.save();ctx.fillStyle=tail;ctx.fillRect(c.x+step*.29,c.y-step*.4,1.15,step*1.75);ctx.restore();
        }
        ctx.fillText(glyph,c.x,c.y);
        if(c.seeded)ctx.globalAlpha=1;
        c.y+=step*c.v*(draining?1.12:1);
        if(!draining&&c.y>height+step*(3+c.p*11))c.y=-Math.random()*height*.45;
      }
    }
    rainFrame=requestAnimationFrame(paint);
  }
  function begin() {
    if(active||motion.matches){if(motion.matches)finish();return}
    if(typeof mark.animate!=='function'){finish();return}
    active=true;
    root.classList.add('sw-loading');
    screen.hidden=false;
    mark.style.removeProperty('transform');
    const end=mark.getBoundingClientRect();
    const cx=innerWidth/2, cy=innerHeight/2;
    const dx=cx-(end.left+end.width/2),dy=cy-(end.top+end.height/2);
    const scale=(innerWidth<600?89:112)/Math.max(end.width,1);
    const first='translate('+dx+'px,'+dy+'px) scale('+scale+')';
    mark.style.transform=first;
    root.classList.add('sw-ready');
    const letters=prepareLetters();
    fit(letters);last=0;rainFrame=requestAnimationFrame(paint);
    if(letters.length&&document.fonts)document.fonts.ready.then(()=>{if(active&&!matrixLocked)alignRain(letters,screen.getBoundingClientRect());});
    failsafe=setTimeout(finish,letters.length?5700:3250);
    hold=setTimeout(()=>{
      if(!active)return;
      const mobileScene=phone.matches&&letters.length>0;
      if(!mobileScene){
        flight=mark.animate([{transform:first},{transform:'translate(0px,0px) scale(1)'}],{duration:1060,easing:'cubic-bezier(.69,0,.24,1)',fill:'forwards'});
        fade=screen.animate([{opacity:1,offset:0},{opacity:1,offset:.12},{opacity:0,offset:1}],{duration:1060,easing:'ease-in-out',fill:'forwards'});
        flight.onfinish=finish;
        return;
      }
      matrixLocked=true;
      const landingTime=landLetters(letters);
      phaseTimer=setTimeout(()=>{
        if(!active)return;
        draining=true;
        const duration=1120;
        flight=mark.animate([{transform:first},{transform:'translate(0px,0px) scale(1)'}],{duration,easing:'cubic-bezier(.42,.05,.22,1)',fill:'forwards'});
        fade=screen.animate([
          {opacity:1,offset:0,easing:'steps(1,jump-end)'},{opacity:1,offset:.34,easing:'steps(1,jump-end)'},
          {opacity:.72,offset:.54,easing:'steps(1,jump-end)'},{opacity:.35,offset:.77,easing:'steps(1,jump-end)'},{opacity:0,offset:1}
        ],{duration,fill:'forwards'});
        flight.onfinish=()=>{
          if(!active)return;
          screen.hidden=true;
          cancelAnimationFrame(rainFrame);
          root.classList.add('sw-page-revealed');
          phaseTimer=setTimeout(sizeLetters,80);
        };
      },landingTime+260);
    },1120);
  }
  if(root.classList.contains('sw-loading'))begin();
  window.addEventListener('pageshow',e=>{if(e.persisted&&!motion.matches&&!root.hasAttribute('data-skip-intro-on-history'))begin()});
  motion.addEventListener('change',()=>{if(motion.matches&&active)finish()});
})();

(() => {
  const bar=document.querySelector('.masthead');
  if(!bar)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  function cancel(){if(frame){cancelAnimationFrame(frame);frame=0}}
  for(const name of ['wheel','touchstart','pointerdown'])window.addEventListener(name,cancel,{passive:true});
  window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))cancel()});
  bar.addEventListener('click',e=>{
    const link=e.target.closest('a');
    if(e.defaultPrevented||!link||e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    const url=new URL(link.href,location.href);
    const topLink=link.classList.contains('header-top-hit');
    const same=url.origin===location.origin&&url.pathname===location.pathname&&url.search===location.search&&!url.hash;
    if(!topLink&&!same)return;
    e.preventDefault();cancel();
    const y=window.scrollY;
    if(!y)return;
    if(motion.matches){window.scrollTo({top:0,behavior:'instant'});return;}
    const duration=Math.max(850,Math.min(1450,820+y*.22));
    const start=performance.now();
    function glide(now){
      const p=Math.min(1,(now-start)/duration);
      const ease=p<.5?4*p*p*p:1-(-2*p+2)**3/2;
      window.scrollTo({top:y*(1-ease),behavior:'instant'});
      frame=p<1?requestAnimationFrame(glide):0;
    }
    frame=requestAnimationFrame(glide);
  });
})();

/* Mobile navigation: a small disclosure; links remain native anchors. */
(() => {
  const panel=document.querySelector('#primary-menu');
  const toggle=document.querySelector('.mobile-menu');
  if(!panel||!toggle)return;
  const header=toggle.closest('.top');
  const isSmall=matchMedia('(max-width:720px)');
  const setOpen=(open,focus=false)=>{
    toggle.setAttribute('aria-expanded',String(open));
    header.toggleAttribute('data-open',open);
    if(focus)toggle.focus();
  };
  toggle.hidden=false;
  header.classList.add('menu-ready');
  toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));
  panel.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false);});
  document.addEventListener('pointerdown',e=>{if(!header.contains(e.target))setOpen(false);},{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.hasAttribute('data-open')){e.preventDefault();setOpen(false,true);}});
  isSmall.addEventListener('change',()=>setOpen(false));
})();
