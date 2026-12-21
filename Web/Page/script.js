(() => {
  const root = document.documentElement;
  const header = document.getElementById('header');
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('nav');
  const shots = document.querySelectorAll('[data-grow]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = window.matchMedia('(min-width: 900px)');

  /* ----- Menú mobile ----- */
  const setMenu = (open) => {
    root.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.firstElementChild.textContent = open ? 'Cerrar' : 'Menú';
    if (open) header.classList.remove('is-hidden');
  };
  const menuOpen = () => root.classList.contains('nav-open');

  toggle.addEventListener('click', () => setMenu(!menuOpen()));
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen()) {
      setMenu(false);
      toggle.focus();
    }
  });
  desktop.addEventListener('change', () => setMenu(false));

  /* ----- Scroll: header que se esconde + captura que crece ----- */
  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;

    if (!menuOpen()) header.classList.toggle('is-hidden', y > lastY && y > 160);
    lastY = y;

    if (shots.length && !reduceMotion.matches) {
      const vh = window.innerHeight;
      shots.forEach((shot) => {
        const top = shot.getBoundingClientRect().top;
        if (top < vh && top > -vh) {
          const p = Math.min(1, Math.max(0, (vh - top) / (vh * 0.8)));
          shot.style.setProperty('--p', p.toFixed(3));
        }
      });
    }
  };

  const requestUpdate = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  update();

  /* ----- Aparición al entrar en pantalla ----- */
  const items = document.querySelectorAll('[data-reveal]');

  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => io.observe(el));
  }
})();
