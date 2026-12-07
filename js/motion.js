/* Movimiento: revelados al entrar en pantalla, paralaje y relieve 3D al pasar el cursor.
   Sin librerías. En modo ligero (movimiento reducido, ahorro de datos o equipo modesto) solo quedan los revelados simples. */
(function () {
  const LR = window.LR, html = document.documentElement;
  html.classList.add('m');
  const small = () => window.innerWidth < 760;
  const fine = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);

  // ---------- fotografías con data-photo ----------
  function photos(root) {
    LR.$$('img[data-photo]:not([src])', root).forEach(img => {
      img.loading = 'lazy'; img.decoding = 'async';
      img.src = LR.photo(img.dataset.photo, small() ? 700 : 1600, 900);
    });
  }

  // ---------- revelados ----------
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;

  function reveal(root) {
    const els = LR.$$('[data-reveal]:not(.in),[data-clip]:not(.in),.rv:not(.in)', root);
    // escalonado entre hermanos que entran juntos
    els.forEach(el => {
      const sib = el.parentElement ? Array.from(el.parentElement.children).filter(x => x.hasAttribute('data-reveal')) : [];
      const i = sib.indexOf(el);
      if (i > 0) el.style.setProperty('--rd', Math.min(i, 5) * 0.09 + 's');
      if (io) io.observe(el); else el.classList.add('in');
    });
  }

  // ---------- paralaje ----------
  const par = new Set(), vis = new Set();
  const pio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); }), { rootMargin: '120px 0px' }) : null;
  let praf = 0;
  function paraFrame() {
    praf = 0;
    const H = window.innerHeight;
    vis.forEach(img => {
      if (!img.isConnected || img.offsetParent === null) return;
      const box = img.parentElement.getBoundingClientRect();
      const k = parseFloat(img.dataset.parallax) || 0.06;
      const lim = box.height * 0.085;
      const y = Math.max(-lim, Math.min(lim, (box.top + box.height / 2 - H / 2) * k));
      img.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
    });
  }
  const paraReq = () => { if (!praf && vis.size) praf = requestAnimationFrame(paraFrame); };
  function parallax(root) {
    if (LR.lite || !pio) return;
    LR.$$('[data-parallax]', root).forEach(img => { if (!par.has(img)) { par.add(img); pio.observe(img); } });
    paraReq();
  }
  if (!LR.lite) { window.addEventListener('scroll', paraReq, { passive: true }); window.addEventListener('resize', paraReq); }

  // ---------- relieve 3D al pasar el cursor ----------
  function tilt(root) {
    if (LR.lite || !fine) return;
    LR.$$('[data-tilt]:not([data-tilted])', root).forEach(el => {
      el.setAttribute('data-tilted', '');
      let r = 0;
      el.addEventListener('pointerenter', () => el.classList.add('tilting'));
      el.addEventListener('pointermove', e => {
        if (r) return;
        r = requestAnimationFrame(() => {
          r = 0;
          const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
          el.style.setProperty('--ry', (x * 5).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-y * 4).toFixed(2) + 'deg');
          el.style.setProperty('--px', (-x * 14).toFixed(1) + 'px'); el.style.setProperty('--py', (-y * 10).toFixed(1) + 'px');
        });
      });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('tilting');
        ['--rx', '--ry', '--px', '--py'].forEach(p => el.style.removeProperty(p));
      });
    });
  }

  function scan(root) { photos(root); reveal(root); parallax(root); tilt(root); }

  LR.motion = { scan, photos, paraReq };
})();
