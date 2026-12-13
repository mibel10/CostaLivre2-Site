const root = document.documentElement;
const header = document.querySelector('.mast');
const bar = document.querySelector('.progress');
const nav = document.querySelector('#links');
const menu = document.querySelector('.menu');
const narrow = matchMedia('(max-width:900px)');
const reduce = matchMedia('(prefers-reduced-motion:reduce)');
const modest = Boolean(navigator.connection?.saveData || navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4);
const motion = document.querySelector('#motion');
const getPref = () => { try { return localStorage.getItem('costa.motion'); } catch { return null; } };
let manual = getPref();
let quiet;
let frame;
let watcher;
const planes = [...document.querySelectorAll('[data-plane]')].map(node => ({
  node, image: node.querySelector('.art'), content: node.querySelector('.opening'), visible: true
}));
const sections = [...nav.querySelectorAll('a')].map(link => ({link, target: document.querySelector(link.hash)}));
const track = [...sections, {target: document.querySelector('#gameplay')}, {target: document.querySelector('#download')}];
track.sort((a,b) => a.target.getBoundingClientRect().top - b.target.getBoundingClientRect().top);

function toggle(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  header.classList.toggle('expanded',open);
}
menu.hidden = false;
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  toggle(open);
  if (open) nav.querySelector('a').focus({preventScroll:true});
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggle(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('expanded')) {
    toggle(false);
    menu.focus({preventScroll:true});
  }
});
header.addEventListener('focusout', e => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) toggle(false);
});
function listen(query, handler) {
  if (query.addEventListener) query.addEventListener('change',handler);
  else query.addListener(handler);
}
listen(narrow, () => toggle(false));
root.classList.add('js');

function draw() {
  frame = 0;
  const height = innerHeight;
  const p = Math.max(0, Math.min(1,scrollY / Math.max(1,root.scrollHeight-height)));
  let active;
  for (const section of track) if (section.target.getBoundingClientRect().top <= height*.36) active = section.link;
  const layers = quiet ? [] : planes.filter(item => item.visible).map(item => ({...item, rect:item.node.getBoundingClientRect()}));
  bar.style.transform = 'scaleX('+p+')';
  header.classList.toggle('solid',scrollY>48);
  for (const {link} of sections) {
    if (link === active && !link.hasAttribute('aria-current')) link.setAttribute('aria-current','location');
    else if (link !== active && link.hasAttribute('aria-current')) link.removeAttribute('aria-current');
  }
  for (const {image,content,rect} of layers) {
    if (content) {
      const amount = Math.max(0,Math.min(1,-rect.top/rect.height));
      image.style.transform = 'translate3d(0,'+(amount*12)+'%,0) scale('+(1+amount*.075)+')';
      content.style.transform = 'translate3d(0,'+(-amount*9)+'%,0)';
    } else {
      const amount = Math.max(-1,Math.min(1,(height-rect.top*2-rect.height)/(height+rect.height)));
      image.style.transform = 'translate3d(0,'+(amount*3.5)+'%,0) scale('+(1.045+.02*amount)+')';
    }
  }
}
function schedule(){ if (!frame) frame = requestAnimationFrame(draw); }
if ('IntersectionObserver' in window) {
  const screen = new IntersectionObserver(entries => {
    for (const row of entries) planes.find(p => p.node === row.target).visible = row.isIntersecting;
    schedule();
  },{rootMargin:'80px'});
  for (const {node} of planes) screen.observe(node);
}
function updateMotion() {
  quiet = reduce.matches || manual === 'less' || (manual !== 'full' && modest);
  root.classList.toggle('quiet',Boolean(quiet));
  motion.hidden = reduce.matches;
  motion.setAttribute('aria-pressed',String(Boolean(quiet)));
  motion.textContent = quiet ? 'Movimento reduzido: sim' : 'Movimento reduzido: não';
  if (quiet) {
    watcher?.disconnect();
    document.querySelectorAll('.pending').forEach(el => el.classList.remove('pending'));
    document.querySelector('.fireflies').replaceChildren();
    for (const {image,content} of planes) {
      image.style.removeProperty('transform');
      if (content) content.style.removeProperty('transform');
    }
  }
  schedule();
}
updateMotion();
listen(reduce,updateMotion);
motion.addEventListener('click', () => {
  manual = quiet ? 'full' : 'less';
  try { localStorage.setItem('costa.motion',manual); } catch { /* Sem armazenamento local, a preferência é válida nesta aba. */ }
  updateMotion();
});
if (!quiet) {
  const dust = document.querySelector('.fireflies');
  for (let i=0; i<(narrow.matches ? 5:12); i++){
    const particle = document.createElement('i');
    const size = 1.6+Math.random()*1.8;
    Object.assign(particle.style,{left:(5+Math.random()*86)+'%',top:(35+Math.random()*58)+'%',height:size+'px',width:size+'px',animationDelay:(-Math.random()*2.7)+'s'});
    dust.append(particle);
  }
  if ('IntersectionObserver' in window) {
    watcher = new IntersectionObserver(entries => {
      for (const {isIntersecting,target} of entries) if (isIntersecting) {
        target.classList.remove('pending');
        watcher.unobserve(target);
      }
    },{rootMargin:'0px 0px 8% 0px'});
    document.querySelectorAll('[data-reveal]').forEach(node => {
      if (node.getBoundingClientRect().top > innerHeight) {
        node.classList.add('pending');
        watcher.observe(node);
      }
    });
    document.addEventListener('focusin',e => e.target.closest('[data-reveal]')?.classList.remove('pending'));
  }
}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule,{passive:true});
window.addEventListener('load',schedule);
window.addEventListener('pageshow',schedule);
document.querySelector('details').addEventListener('toggle',schedule);

for (const group of document.querySelectorAll('[data-switch]')) {
  const controls = group.querySelector('[role=group]');
  const buttons = [...controls.querySelectorAll('button')];
  const slides = [...group.querySelectorAll('[data-slide]')];
  group.classList.add('ready');
  controls.hidden = false;
  slides[0].parentElement.setAttribute('aria-live','polite');
  function choose(index) {
    buttons.forEach((button,n) => {
      button.setAttribute('aria-pressed',String(n===index));
      slides[n].hidden = n!==index;
    });
    schedule();
  }
  function selectLink() {
    const index = slides.findIndex(slide => '#'+slide.id === location.hash);
    if(index >= 0) { choose(index); group.scrollIntoView({block:'start'}); }
    else if(!buttons.some((_,i) => slides[i].hidden)) choose(0);
  }
  selectLink();
  window.addEventListener('hashchange',selectLink);
  buttons.forEach((button,index) => {
    button.addEventListener('click',() => choose(index));
    button.addEventListener('keydown',e => {
      const move = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-1, ArrowDown:1}[e.key];
      if(!move) return;
      e.preventDefault();
      const next = (index + move + buttons.length) % buttons.length;
      buttons[next].focus({preventScroll:true});
      choose(next);
    });
  });
}
const viewer = document.querySelector('#viewer');
if (typeof viewer.showModal === 'function') {
  document.addEventListener('click', async e => {
    const link = e.target.closest('a[data-image],a[data-open]');
    if (!link || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    try {
      const {openFrame} = await import('./galeria.js');
      openFrame(link);
    } catch {
      location.assign(link.href);
    }
  });
}
