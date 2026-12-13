const viewer = document.querySelector('#viewer');
const stage = viewer.querySelector('.window');
const name = viewer.querySelector('#frame-title');
const info = viewer.querySelector('.description .caption');
const frames = [...document.querySelectorAll('[data-image]')];
const prev = viewer.querySelector('.prev');
const next = viewer.querySelector('.next');
let index = 0;
let origin;
let touch;
function show(n) {
  index = (n+frames.length)%frames.length;
  const selected = frames[index];
  const img = new Image();
  img.alt = selected.querySelector('img').alt;
  img.src = selected.href;
  img.draggable = false;
  img.decoding = 'async';
  img.addEventListener('error',() => {
    if (!stage.contains(img)) return;
    const link = document.createElement('a');
    link.href = selected.href;
    link.textContent = 'Abrir imagem original';
    stage.replaceChildren(link);
  },{once:true});
  stage.replaceChildren(img);
  name.textContent = selected.querySelector('span').textContent;
  info.textContent = String(index+1).padStart(2,'0')+' / '+frames.length+' · '+(selected.dataset.kind || 'Arte conceitual');
}
export function openFrame(link) {
  origin = link;
  show(frames.findIndex(item=>item.dataset.image === (link.dataset.image || link.dataset.open)));
  viewer.showModal();
  document.documentElement.classList.add('viewing');
}
prev.addEventListener('click',()=>show(index-1));
next.addEventListener('click',()=>show(index+1));
viewer.querySelector('.dismiss').addEventListener('click',()=>viewer.close());
viewer.addEventListener('keydown',e=>{
  if (e.key === 'ArrowLeft') show(index-1);
  if (e.key === 'ArrowRight') show(index+1);
});
viewer.addEventListener('close',()=>{
  document.documentElement.classList.remove('viewing');
  stage.replaceChildren();
  origin?.focus({preventScroll:true});
});
stage.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
stage.addEventListener('touchcancel',()=>{touch=null},{passive:true});
stage.addEventListener('touchend',e=>{
  if(!touch || e.touches.length || window.visualViewport?.scale>1) return;
  const dx=e.changedTouches[0].clientX-touch.clientX;
  const dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>52 && Math.abs(dx)>Math.abs(dy)*1.8) show(index+(dx<0?1:-1));
  touch=null;
},{passive:true});
