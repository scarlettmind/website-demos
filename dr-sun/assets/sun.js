const toggle=document.querySelector('#toggle'), nav=document.querySelector('#nav'), services=document.querySelector('.svc button'), submenu=document.querySelector('#subnav');
function mobile(open) {
  toggle.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
  if(!open) drop(false);
}
function drop(open){
  services.setAttribute('aria-expanded',String(open));
  submenu.hidden=!open;
}
toggle.onclick=()=>mobile(!nav.classList.contains('open'));
services.onclick=()=>drop(submenu.hidden);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(!submenu.hidden){drop(false);services.focus()}
    else if(nav.classList.contains('open')){mobile(false);toggle.focus()}
  }
});
document.addEventListener('click',e=>{
  if(!e.target.closest('.svc'))drop(false);
  if(!e.target.closest('header')) mobile(false);
});
document.addEventListener('focusin',e=>{
  if(!e.target.closest('.svc'))drop(false);
  if(!e.target.closest('header'))mobile(false);
});
document.querySelectorAll('.gallery').forEach(g=>{
  let idx=0;
  const photos=g.querySelectorAll('.slide');
  function change(step){
    idx=(idx+step+photos.length)%photos.length;
    photos.forEach((img,k)=>img.setAttribute('aria-hidden',String(idx!==k)));
    g.querySelector('b').textContent=String(idx+1).padStart(2,'0');
  }
  g.querySelectorAll('button').forEach((btn,k)=>btn.onclick=()=>change(k===0?-1:1));
  let start;
  g.addEventListener('touchstart',e=>{start=e.touches[0]}, {passive:true});
  g.addEventListener('touchend',e=>{
    if(!start)return;
    let dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>Math.max(Math.abs(dy),50))change(dx>0?-1:1);
    start=null;
  }, {passive:true});
});
