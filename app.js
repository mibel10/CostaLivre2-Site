/**
 * COSTA LIVRE 2 — cinematic interactions
 * - header state
 * - mobile menu
 * - reveal on scroll
 * - location panel activation
 * - subtle parallax
 * - cursor glow
 */
(() => {
  const doc = document;
  const win = window;
  const prefersReduced = win.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- Header ----------
  const header = doc.getElementById('siteHeader');
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle('scrolled', win.scrollY > 24);
  };
  win.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  // ---------- Mobile menu ----------
  const toggle = doc.getElementById('menuToggle');
  const nav = doc.getElementById('siteNav');

  const setMenu = (open) => {
    if (!toggle || !nav) return;
    toggle.classList.toggle('is-open', open);
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    doc.body.classList.toggle('nav-open', open);
  };

  if (toggle && nav) {
    const compact = win.matchMedia('(max-width: 820px)');
    doc.documentElement.classList.add('has-menu');
    toggle.addEventListener('click', () => {
      const open = !toggle.classList.contains('is-open');
      setMenu(open);
    });

    nav.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (event) => {
        if (!compact.matches || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        setMenu(false);
        const destination = doc.getElementById(a.hash.slice(1));
        if (destination) {
          destination.setAttribute('tabindex', '-1');
          destination.focus({ preventScroll: true });
        }
      });
    });

    doc.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
      event.preventDefault();
      setMenu(false);
      toggle.focus();
    });

    const resetMenu = () => { if (!compact.matches) setMenu(false); };
    if (compact.addEventListener) compact.addEventListener('change', resetMenu);
    else if (compact.addListener) compact.addListener(resetMenu);
  }

  // ---------- Reveal on scroll ----------
  const revealItems = Array.from(doc.querySelectorAll('.reveal'));
  if (!prefersReduced.matches && 'IntersectionObserver' in win) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });

    revealItems.forEach((el) => io.observe(el));
    doc.documentElement.classList.add('has-reveal');
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // ---------- Location panels ----------
  const panels = Array.from(doc.querySelectorAll('.location-panel'));
  const activatePanel = (index) => {
    panels.forEach((p, i) => {
      const active = i === index;
      p.classList.toggle('is-active', active);
      const btn = p.querySelector('.location-hit');
      if (btn) btn.setAttribute('aria-pressed', String(active));
    });
  };

  panels.forEach((panel, index) => {
    const btn = panel.querySelector('.location-hit');
    if (!btn) return;
    btn.addEventListener('click', () => activatePanel(index));
    btn.addEventListener('mouseenter', () => {
      if (win.matchMedia('(hover: hover) and (pointer: fine)').matches && win.innerWidth > 980) {
        activatePanel(index);
      }
    });
    btn.addEventListener('focus', () => activatePanel(index));
  });

  // ---------- Parallax (subtle) ----------
  const heroImage = doc.getElementById('heroImage');
  const breakImg = doc.querySelector('.break-banner-img');
  const finaleImg = doc.querySelector('.finale-img');

  let ticking = false;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

  const updateParallax = () => {
    ticking = false;
    if (prefersReduced.matches) return;
    const vh = win.innerHeight || 1;
    const scrollY = win.scrollY || 0;

    // Hero: move background slightly as user scrolls
    if (heroImage) {
      const progress = clamp(scrollY / (vh * 1.1), 0, 1);
      const y = progress * 90;
      heroImage.style.transform = `translate3d(0, ${y}px, 0) scale(1.06)`;
    }

    // Generic section parallax
    const applySectionParallax = (el, strength) => {
      if (!el) return;
      const rect = el.parentElement.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > vh + 80) return;
      const center = rect.top + rect.height / 2;
      const delta = (center - vh / 2) / vh; // -0.5..0.5 roughly
      const y = clamp(delta * strength, -strength / 2, strength / 2);
      el.style.transform = `translate3d(0, ${y}px, 0) scale(1.08)`;
    };

    applySectionParallax(breakImg, 70);
    applySectionParallax(finaleImg, 70);
  };

  const requestParallax = () => {
    if (ticking) return;
    ticking = true;
    win.requestAnimationFrame(updateParallax);
  };

  const handleMotionChange = () => {
    if (prefersReduced.matches) {
      win.removeEventListener('scroll', requestParallax);
      win.removeEventListener('resize', requestParallax);
      [heroImage, breakImg, finaleImg].forEach((el) => { if (el) el.style.transform = ''; });
      revealItems.forEach((el) => el.classList.add('is-visible'));
    } else {
      win.addEventListener('scroll', requestParallax, { passive: true });
      win.addEventListener('resize', requestParallax);
      requestParallax();
    }
  };
  handleMotionChange();
  if (prefersReduced.addEventListener) {
    prefersReduced.addEventListener('change', handleMotionChange);
  } else if (prefersReduced.addListener) {
    prefersReduced.addListener(handleMotionChange);
  }

  // ---------- Cursor glow ----------
  const glow = doc.getElementById('cursorGlow');
  if (glow && win.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let gx = win.innerWidth / 2;
    let gy = win.innerHeight / 2;
    let tx = gx;
    let ty = gy;
    let raf = null;

    const renderGlow = () => {
      if (prefersReduced.matches) { raf = null; return; }
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      glow.style.transform = `translate(${gx - 240}px, ${gy - 240}px)`;
      const dx = Math.abs(tx - gx);
      const dy = Math.abs(ty - gy);
      if (dx > 0.2 || dy > 0.2) {
        raf = win.requestAnimationFrame(renderGlow);
      } else {
        raf = null;
      }
    };

    win.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!raf && !prefersReduced.matches) raf = win.requestAnimationFrame(renderGlow);
    }, { passive: true });

    // Hide glow when leaving window
    doc.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });
    doc.addEventListener('mouseenter', () => { glow.style.opacity = ''; });
  }

  // ---------- Footer year ----------
  const year = doc.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();