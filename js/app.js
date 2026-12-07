/* Enrutador, introducción, portada, navegación y secciones editoriales (Descubre, Experiencias, Paquetes, Galería). */
(function () {
  const LR = window.LR, esc = LR.esc, html = document.documentElement;
  const pad = n => String(n).padStart(2, '0');

  const META = LR.PUBLIC ? {
    inicio: ['01', 'Inicio'], descubre: ['02', 'Descubre La Regina'], tour: ['03', 'Recorrido'], experiencias: ['04', 'Experiencias y eventos'],
    paquetes: ['05', 'Paquetes'], galeria: ['06', 'Galería'], cotizar: ['07', 'Cotizaciones']
  } : {
    inicio: ['01', 'Inicio'], descubre: ['02', 'Descubre La Regina'], tour: ['03', 'Tour virtual'], experiencias: ['04', 'Experiencias y eventos'],
    paquetes: ['05', 'Paquetes'], cotizar: ['06', 'Cotizaciones'], invitacion: ['07', 'Invitaciones'], acceso: ['08', 'Acceso QR'],
    menu: ['09', 'Menú digital'], mesas: ['10', 'Organización de mesas'], galeria: ['11', 'Galería'], bandeja: ['Personal', 'Bandeja de solicitudes'],
    diagnostico: ['VANTIA', 'Diagnóstico'], arquitectura: ['VANTIA', 'Arquitectura'], sistema: ['VANTIA', 'Sistema de diseño'], pendientes: ['VANTIA', 'Datos pendientes']
  };
  const VIEWS = Object.keys(META);

  const MODS = [
    ['cotizar', '06', 'Cotizaciones', 'Solicitud guiada en seis pasos, folio, resumen por WhatsApp y bandeja con estados para el equipo.', 'Funciona en el prototipo. Mostrar disponibilidad real requiere conectar su calendario.'],
    ['tour', '03', 'Tour virtual 360°', 'Visor de panorámicas con puntos interactivos, pantalla completa y galería por espacio.', 'Visor listo. Faltan las panorámicas reales de cada espacio.'],
    ['invitacion', '07', 'Invitaciones digitales', 'Micrositio por evento en tres estilos, cuenta regresiva, confirmación, pase QR y consulta de mesa.', 'Funciona con un evento de demostración.'],
    ['acceso', '08', 'Acceso con QR', 'Pase individual, escáner para el personal, bitácora y asistencia en vivo.', 'Genera y valida QR reales en el navegador. En producción valida el servidor.'],
    ['menu', '09', 'Menú digital', 'Carta editorial por categorías, general o por evento, con QR para cada mesa.', 'Estructura lista. Falta el menú real de La Regina.'],
    ['mesas', '10', 'Organización de mesas', 'Plano con acercamiento, desplazamiento, vista en perspectiva, asignación por toque o arrastre y exportación.', 'Funciona con un plano genérico. Falta el plano real.'],
    ['paquetes', '05', 'Paquetes', 'Comparativo editorial listo para recibir la oferta real.', 'Sin contenido: La Regina no publica paquetes ni precios.'],
    ['galeria', '11', 'Galería', 'Las 25 fotografías del recinto, con categorías y visor ampliado.', 'Funciona con las fotos de su sitio.']
  ];

  const PEND = [
    ['Comercial', 'Para el cotizador, Experiencias y Paquetes', ['Tipos de evento que aceptan y los que no', 'Nombres oficiales de cada espacio, incluida Azul Terraza', 'Capacidad por espacio: banquete, cóctel y auditorio', 'Paquetes y lo que incluye cada uno', 'Precios o rangos, o la decisión de no publicarlos', 'Servicios propios y servicios con proveedores aliados', 'Horarios permitidos y hora límite de música', 'Políticas de apartado, anticipo, cancelación y cambio de fecha', 'Reglas para proveedores externos, decoración y estacionamiento']],
    ['Contacto y seguimiento', 'Para que ninguna solicitud se pierda', ['Teléfono correcto: 311 743 5105 o 311 161 3595', 'Número de WhatsApp Business y quién lo atiende', 'Correo que recibirá las solicitudes', 'Tiempo de respuesta que quieren prometer']],
    ['Calendario', 'Para mostrar disponibilidad real', ['Dónde llevan hoy las fechas: Google Calendar, Excel o agenda', 'Quién puede apartar y confirmar una fecha', 'Estados que usan: tentativa, apartada con anticipo, confirmada']],
    ['Contenido visual', 'Para el tour, la galería y las invitaciones', ['Logotipo en vector y manual de marca', 'Fotografías en alta resolución con permiso de uso y crédito del fotógrafo', 'Fotografías y video de Azul Terraza', 'Videos del recinto', 'Testimonios con autorización de los clientes', 'Plano arquitectónico con medidas, para el organizador de mesas', 'Fecha para la sesión de panorámicas 360°']],
    ['Menú', 'Para el menú digital', ['¿Ofrecen banquete propio o trabajan con proveedores?', 'Menús, platillos, descripciones y fotografías', 'Precios, si se van a mostrar, y alérgenos', '¿Habrá menús distintos por evento?']],
    ['Día del evento', 'Para el acceso QR', ['Número de accesos y personas que validan pases', 'Señal celular y Wi-Fi en el recinto', 'Categorías de invitados que manejan', 'Política de acompañantes y menores']],
    ['Legal y técnico', 'Para operar en producción', ['Aviso de privacidad conforme a la LFPDPPP', 'Acceso al dominio y a la cuenta de Wix', 'Cuenta de Meta Business para WhatsApp', 'Datos de facturación para servicios como hosting y WhatsApp']]
  ];

  // ================= portada =================
  const SLIDES = [['fachada', 'Fachada al atardecer'], ['ocaso', 'Edificio al anochecer'], ['noche', 'Mesa de noche'], ['pista', 'Pista y escenario']];
  const DUR = 7000;
  let hs = 0, hTimer = 0, heroBuilt = false, heroSeen = true, heroOn = false;

  function buildHero() {
    if (heroBuilt) return; heroBuilt = true;
    const mob = matchMedia('(max-width: 760px)').matches;
    LR.$('#heroSlides').innerHTML = SLIDES.map(([k, c], i) => `<figure class="hero-slide${i === 0 ? ' on' : ''}"><img ${i === 0 ? `fetchpriority="high" src="${mob ? 'img/fachada-m.jpg' : LR.photo(k, 1600, 1000)}"` : `data-src="${LR.photo(k, 1600, 1000)}"`} alt="${c}"></figure>`).join('');
    const later = () => LR.$$('#heroSlides img[data-src]').forEach(img => { img.src = img.dataset.src; img.removeAttribute('data-src'); });
    if (document.readyState === 'complete') setTimeout(later, 800); else window.addEventListener('load', () => setTimeout(later, 400));
    LR.$('#heroInd').innerHTML = `<p class="hi-n"><b id="hiN">01</b> / ${pad(SLIDES.length)}</p><p class="hi-cap" id="hiCap">${SLIDES[0][1]}</p>
      <div class="hi-bars" role="group" aria-label="Fotografías de la portada">${SLIDES.map((s, i) => `<button type="button" data-hs="${i}" aria-label="Fotografía ${i + 1}: ${s[1]}"><i></i></button>`).join('')}</div>`;
    LR.$('#heroInd').style.setProperty('--dur', DUR / 1000 + 's');
    LR.$('#heroInd').addEventListener('click', e => { const b = e.target.closest('[data-hs]'); if (b) go(Number(b.dataset.hs)); });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { heroSeen = es[0].isIntersecting; playState(); }, { threshold: 0.25 }).observe(LR.$('#hero'));
    document.addEventListener('visibilitychange', playState);
    go(0);
  }
  const autoplay = () => heroOn && heroSeen && !document.hidden && !LR.reduced;
  function go(i) {
    hs = (i + SLIDES.length) % SLIDES.length;
    const slides = LR.$$('.hero-slide'), bars = LR.$$('.hi-bars button');
    const img = slides[hs].querySelector('img'); if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
    slides.forEach((s, k) => s.classList.toggle('on', k === hs));
    bars.forEach((b, k) => { b.classList.remove('on'); b.classList.toggle('done', k < hs); b.setAttribute('aria-current', k === hs ? 'true' : 'false'); });
    void bars[hs].offsetWidth; bars[hs].classList.add('on');
    LR.$('#hiN').textContent = pad(hs + 1); LR.$('#hiCap').textContent = SLIDES[hs][1];
    clearTimeout(hTimer);
    if (autoplay()) hTimer = setTimeout(() => go(hs + 1), DUR);
  }
  function playState() {
    const h = LR.$('#hero'); if (!h || !heroBuilt) return;
    const on = autoplay();
    h.classList.toggle('paused', !on);
    clearTimeout(hTimer);
    if (on) hTimer = setTimeout(() => go(hs + 1), DUR);
  }

  function heroIn() { requestAnimationFrame(() => html.classList.add('hero-in')); if (heroBuilt) go(hs); }

  // Copia intacta de la introducción: el logotipo del encabezado la vuelve a reproducir.
  const introTpl = LR.$('#intro') ? LR.$('#intro').cloneNode(true) : null;
  let introOn = false;

  function intro(again) {
    let el = LR.$('#intro');
    if (again) {
      // con movimiento reducido no se repite: el logotipo solo lleva al inicio
      if (introOn || !introTpl || LR.reduced) return false;
      if (el) el.remove();
      el = introTpl.cloneNode(true);
      LR.$('#chrome').before(el);
      window.scrollTo(0, 0);
      html.classList.remove('hero-in'); // la portada vuelve a entrar al abrirse la introducción
      html.classList.add('intro-pending');
    } else if (!html.classList.contains('intro-pending') || !el) { if (el) el.remove(); heroIn(); return; }
    else { try { sessionStorage.setItem('lre.intro', '1'); } catch (e) { /* sin almacenamiento de sesión */ } }
    introOn = true;
    // máscara del destello: el monograma original, convertido en silueta
    const sym = LR.$('#lr-mono');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${sym.getAttribute('viewBox')}">${sym.innerHTML.replace(/currentColor/g, '#fff')}</svg>`;
    LR.$('#introShine').style.setProperty('--mono-mask', `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`);
    let done = false, t = 0;
    const finish = fast => {
      if (done) return; done = true; clearTimeout(t);
      document.removeEventListener('keydown', skip);
      el.classList.add('out'); if (fast) el.classList.add('fast');
      if (again) hs = 0; // la portada empieza otra vez por la primera fotografía
      heroIn();
      setTimeout(() => { html.classList.remove('intro-pending'); el.remove(); introOn = false; playState(); headerState(); }, fast ? 620 : 1020);
    };
    const skip = e => { if (e.key === 'Escape') finish(true); };
    LR.$('#introSkip', el).addEventListener('click', () => finish(true));
    document.addEventListener('keydown', skip);
    requestAnimationFrame(() => el.classList.add('play'));
    t = setTimeout(() => finish(false), LR.lite ? 2300 : 3700);
    return true;
  }

  function home() {
    buildHero();
    const ml = LR.$('#modList');
    if (ml && !ml.children.length) ml.innerHTML = MODS.map(([h, n, name, p, st]) => `<li><a href="#${h}"><span class="n">${n}</span><b>${name}</b><p>${p}</p><span class="st">${st}</span><span class="ar" aria-hidden="true">→</span></a></li>`).join('');
  }

  // ================= descubre =================
  function descubre() {
    const el = LR.$('#dsSpaces'); if (el.children.length) return;
    el.innerHTML = LR.SPACES.map((s, i) => `<li data-reveal><a ${s.photos.length || !LR.PUBLIC ? `href="#tour" data-tour="${s.id}"` : `href="#cotizar" data-qt='${JSON.stringify({ space: s.name })}'`}><span class="n">${pad(i + 1)}</span><b>${esc(s.name)}</b><p>${esc(s.note)}</p><span class="go">${s.photos.length ? 'Recorrer' : LR.PUBLIC ? 'Cotizar' : 'Fotografías pendientes'} ${LR.ic('arrow')}</span></a>${s.photos[0] ? `<figure aria-hidden="true"><img loading="lazy" src="${LR.photo(s.photos[0], 440, 330)}" alt=""></figure>` : ''}</li>`).join('');
  }

  // ================= experiencias =================
  const XP = [
    { n: '01', t: 'Bodas', main: 'blanco', side: 'columnas', q: { type: 'Boda' }, cta: 'Cotizar una boda',
      text: '"La boda de tus sueños" es la frase con la que La Regina presenta sus bodas. En sus fotografías: montajes bajo la techumbre y en el jardín, de día y de noche.', src: 'Fuente: lareginafincasocial.com',
      pub: 'La boda de tus sueños: montajes bajo la techumbre o en el jardín, de día y de noche.' },
    { n: '02', t: 'XV años', main: 'pista', side: 'flores', q: { type: 'XV años' }, cta: 'Cotizar XV años',
      text: 'Los quinceaños están entre los eventos que La Regina menciona en su sitio. En sus fotografías: la pista y el escenario montados para la fiesta.', src: 'Fuente: lareginafincasocial.com',
      pub: 'La pista y el escenario, montados para la fiesta.' },
    { n: '03', t: 'Eventos empresariales', main: 'conferencia', side: 'escenario', q: { type: 'Empresarial' }, cta: 'Cotizar un evento empresarial',
      text: 'Su sitio habla de "eventos de alto nivel". En su galería aparece una conferencia con escenario y pantalla.', src: 'Fuente: lareginafincasocial.com',
      pub: 'Eventos de alto nivel: conferencias con escenario y pantalla, en un recinto rodeado de jardín.' },
    { n: '04', t: 'Bienestar al aire libre', main: 'bienestar', side: 'verde', q: { type: 'Otro' }, cta: 'Consultar por este tipo de evento',
      text: 'Su galería incluye una actividad de bienestar en el jardín. Si es un servicio que ofrecen o una renta del espacio: por confirmar con La Regina.', src: 'Fuente: galería de lareginafincasocial.com',
      pub: 'El jardín también recibe actividades al aire libre, como sesiones de bienestar. Consulta disponibilidad con el equipo de La Regina.' },
    { n: '05', t: 'Azul Terraza', main: '', side: '', q: { type: 'Celebración privada', space: 'Azul Terraza' }, cta: 'Cotizar en Azul Terraza',
      text: 'En Instagram la presentan como "la extensión de La Regina", para bautizos, baby showers, cumpleaños y reuniones. Capacidad, ubicación exacta y fotografías: pendientes.', src: 'Fuente: Instagram @laregina.fincasocial',
      pub: 'La extensión de La Regina para bautizos, baby showers, cumpleaños y reuniones.' }
  ];
  function experiencias() {
    const el = LR.$('#xpList'); if (el.children.length) return;
    el.innerHTML = XP.map((x, i) => `<article class="xp-b ${i % 2 ? 'alt' : ''}">
      ${x.main ? `<figure class="xp-m" data-clip><img data-parallax="0.05" data-photo="${x.main}" alt="${esc(LR.CAP[x.main])}"></figure>` : `<div class="xp-ph" data-reveal><svg aria-hidden="true"><use href="#lr-mono"/></svg><p>${LR.PUBLIC ? 'La extensión de La Regina' : 'Azul Terraza no tiene fotografías publicadas. Esperamos las suyas.'}</p></div>`}
      ${x.side ? `<figure class="xp-s" data-clip><img data-photo="${x.side}" alt="${esc(LR.CAP[x.side])}"></figure>` : ''}
      <div class="xp-t" data-reveal><p class="k">${x.n}</p><h2 class="h2">${x.t}</h2><p>${LR.PUBLIC ? x.pub : x.text}</p>${LR.PUBLIC ? '' : `<p class="xp-src">${x.src}</p>`}
        <div class="btns"><button class="btn solid" type="button" data-qt='${JSON.stringify(x.q)}'>${x.cta}</button></div>
        ${x.main ? `<p class="xp-cap">Fotografías: ${esc(LR.CAP[x.main])}${x.side ? ' · ' + esc(LR.CAP[x.side]) : ''}</p>` : ''}</div></article>`).join('') +
      `<div class="cta-in" data-reveal><h2 class="h2">¿Otro tipo de celebración?</h2><div class="btns"><a class="btn solid" href="#cotizar">Solicitar cotización</a><a class="btn line" data-wa="recorrido" href="#">Agendar recorrido</a></div></div>`;
    waLinks(el);
  }

  // ================= paquetes =================
  const PK_ROWS = ['Espacio', 'Capacidad', 'Horario', 'Mobiliario', 'Alimentos y bebidas', 'Música e iluminación', 'Coordinación', 'Inversión'];
  function paquetes() {
    const el = LR.$('#pkTable'); if (el.children.length) return;
    if (LR.PUBLIC) {
      el.innerHTML = `<div class="pk-how" data-reveal><h2 class="h2">Cómo se arma tu cotización</h2><ol class="pb-steps"><li><span>01</span><b>Cuéntanos tu evento</b><p>Tipo de celebración, fecha, número de invitados y los servicios que te interesan.</p></li><li><span>02</span><b>Visita el recinto</b><p>Un recorrido para conocer los espacios en persona.</p></li><li><span>03</span><b>Recibe tu propuesta</b><p>El equipo de La Regina te responde con disponibilidad y una cotización para tu evento.</p></li></ol></div>`;
      return;
    }
    const cols = ['I', 'II', 'III'];
    el.innerHTML = `<div class="scroll" data-reveal><table class="pk-t"><caption class="small" style="caption-side:bottom;text-align:left;padding-top:16px">Estructura sin datos. Cada casilla se llena con la información que La Regina comparta.</caption>
      <thead><tr><th scope="col"><span class="k" style="margin:0">Comparativo</span></th>${cols.map(c => `<th scope="col"><span class="pk-num">${c}</span><span class="pk-name">Nombre pendiente</span><span class="tag mute">Por definir</span></th>`).join('')}</tr></thead>
      <tbody>${PK_ROWS.map(r => `<tr><th scope="row">${r}</th>${cols.map(() => '<td>Pendiente</td>').join('')}</tr>`).join('')}</tbody>
      <tfoot><tr><td></td>${cols.map(() => '<td><a class="tlink" href="#cotizar">Cotizar a la medida</a></td>').join('')}</tr></tfoot></table></div>`;
  }

  // ================= galería y visor ampliado =================
  const SHAPE = { fachada: 'w', jardin: 'w', banquete: 'w2', banquete2: 'w2', velaria: 'w2', blanco: 'p', centro: 'p', verde: 'p' };
  let gcat = '';
  function galeria() {
    const all = LR.GCAT.reduce((a, c) => a.concat(c[2]), []);
    const f = LR.$('#gFilters');
    f.innerHTML = [['', 'Todas', all]].concat(LR.GCAT).map(([id, name, ks]) => `<button type="button" data-gc="${id}" aria-pressed="${gcat === id}">${name}<sup>${ks.length}</sup></button>`).join('');
    const g = LR.$('#gGrid');
    if (!g.children.length) {
      let sq = 0;
      g.innerHTML = all.map(k => {
        let s = SHAPE[k];
        if (!s) { s = sq % 5 === 0 ? 'sq b' : sq % 4 === 3 ? 'sq s' : 'sq'; sq++; }
        const cat = LR.GCAT.find(c => c[2].includes(k))[0];
        return `<button type="button" class="gi ${s}" data-k="${k}" data-cat="${cat}" data-reveal aria-label="Ampliar: ${esc(LR.CAP[k])}"><img loading="lazy" decoding="async" src="${LR.photo(k, s === 'w' || s === 'w2' || s.includes('b') ? 1600 : 760, 700)}" alt="${esc(LR.CAP[k])}"><span>${esc(LR.CAP[k])}</span></button>`;
      }).join('');
    }
    LR.$$('.gi', g).forEach(b => b.classList.toggle('out', !!gcat && b.dataset.cat !== gcat));
  }

  const lb = LR.$('#lb'), track = LR.$('#lbTrack');
  let lbList = [], lbI = 0, lbFrom = null;
  LR.lightbox = (list, i, from) => {
    lbList = list; lbI = i; lbFrom = from || document.activeElement;
    track.innerHTML = list.map((k, n) => `<figure><img ${Math.abs(n - i) > 1 ? 'loading="lazy"' : ''} src="${LR.photo(k, 1600, 1200)}" alt="${esc(LR.CAP[k] || '')}"></figure>`).join('');
    lb.hidden = false; html.classList.add('lb-open');
    requestAnimationFrame(() => { track.scrollLeft = i * track.clientWidth; lb.classList.add('open'); lbUpd(); LR.$('.lb-x', lb).focus(); });
  };
  function lbUpd() {
    LR.$('#lbCount').textContent = `${pad(lbI + 1)} / ${pad(lbList.length)}`;
    LR.$('#lbCap').textContent = LR.CAP[lbList[lbI]] || '';
    LR.$('.lb-p', lb).disabled = lbI === 0; LR.$('.lb-n', lb).disabled = lbI === lbList.length - 1;
  }
  function lbGo(d) { const n = Math.max(0, Math.min(lbList.length - 1, lbI + d)); track.scrollTo({ left: n * track.clientWidth, behavior: LR.reduced ? 'auto' : 'smooth' }); }
  function lbClose() {
    lb.classList.remove('open'); html.classList.remove('lb-open');
    setTimeout(() => { if (!lb.classList.contains('open')) { lb.hidden = true; track.innerHTML = ''; } }, 420);
    if (lbFrom && lbFrom.focus) lbFrom.focus({ preventScroll: true });
  }
  let lbR = 0;
  track.addEventListener('scroll', () => { if (lbR) return; lbR = requestAnimationFrame(() => { lbR = 0; const n = Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); if (n !== lbI) { lbI = n; lbUpd(); } }); }, { passive: true });
  lb.addEventListener('click', e => {
    const b = e.target.closest('[data-lb]');
    if (b) { if (b.dataset.lb === 'close') lbClose(); else lbGo(Number(b.dataset.lb)); return; }
    if (e.target.tagName === 'FIGURE') lbClose();
  });
  window.addEventListener('resize', () => { if (!lb.hidden) track.scrollLeft = lbI * track.clientWidth; });

  LR.$('#gFilters').addEventListener('click', e => { const b = e.target.closest('[data-gc]'); if (!b) return; gcat = b.dataset.gc; galeria(); });
  LR.$('#gGrid').addEventListener('click', e => {
    const b = e.target.closest('.gi'); if (!b) return;
    const list = LR.$$('.gi:not(.out)', LR.$('#gGrid')).map(x => x.dataset.k);
    LR.lightbox(list, list.indexOf(b.dataset.k), b);
  });

  // ================= sistema de diseño =================
  const SW = [['Negro profundo', '#0D0E0C', 'Fondos nocturnos y texto'], ['Marfil', '#F6F2EA', 'Fondo principal'], ['Marfil cálido', '#EEE7DA', 'Bandas y superficies'], ['Piedra', '#DDD4C4', 'Líneas'], ['Piedra oscura', '#C6BBA8', 'Bordes de campos'], ['Arena', '#AE956E', 'Tono del logotipo'],
    ['Gris arquitectónico', '#605D56', 'Texto secundario'], ['Grafito', '#36342F', 'Superficies oscuras'], ['Dorado La Regina', '#E8C693', 'Acento sobre oscuro'], ['Dorado tinta', '#8A6A38', 'Acento legible sobre claro'], ['Verde La Regina', '#006256', 'Marca, con moderación'], ['Verde profundo', '#04211E', 'Introducción'],
    ['Autorizado', '#2E6B4E', 'Estado'], ['Ya utilizado', '#A9741C', 'Estado'], ['No válido', '#A3382E', 'Estado']];
  function sistema() {
    const s = LR.$('#sdSwatches'); if (s.children.length) return;
    s.innerHTML = SW.map(([n, h, u]) => `<div><i style="background:${h}"></i><p><b>${n}</b><code>${h}</code><br>${u}</p></div>`).join('');
    LR.$('#sdSpace').innerHTML = [4, 8, 12, 16, 24, 32, 48, 64, 96, 140].map(v => `<div><span>${v} px</span><i style="width:${v / 140 * 100}%"></i></div>`).join('');
  }

  // ================= pendientes =================
  function pend() {
    const st = LR.state.pend;
    LR.$('#pList').innerHTML = PEND.map(([t, why, items], gi) => `<article><h2>${t}</h2><p class="small why">${why}</p>${items.map((it, ii) => { const k = gi + '-' + ii; return `<label><input type="checkbox" data-k="${k}" ${st[k] ? 'checked' : ''}><span>${esc(it)}</span></label>`; }).join('')}</article>`).join('');
    meter();
  }
  function meter() {
    const total = PEND.reduce((a, g) => a + g[2].length, 0), done = Object.values(LR.state.pend).filter(Boolean).length;
    LR.$('#pBar').style.width = (done / total * 100) + '%';
    LR.$('#pCount').textContent = `${done} de ${total} listos`;
  }
  const pendText = () => 'La Regina Experience · Información que necesitamos\n\n' + PEND.map(([t, , items], gi) => `*${t}*\n` + items.map((it, ii) => `${LR.state.pend[gi + '-' + ii] ? '[x]' : '[ ]'} ${it}`).join('\n')).join('\n\n');

  // ================= enlaces de WhatsApp =================
  function waLinks(root) {
    LR.$$('[data-wa]', root).forEach(a => {
      a.href = LR.wa('Hola, La Regina. Me gustaría agendar un recorrido para conocer el recinto.');
      a.target = '_blank'; a.rel = 'noopener';
    });
  }

  // ================= menú de navegación =================
  const nav = LR.$('#navx'), mbtn = LR.$('#menuBtn'), navImg = LR.$('#navxImg');
  let navT = 0;
  LR.$$('.navx-g').forEach(g => Array.from(g.children).forEach((el, i) => el.style.setProperty('--i', i)));
  LR.$('.navx-foot').style.setProperty('--i', 9);
  function preview(a) {
    const k = a && a.dataset.ph; if (!k) return;
    const src = LR.photo(k, 1200, 1600);
    if (navImg.getAttribute('src') === src) return;
    if (!navImg.getAttribute('src')) { navImg.src = src; LR.$('#navxCap').textContent = LR.CAP[k] || ''; return; }
    navImg.classList.add('swap');
    clearTimeout(navT);
    navT = setTimeout(() => { navImg.src = src; LR.$('#navxCap').textContent = LR.CAP[k] || ''; navImg.onload = () => navImg.classList.remove('swap'); }, 220);
  }
  function openNav() {
    nav.hidden = false; html.classList.add('nav-open');
    mbtn.setAttribute('aria-expanded', 'true'); LR.$('.menu-lbl', mbtn).textContent = 'Cerrar';
    preview(LR.$(`.navx a[href="#${current}"]`) || LR.$('.navx a[data-ph]'));
    requestAnimationFrame(() => requestAnimationFrame(() => { if (html.classList.contains('nav-open')) nav.classList.add('open'); })); // si ya se cerró, no la reabre
    setTimeout(() => { const a = LR.$('.navx a[aria-current=page]') || LR.$('.navx a'); if (a) a.focus({ preventScroll: true }); }, 320);
  }
  function closeNav(focus) {
    if (nav.hidden) return;
    nav.classList.remove('open'); html.classList.remove('nav-open');
    mbtn.setAttribute('aria-expanded', 'false'); LR.$('.menu-lbl', mbtn).textContent = 'Menú';
    setTimeout(() => { if (!nav.classList.contains('open')) nav.hidden = true; }, 820);
    if (focus) mbtn.focus();
    headerState();
  }
  mbtn.addEventListener('click', () => nav.hidden || !nav.classList.contains('open') ? openNav() : closeNav(true));
  nav.addEventListener('mouseover', e => { const a = e.target.closest('a[data-ph]'); if (a) preview(a); });
  nav.addEventListener('focusin', e => { const a = e.target.closest('a[data-ph]'); if (a) preview(a); });
  nav.addEventListener('click', e => { if (e.target.closest('a')) closeNav(false); });

  // Logotipo: vuelve al inicio y repite la introducción (Cmd/Ctrl+clic abre el inicio en otra pestaña, como siempre).
  const brand = LR.$('#top .brand');
  if (brand && !LR.reduced) brand.title = 'Volver al inicio y repetir la introducción';
  if (brand) brand.addEventListener('click', e => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    closeNav(false);
    intro(true);
  });
  document.addEventListener('keydown', e => {
    if (!nav.hidden && nav.classList.contains('open')) {
      if (e.key === 'Escape') { closeNav(true); return; }
      if (e.key === 'Tab') {
        const f = [mbtn].concat(LR.$$('a', nav)), i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    }
    if (!lb.hidden) {
      if (e.key === 'Escape') lbClose();
      if (e.key === 'ArrowRight') lbGo(1);
      if (e.key === 'ArrowLeft') lbGo(-1);
    }
  });

  // ================= estado del encabezado =================
  let hR = 0;
  function headerState() {
    const y = window.scrollY, hero = current === 'inicio' ? LR.$('#hero') : null;
    html.classList.toggle('scrolled', y > 24);
    html.classList.toggle('on-hero', !!hero && y < hero.offsetHeight - 120);
  }
  window.addEventListener('scroll', () => { if (!hR) hR = requestAnimationFrame(() => { hR = 0; headerState(); }); }, { passive: true });

  // ================= enrutador =================
  const R = { inicio: home, descubre, experiencias, paquetes, galeria, sistema, pendientes: pend };
  let current = null;
  function route() {
    let v = (location.hash || '#inicio').slice(1);
    if (!VIEWS.includes(v)) {
      if (current && v && document.getElementById(v)) return; // ancla interna: no cambia de sección
      v = 'inicio';
    }
    const prev = current;
    const swap = () => {
      if (prev && prev !== v && LR.mod[prev] && LR.mod[prev].hide) LR.mod[prev].hide();
      VIEWS.forEach(x => { LR.$('#v-' + x).hidden = x !== v; });
      LR.$$('.navx a, .quick a').forEach(a => { if (a.getAttribute('href') === '#' + v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      const [n, name] = META[v];
      LR.$('#secInd').textContent = v === 'inicio' ? '' : `${n} — ${name}`;
      heroOn = v === 'inicio';
      if (R[v]) R[v]();
      if (LR.mod[v]) LR.mod[v].show();
      if (prev !== v) window.scrollTo(0, 0);
      current = v;
      document.title = v === 'inicio' ? (LR.PUBLIC ? 'La Regina Experience · La Regina Finca Social, Tepic' : 'La Regina Experience') : `${name} · La Regina Experience`;
      LR.motion.scan(LR.$('#v-' + v));
      headerState(); playState();
      if (prev && prev !== v) { const h = LR.$('#v-' + v + ' h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
    };
    if (prev && prev !== v && document.startViewTransition && !LR.lite && !introOn) { try { const vt = document.startViewTransition(swap); vt.ready.catch(() => {}); } catch (e) { swap(); } } // una transición interrumpida por otra rechaza 'ready': es normal
    else swap();
  }

  // ================= enlaces y botones compartidos =================
  document.addEventListener('click', e => {
    const qt = e.target.closest('[data-qt]');
    if (qt) { LR.ui.qPreset = JSON.parse(qt.dataset.qt); location.hash = 'cotizar'; return; }
    const tg = e.target.closest('[data-tour]');
    if (tg) { LR.ui.tourSpace = tg.dataset.tour; return; }
    const sc = e.target.closest('[data-scroll]');
    if (sc) { e.preventDefault(); const t = document.getElementById(sc.getAttribute('href').slice(1)); if (t) t.scrollIntoView({ behavior: LR.reduced ? 'auto' : 'smooth' }); return; }
    const sk = e.target.closest('.skip');
    if (sk) { e.preventDefault(); LR.$('#app').focus(); }
  });

  if (LR.$('#pList')) LR.$('#pList').addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; LR.state.pend[k] = e.target.checked; LR.save(); meter(); });
  if (LR.$('#pCopy')) LR.$('#pCopy').addEventListener('click', () => LR.copy(pendText(), 'Lista copiada: pégala en WhatsApp'));
  if (LR.$('#resetDemo')) LR.$('#resetDemo').addEventListener('click', () => { LR.reset(); LR.ui.invGuest = ''; LR.ready.then(() => { route(); LR.toast('Datos de demostración restablecidos'); }); });

  waLinks(document);
  window.addEventListener('hashchange', route);
  route();
  intro();
  LR.ready.then(() => { if (current === 'acceso') LR.mod.acceso.show(); });
})();
