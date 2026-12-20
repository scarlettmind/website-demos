(()=>{
'use strict';
const $=(query,scope=document)=>scope.querySelector(query);
const $$=(query,scope=document)=>Array.from(scope.querySelectorAll(query));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const bundle=$('#bundle')?JSON.parse($('#bundle').textContent):null;
const zh=()=>document.documentElement.lang.startsWith('zh');
const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function time(){const t=$('time');if(t)t.textContent=fmt.format(new Date())}
setInterval(time,1000);
const prefs={i:0,m:'gallery',x:0,y:0,service:'',list:0};
try{Object.assign(prefs,JSON.parse(sessionStorage.getItem('elsewhere-portfolio-1')||'{}'))}catch{}
const save=()=>{try{sessionStorage.setItem('elsewhere-portfolio-1',JSON.stringify(prefs))}catch{}};
let stop=()=>{};
function animate(el,keyframes,options){
 if(!reduced.matches&&el.animate)el.animate(keyframes,options)
}
function start(){
 stop();stop=()=>{};
 if(bundle){
  const key=location.hash ? location.hash.slice(2) : 'zh/ashley/';
  const p=Object.hasOwn(bundle.pages,key)?bundle.pages[key]:bundle.pages[''];
  document.title=p.title;
  document.documentElement.lang=p.lang;
  document.body.dataset.page=p.page;
  $('#app').innerHTML=p.html;
  $$('img[data-file]').forEach(el=>el.src=bundle.media[el.dataset.file]);
  window.scrollTo(0,0)
 }
 time();
 if($('.home'))stop=setupWork($('.home'));
 if($('.brief'))brief();
 for(const option of $$('[data-format]')){
  option.onclick=()=>{
   const figure=$('.specimen');
   const top=figure.getBoundingClientRect().bottom;
   figure.classList.toggle('wide',option.dataset.format==='1');
   for(const b of $$('[data-format]'))b.setAttribute('aria-pressed',String(b===option));
   window.scrollBy(0,figure.getBoundingClientRect().bottom-top);
   animate(figure,[{opacity:.55},{opacity:1}],{duration:400})
  }
 }
 if($('.pause')){
  const btn=$('.pause'),headline=$('.specimen b');
  btn.onclick=()=>{
   const paused=headline.style.animationPlayState!=='paused';
   headline.style.animationPlayState=paused?'paused':'running';
   btn.textContent=paused?(zh()?'继续播放':'Play motion'):(zh()?'暂停动效':'Pause motion')
  }
 }
 const cover=$('.cover img');
 if(cover&&!reduced.matches&&!$('.cover.scanner,.cover.fuji,.cover.city')){
  const scroll=()=>{cover.style.transform='translateY('+Math.min(5,scrollY/Math.max(1,innerHeight)*5)+'%) scale(1.11)'};
  window.addEventListener('scroll',scroll,{passive:true});
  stop=()=>window.removeEventListener('scroll',scroll);
 }
 if(location.hash==='#services'||location.hash==='#examples'){
  if(!bundle&&$('.home'))location.replace($('.studio-menu > a').href+location.hash);
  else $(location.hash)?.scrollIntoView()
 }
}
function brief(){
 const field=$('.brief textarea'),select=$('.brief select'),status=$('.status');
 const choice=Array.from(select.options).find(o=>o.value===prefs.service);
 if(choice)choice.selected=true;
 const reset=()=>status.textContent='';
 field.oninput=reset;select.onchange=reset;
 $('.copy').onclick=async()=>{
  const subject=(select.selectedOptions?.[0]||Array.from(select.options).find(o=>o.selected)||select.options[0]).textContent;
  const text=field.value.startsWith(subject+'\n\n')?field.value.trim():subject+'\n\n'+field.value.trim();
  let copied=false;
  try{await navigator.clipboard.writeText(text);copied=true}catch{
   const tmp=document.createElement('textarea');tmp.value=text;
   tmp.style='position:fixed;left:0;top:0;opacity:0';
   document.body.append(tmp);tmp.select();
   try{copied=document.execCommand('copy')}catch{}
   tmp.remove()
  }
  if(!copied){field.value=text;field.select()}
  status.textContent=copied?(zh()?'已复制，可粘贴到私信。':'Copied. Paste it into your message.'):(zh()?'内容已选中，请手动复制。':'Text selected. Please copy it manually.')
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a||e.defaultPrevented)return;
 if(a.dataset.brief)prefs.service=a.dataset.brief;
 if(a.matches('.follow,.tile,.row,.print'))prefs.i=Number(a.dataset.i);
 if(a.matches('.logo'))Object.assign(prefs,{i:0,x:0,y:0,m:'gallery',list:0});
 if(a.matches('.logo')&&$('.home')&&bundle&&a.hash===(location.hash||'#/')){e.preventDefault();start()}
 save()
});
if(bundle)window.addEventListener('hashchange',()=>{
 if(document.startViewTransition&&!reduced.matches)document.startViewTransition(start);
 else start()
});
const mod=(n,m)=>(n%m+m)%m;
function setupWork(main){
 const orbit=$('.orbit'),stage=$('.stage'),show=$('.show'),wall=$('.wall'),list=$('.list');
 const items=$$('.panel',stage),n=items.length;
 const caption=$('.headline'),number=$('.number'),progress=$('.progress b'),cursor=$('.cursor');
 const ac=new AbortController();
 const on=(el,type,handler,opts={})=>el.addEventListener(type,handler,{...opts,signal:ac.signal});
 let mode,frame=0,from=performance.now(),curr=+prefs.i||0,goal=curr,selected=-1;
 let spin=0,spinGoal=0,pitch=0,pitchGoal=0,ring=[],radius=0,diameter=0,depth=0;
 let W=1,H=1,pw,ph,gap,cy,curve,cellW,cellH;
 let tilt=0,lift=0,dy=0,pointer=null,dragged=false,lastWheel=-1000,wheelSum=0,timer;
 let x=prefs.x||0,y=prefs.y||0,xGoal=x,yGoal=y,tiles=[];
 const ease={duration:720,easing:'cubic-bezier(.18,.76,.19,1)'};
 const hideCursor=()=>cursor.classList.remove('active');
 const wake=()=>{if(!frame){from=performance.now();frame=requestAnimationFrame(move)}};
 function label(idx){
  idx=mod(idx,n); if(idx===selected)return;
  selected=idx;
  const focus=items[idx];
  caption.href=focus.getAttribute('href');
  $('h2',caption).textContent=focus.dataset.name;
  $('span',caption).textContent=focus.dataset.type;
  number.textContent=String(idx+1).padStart(2,'0');progress.style.width=100*(idx+1)/n+'%';
  for(const el of items){el.classList.toggle('focus',el===focus);el.style.viewTransitionName=el===focus?'art-'+el.dataset.art:'none';el.tabIndex=-1}
  caption.getAnimations?.().forEach(a=>a.cancel());
  animate(caption,[{opacity:.2,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{...ease,duration:420});
  prefs.i=idx;
 }
 // A projective transform per panel. Matching both vertical edges to the
 // projected ribbon keeps adjacent frames separated through a full turn.
 function edge(u){
  const d=u*u,fall=(d-.23)/(d+1.16);
  const left=(.32*Math.atan(1.27*u)+.045*u)*curve;
  const h=ph*(1-.40*fall);
  const mid=cy-ph*(.395+lift)*fall+ph*tilt*Math.tanh(u);
  return [W*.5+left,mid-h*.5,h]
 }
 function ribbon(){
  label(Math.round(curr));
  for(let i=0;i<n;i++){
   const off=mod(i-curr+n/2,n)-n/2,el=items[i];
   const [a,b,h]=edge(off-.5+gap),[c,d,j]=edge(off+.5-gap);
   el.hidden=(a>=W+1||c<=-1);
   if(el.hidden)continue;
   const r=h/j;
   el.style.transform='matrix3d('+[(c*r-a)/pw,(d*r-b)/pw,0,(r-1)/pw,0,h/ph,0,0,0,0,1,0,a,b,0,1].join(',')+')'
  }
 }
 // Project each print onto a helix. Depth sets scale, yaw and drawing order.
 function buildRing(){
  if(!ring.length){
   ring=items.map((it,i)=>{
    const el=document.createElement('a');
    el.className='print';el.setAttribute('aria-label',it.dataset.name);el.href=it.getAttribute('href');el.dataset.i=i;
    el.append(it.firstElementChild.cloneNode());el.tabIndex=-1;
    orbit.append(el);return el
   })
  }
  radius=Math.min(W*.352,H*.73);
  diameter=radius*.773;
  depth=Math.min(H*.245,radius*.36);
  for(const el of ring){el.style.width=diameter+'px';el.style.height=diameter*.67+'px'}
 }
 function helix(){
  for(let i=0;i<n;i++){
   let d=mod(i-spin+n/2,n)-n/2;
   const theta=d*2*Math.PI/n, z=Math.cos(theta);
   const zoom=.78+.26*z;
   const px=W*.50+radius*Math.sin(theta)*(1+.03*d);
   const py=H*.5+depth*(.61*z+1.18*d/(n/2)+pitch*Math.sin(theta));
   const el=ring[i];
   // The farthest card crosses from the top of the coil to the bottom while hidden.
   el.style.opacity=String(Math.min(1,(n/2-Math.abs(d))*2.8));
   el.style.pointerEvents=Math.abs(d)>n/2-.18?'none':'';
   el.style.zIndex=String(Math.round(50+50*z));
   el.style.transform='translate3d('+px+'px,'+py+'px,0) translate(-50%,-50%) perspective('+(diameter*2.25)+'px) rotateY('+(Math.sin(theta)*53)+'deg) rotateZ('+(-6*Math.sin(theta+.7))+'deg) scale('+zoom+')';
  }
  label(Math.round(spin))
 }
 function tilePool(){
  cellW=W/(W<620?1.65:W<980?2.6:3.55);cellH=cellW*.7;
  const cols=Math.ceil(W/cellW)+3,rows=Math.ceil(H/cellH)+4;
  const border=Math.max(12,cellW*.054);tiles=[];wall.replaceChildren();
  for(let i=0;i<rows*cols;i++){
   const el=document.createElement('a');
   el.className='tile';el.tabIndex=-1;el.innerHTML='<img alt="" draggable="false"><span></span>';
   el.style.width=(cellW-border)+'px';el.style.height=(cellH-border)+'px';
   tiles.push({el,img:el.firstChild,cap:el.lastChild,col:i%cols,row:Math.floor(i/cols),idx:-1});wall.append(el)
  }
 }
 function canvas(){
  let nearest=Infinity,near=0;
  for(const node of tiles){
   const row=node.row-Math.floor(y)-2,shift=mod(row,2)*.5;
   const col=node.col-Math.floor(x)-2;
   const ax=(col+x+shift)*cellW,ay=(row+y)*cellH;
   const idx=mod(col+row*3,n),p=items[idx];
   if(node.idx!==idx){
    node.idx=idx;node.el.dataset.i=idx;node.el.href=p.getAttribute('href');
    node.img.src=p.firstElementChild.src;node.img.alt=p.firstElementChild.alt;node.cap.textContent=p.dataset.name;
    node.img.style.objectPosition=p.classList.contains('city')?'50% 0%':'50% 50%';
   }
   node.el.style.transform='translate3d('+ax+'px,'+ay+'px,0)';
   const diff=Math.hypot(ax+cellW*.5-W*.5,ay+cellH*.5-H*.5);
   if(diff<nearest){nearest=diff;near=idx}
  }
  label(near)
 }
 function resize(){
  const area=mode==='canvas'?wall:mode==='orbit'?orbit:stage;
  W=area.clientWidth;H=area.clientHeight;
  if(!W||!H)return;
  if(mode==='gallery'){
   const phone=W<700 && H>W*.64;
   curve=W*(phone?1.99:Math.max(.956,Math.min(1.5,H/W*2.65)));
   gap=phone?.022:.021;
   pw=Math.round(curve*.393);
   ph=Math.round(Math.min(pw*(phone?1.13:.638),H*.735));
   cy=H*.515+ph*.068;
   for(const el of items){el.style.width=pw+'px';el.style.height=ph+'px'}
   ribbon()
  }else if(mode==='canvas'){tilePool();canvas()}else if(mode==='orbit'){buildRing();helix()}
 }
 function move(now){
  frame=0;
  const delta=Math.min(50,Math.max(1,now-from));from=now;
  const k=reduced.matches?1:1-Math.exp(-delta/(pointer?39:114));
  const settle=(a,b)=>Math.abs(a-b)<.0005?b:a+(b-a)*k;
  if(mode==='gallery'){
   curr=settle(curr,goal);
   tilt=settle(tilt,Math.max(-.085,Math.min(.085,(goal-curr)*.072)));
   lift=settle(lift,dy);ribbon();
   if(curr!==goal||tilt!==0||lift!==dy)wake();else save()
  }else if(mode==='orbit'){
   spin=settle(spin,spinGoal);pitch=settle(pitch,pitchGoal);
   helix();if(spin!==spinGoal||pitch!==pitchGoal)wake();else save()
  }else if(mode==='canvas'){
   x=settle(x,xGoal);y=settle(y,yGoal);
   canvas();prefs.x=x;prefs.y=y;
   if(x!==xGoal||y!==yGoal)wake();else save()
  }
 }
 function go(i){
  if(mode==='orbit')spinGoal=Math.round(i);else goal=Math.round(i);hideCursor();wake()
 }
 function reset(){
  if(mode==='gallery')go(goal+mod(-Math.round(goal)+n/2,n)-n/2);
  else if(mode==='orbit'){pitchGoal=0;go(spin+mod(-Math.round(spin)+n/2,n)-n/2)}
  else if(mode==='canvas'){xGoal=yGoal=0;wake()}
  else list.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
 }
 function switchView(next,first=false){
  if(next===mode)return;
  if(!['gallery','orbit','canvas','index'].includes(next))next='gallery';
  hideCursor();mode=next;prefs.m=mode;main.dataset.mode=mode;
  orbit.hidden=next!=='orbit';show.hidden=next!=='gallery';wall.hidden=next!=='canvas';list.hidden=next!=='index';$('.reset').hidden=next!=='canvas';
  $$('.switch button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));
  const active=next==='orbit'?orbit:next==='index'?list:next==='gallery'?show:wall;
  if(mode==='gallery')goal=curr=prefs.i;
  if(mode==='orbit')spin=spinGoal=prefs.i;
  if(mode==='index')list.scrollTop=prefs.list||0;
  resize();save();
  animate(active,[{opacity:.15,transform:first?'scale(.93) translateY(12px)':'scale(.98)'},{opacity:1,transform:'none'}],ease)
 }
 function wheel(e){
  if(mode==='index'||e.ctrlKey||e.metaKey||pointer)return;
  e.preventDefault();hideCursor();
  const mult=e.deltaMode===1?20:e.deltaMode===2?H:1;
  if(mode==='canvas'){
   xGoal-=e.deltaX*mult/cellW;yGoal-=e.deltaY*mult/cellH;wake();return
  }
  const amount=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*mult;
  if(performance.now()-lastWheel>160)wheelSum=0;
  lastWheel=performance.now();
  if(wheelSum*amount<0)wheelSum=0;
  wheelSum+=amount;
  if(Math.abs(wheelSum)>=18&&!timer){
   go((mode==='orbit'?spinGoal:goal)+Math.sign(wheelSum));wheelSum=0;
   timer=setTimeout(()=>{timer=null;wheelSum=0},325)
  }
 }
 function down(e){
  if(e.button!==0||pointer||!e.isPrimary)return;
  dragged=false;
  pointer={id:e.pointerId,el:e.target.closest('a')||e.currentTarget,sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY,vx:0,vy:0,base:mode==='orbit'?spin:curr,angle:pitch,bx:x,by:y,t:performance.now()};
  hideCursor()
 }
 function drag(e){
  if(!pointer){
   if(e.pointerType==='mouse'&&e.target.closest('.focus,.tile,.print')&&!reduced.matches){
    cursor.style.transform='translate3d('+Math.min(innerWidth-130,e.clientX+16)+'px,'+(e.clientY+14)+'px,0)';cursor.classList.add('active')
   }else hideCursor();
   return
  }
  if(e.pointerId!==pointer.id)return;
  const p=pointer,dx=e.clientX-p.sx,deltaY=e.clientY-p.sy;
  if(!dragged&&Math.hypot(dx,deltaY)<6)return;
  if(!dragged){dragged=true;p.el.setPointerCapture?.(e.pointerId);document.body.classList.add('pulling')}
  const now=performance.now(),dt=Math.max(now-p.t,8);
  p.vx=(e.clientX-p.lx)/dt;p.vy=(e.clientY-p.ly)/dt;p.t=now;p.lx=e.clientX;p.ly=e.clientY;
  if(mode==='gallery'){
   goal=p.base-dx/(pw*.78);
   dy=reduced.matches?0:Math.min(.115,Math.max(-.115,-deltaY/H*.55))
  }else if(mode==='orbit'){
   spinGoal=p.base-dx/(diameter*.82);
   pitchGoal=Math.max(-.72,Math.min(.72,p.angle+deltaY/Math.max(depth,1)))
  }else{xGoal=p.bx+dx/cellW;yGoal=p.by+deltaY/cellH}
  wake()
 }
 function up(e){
  if(!pointer||pointer.id!==e.pointerId)return;
  const p=pointer;pointer=null;dy=0;document.body.classList.remove('pulling');
  if(!dragged)return;
  if(performance.now()-p.t>90||reduced.matches||e.type==='pointercancel')p.vx=p.vy=0;
  if(mode==='gallery'){
   const offset=goal-p.base;
   let next=Math.round(goal-Math.max(-1.5,Math.min(1.5,p.vx*135/pw)));
   if(Math.abs(offset)>.19&&next===Math.round(p.base))next+=Math.sign(offset);
   go(next)
  }else if(mode==='orbit'){
   go(spinGoal-Math.max(-2.5,Math.min(2.5,p.vx*220/diameter)))
  }else{xGoal+=p.vx*160/cellW;yGoal+=p.vy*160/cellH;wake()}
 }
 function key(e){
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape'){
   if(e.target.closest('.studio-menu')){$('.mast nav a').focus();return}
   switchView('gallery');return
  }
  if(e.key==='Home'){e.preventDefault();reset();return}
  if(mode==='index')return;
  const vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(vector){e.preventDefault();
   if(mode==='gallery')go(goal+vector[0]+vector[1]);
   else if(mode==='orbit')go(spinGoal+vector[0]+vector[1]);
   else{xGoal-=vector[0];yGoal-=vector[1];wake()}
  }else if(e.key==='Enter'&&!e.target.closest('button,a'))caption.click()
 }
 main.classList.add('ready');
 on(main,'wheel',wheel,{passive:false});on(window,'keydown',key);
 on(list,'scroll',()=>prefs.list=list.scrollTop,{passive:true});
 on($('.previous'),'click',()=>go(goal-1));on($('.next'),'click',()=>go(goal+1));
 on($('.reset'),'click',reset);
 for(const b of $$('.switch button'))on(b,'click',()=>switchView(b.dataset.view));
 for(const area of [stage,wall,orbit]){
  on(area,'dragstart',e=>e.preventDefault());
  on(area,'pointerdown',down);on(area,'pointermove',drag);
  on(area,'pointerleave',hideCursor);
  on(area,'click',e=>{
   if(dragged&&e.detail){e.preventDefault();dragged=false;return}
   const a=e.target.closest('a');if(!a)return;
   if(area===stage&&Number(a.dataset.i)!==selected){
    e.preventDefault();go(Math.round(curr)+mod(Number(a.dataset.i)-selected+n/2,n)-n/2)
   }
  })
 }
 on(window,'pointerup',up);on(window,'pointercancel',up);
 on(window,'resize',resize);
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
 ro?.observe(stage);ro?.observe(wall);ro?.observe(orbit);
 switchView(prefs.m,true);
 return ()=>{ac.abort();ro?.disconnect();clearTimeout(timer);cancelAnimationFrame(frame);document.body.classList.remove('pulling')}
}
start()
})();
