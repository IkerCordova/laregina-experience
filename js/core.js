/* Núcleo compartido: configuración real de La Regina, fotos, almacén de datos de demostración y utilidades. */
(function () {
  const LR = window.LR = { mod: {}, ui: {} };
  // Sitio público (generado con publicar.py): solo secciones para clientes, sin datos de demostración visibles ni herramientas del personal.
  LR.PUBLIC = document.documentElement.dataset.build === 'public';

  // Datos confirmados en fuentes públicas (ver investigacion.md)
  LR.CONFIG = {
    whatsapp: '523117435105',
    phone: '311 743 5105',
    email: 'admon.fincalaregina@gmail.com',
    address: 'Palomas km 1.8, El Armadillo, 63792 Tepic, Nay.',
    maps: 'https://maps.app.goo.gl/JzYwp7WEeQdHnGZ16',
    base: 'lareginafincasocial.com', // rutas propuestas; dominio o subdominio por definir
    venue: 'La Regina Finca Social'
  };

  // Fotografías reales de la galería de lareginafincasocial.com (copias locales en img/, dos tamaños)
  const P = {
    fachada: '758e171eb5bd49ba9eb84d3a547f2026', noche: '952ab4350b2e4086a814c607589fbb55',
    escenario: '1bdae1535fd145a1811123c1cae940bb', velaria: 'a225324508a145b8abdab94e6bb62857',
    pergola: '700812abe2a94eef92797841cad1df4a', pasillo: 'c7974016d1ae4f1e88f8067f66fb143c',
    jardin: '8da1914c6b1143ecb2748fea86dc60f1', bienestar: '33ef420175d44b00aa5c70327e3155df',
    conferencia: '52ddddd83572423895ce00ee2931b9c8', edificio: '2e21d5660ab542ad9a8d3c08f098eddc',
    frente: 'ef8c6c5407424ebd8870b8b085407555', techo: '1564f1655e4b42059a655e189098431d',
    ocaso: '55ed8e2e81d7444585de0872850f08f0', columnas: 'eaeaf8ec41cf49f1844eef97a5fdc4ce',
    fiesta: '89d296c2e03c4c20a9f1a76f96485d03', banquete: 'a6d165922972445aa0514a045bb6a563',
    banquete2: '64ea8162bd14448f8ec06f9bc6bb6b5e', banquete3: 'ed43ce26ca3447749f161271f3e75933',
    pista: 'cfe4a986c277476691e846456be6c4c9', flores: '7afeb2c3e2b644078334e4566c85824b',
    flores2: 'dec4b2904add422a8f485ca3799726cf', festejo: '16b88039b90d4919b0ecf3d442475bfc',
    verde: '6659c30acbdf4b7dbca6e37e0adbf617', blanco: '6660a669b72346cfb62decb8dcac03fc',
    centro: '62460b255ec84e9bad26dc7aae96a09b'
  };
  LR.photo = (k, w, h) => P[k] ? `img/${k}${Math.max(w || 1200, h || 800) > 800 ? '' : '-s'}.jpg` : '';

  // Espacios identificados en sus fotografías (nombres oficiales pendientes) y pie de cada foto
  LR.SPACES = [
    { id: 'acceso', name: 'Fachada y acceso', note: 'Columnas blancas, techumbre oscura y fachada de vidrio.', photos: ['fachada', 'ocaso', 'frente', 'edificio', 'columnas', 'techo'] },
    { id: 'techada', name: 'Área techada', note: 'Banquetes bajo la techumbre, de día y de noche.', photos: ['banquete2', 'banquete3', 'fiesta', 'blanco', 'flores2', 'noche'] },
    { id: 'jardin', name: 'Jardín', note: 'Pasto abierto con vista a la sierra y pérgolas metálicas.', photos: ['jardin', 'pergola', 'velaria', 'verde', 'pasillo'] },
    { id: 'pista', name: 'Pista y escenario', note: 'Fiestas, vals y conferencias.', photos: ['pista', 'escenario', 'flores', 'festejo', 'conferencia', 'bienestar'] },
    { id: 'azul', name: 'Azul Terraza', note: 'La extensión de La Regina para eventos íntimos.' + (LR.PUBLIC ? '' : ' Sin fotos publicadas.'), photos: [] }
  ];
  LR.CAP = { fachada: 'Fachada al atardecer', ocaso: 'Edificio al anochecer', frente: 'Acceso principal', edificio: 'Edificio y jardín', columnas: 'Columnas con arreglo floral', techo: 'Techumbre', banquete: 'Montaje temático', banquete2: 'Banquete de noche', banquete3: 'Montaje de banquete', fiesta: 'Evento de día', blanco: 'Montaje en blanco', centro: 'Mesa con centro floral', flores2: 'Techo floral', noche: 'Mesa de noche', jardin: 'Jardín con vista a la sierra', pergola: 'Pérgolas y jardín', velaria: 'Estructura de velarias', verde: 'Vegetación', pasillo: 'Pasillo con plantas', pista: 'Pista y escenario', escenario: 'Escenario con pantalla', flores: 'Fiesta con flores', festejo: 'Festejo', conferencia: 'Conferencia', bienestar: 'Evento de bienestar' };
  // Categorías de la galería según lo que muestra cada fotografía
  LR.GCAT = [
    ['arquitectura', 'Arquitectura', ['fachada', 'ocaso', 'frente', 'edificio', 'columnas', 'techo']],
    ['jardin', 'Jardín', ['jardin', 'pergola', 'velaria', 'verde', 'pasillo']],
    ['montajes', 'Montajes', ['blanco', 'centro', 'banquete3', 'banquete2', 'noche', 'flores2', 'banquete']],
    ['celebraciones', 'Celebraciones', ['pista', 'fiesta', 'flores', 'festejo']],
    ['corporativo', 'Corporativo y bienestar', ['conferencia', 'escenario', 'bienestar']]
  ];

  // Movimiento: se reduce con prefers-reduced-motion, ahorro de datos o equipos modestos
  const mq = q => window.matchMedia && matchMedia(q).matches;
  LR.reduced = mq('(prefers-reduced-motion: reduce)');
  LR.lite = LR.reduced || !!(navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  if (LR.lite) document.documentElement.classList.add('lite');

  // Dentro de un visor (iframe con sandbox) no hay descargas ni cámara: se ocultan esos botones
  LR.SANDBOX = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  if (LR.SANDBOX) {
    document.documentElement.classList.add('sbx');
    // el visor abre los enlaces externos por su cuenta: enlaces simples, sin target
    document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[target]'); if (a) a.removeAttribute('target'); }, true);
  }

  // ---------- utilidades ----------
  LR.$ = (s, r) => (r || document).querySelector(s);
  LR.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  LR.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  LR.ic = (id, cls) => `<svg class="ic ${cls || ''}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  LR.parseDate = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  LR.iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  LR.fmtDate = (iso, long) => LR.parseDate(iso).toLocaleDateString('es-MX', long ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' });
  LR.fmtTime = t => { const [h, m] = t.split(':').map(Number); return `${h}:${String(m).padStart(2, '0')} h`; };
  LR.clock = ts => new Date(ts).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  LR.money = n => n == null || n === '' ? '' : '$' + Number(n).toLocaleString('es-MX') + ' MXN';
  LR.uid = p => (p || 'id') + '-' + Math.random().toString(36).slice(2, 9);
  LR.wa = text => `https://wa.me/${LR.CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

  let tt;
  LR.toast = msg => { const t = LR.$('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };
  LR.copy = async (text, ok) => {
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e2) { /* sin portapapeles */ } ta.remove();
    }
    LR.toast(ok || 'Copiado');
  };
  LR.download = (name, text, mime) => {
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: mime || 'text/plain' }));
      a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      LR.toast('Descargando ' + name);
    } catch (e) { LR.toast('Este visor no permite descargas: usa Copiar'); }
  };

  // Tokens: 128 bits aleatorios en base64url. La base de datos guarda solo su SHA-256.
  LR.token = () => {
    const b = new Uint8Array(16); crypto.getRandomValues(b);
    return btoa(String.fromCharCode.apply(null, b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  LR.sha256 = async s => {
    if (window.crypto && crypto.subtle) {
      const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return Array.from(new Uint8Array(d)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'fnv-' + (h >>> 0).toString(16); // respaldo solo para navegadores sin WebCrypto
  };
  LR.passUrl = tok => `https://${LR.CONFIG.base}/a/${tok}`;

  // ---------- plantillas de evento (contenido de demostración) ----------
  LR.TEMPLATES = {
    boda: { label: 'Boda', pre: 'Nuestra boda', title: 'Valeria & Andrés', date: '2027-04-17', time: '18:30', dress: 'Formal. Sugerimos tonos neutros.', slug: 'valeria-y-andres', cover: 'blanco',
      msg: 'Con la bendición de nuestros padres, queremos compartir contigo el día en que unimos nuestras vidas.' },
    xv: { label: 'XV años', pre: 'Mis XV años', title: 'Mariana', date: '2027-06-12', time: '20:00', dress: 'Formal', slug: 'xv-mariana', cover: 'banquete',
      msg: 'Hay noches que se celebran una sola vez. Me encantaría que estuvieras conmigo.' },
    emp: { label: 'Empresarial', pre: 'Empresa de ejemplo presenta', title: 'Foro Anual de Liderazgo 2027', date: '2027-03-11', time: '09:00', dress: 'Business formal', slug: 'foro-liderazgo-2027', cover: 'ocaso',
      msg: 'Una jornada de conferencias y networking con equipos directivos de la región.' }
  };

  const GUESTS = [
    ['Sofía Ramírez Ortega', 1, 'Familia de la novia', 'si', 2], ['Diego Hernández Villa', 1, 'Familia del novio', 'si', 2],
    ['Lucía Fernández Ochoa', 0, 'Amigos', 'si', 1], ['Emilio Navarro Ruiz', 2, 'Familia del novio', 'si', 3],
    ['Camila Torres Medina', 1, 'Amigos', 'pend', 0], ['Andrea López Partida', 0, 'Trabajo', 'si', 1],
    ['Ricardo Pérez Lomelí', 1, 'Padrinos', 'si', 2], ['Mariana Castro Ibarra', 1, 'Padrinos', 'si', 2],
    ['Jorge Gutiérrez Sandoval', 3, 'Familia de la novia', 'si', 4], ['Fernanda Ruiz Aguayo', 0, 'Amigos', 'no', 0],
    ['Alejandro Díaz Macías', 1, 'Trabajo', 'pend', 0], ['Paola Jiménez Robles', 1, 'Familia de la novia', 'si', 2],
    ['Héctor Morales Ceja', 0, 'Amigos', 'si', 1], ['Daniela Vargas Peña', 1, 'Familia del novio', 'si', 1],
    ['Luis Mendoza Arellano', 2, 'Familia del novio', 'pend', 0], ['Renata Salazar Cortés', 0, 'Amigos', 'si', 1],
    ['Tomás Aguirre Lugo', 1, 'Trabajo', 'no', 0], ['Valentina Romero Saldaña', 0, 'Amigos', 'si', 1],
    ['Gabriel Ortiz Becerra', 1, 'Familia de la novia', 'si', 2], ['Natalia Herrera Quintero', 1, 'Padrinos', 'si', 2],
    ['Sebastián Cruz Tapia', 0, 'Amigos', 'pend', 0], ['Ximena Flores Rentería', 2, 'Familia de la novia', 'si', 3],
    ['Arturo Reyes Galindo', 1, 'Familia del novio', 'pend', 0], ['Isabel Montes Valdivia', 0, 'Trabajo', 'si', 1]
  ];
  const TABLES = [
    { id: 't0', name: 'Mesa de honor', shape: 'rect', seats: 10, x: 50, y: 13 },
    { id: 't1', name: 'Mesa 1', shape: 'round', seats: 10, x: 14, y: 42 },
    { id: 't2', name: 'Mesa 2', shape: 'round', seats: 10, x: 30, y: 42 },
    { id: 't3', name: 'Mesa 3', shape: 'round', seats: 8, x: 22, y: 75 },
    { id: 't4', name: 'Mesa 4', shape: 'round', seats: 10, x: 70, y: 42 },
    { id: 't5', name: 'Mesa 5', shape: 'round', seats: 10, x: 86, y: 42 },
    { id: 't6', name: 'Mesa 6', shape: 'round', seats: 8, x: 78, y: 75 }
  ];
  const SEAT = { 'Padrinos': 't0', 'Familia de la novia': 't1', 'Familia del novio': 't4', 'Amigos': 't2', 'Trabajo': 't5' };

  LR.newGuest = (name, comp, cat) => {
    const g = { id: LR.uid('g'), name, comp, cat, rsvp: 'pend', going: 0, token: LR.token(), hash: '', oldHashes: [], pass: 'activo', revokedAt: null, usedAt: null, usedBy: null, tableId: null, note: '' };
    LR.ready = Promise.resolve(LR.ready).then(() => LR.sha256(g.token)).then(h => { g.hash = h; LR.save(); });
    return g;
  };
  LR.reissue = g => {
    if (g.hash) g.oldHashes = (g.oldHashes || []).concat(g.hash);
    g.token = LR.token(); g.hash = ''; g.pass = 'activo'; g.revokedAt = null; g.usedAt = null; g.usedBy = null;
    LR.ready = Promise.resolve(LR.ready).then(() => LR.sha256(g.token)).then(h => { g.hash = h; LR.save(); });
    return LR.ready;
  };

  function seed() {
    const t = LR.TEMPLATES.boda;
    const guests = GUESTS.map(([name, comp, cat, rsvp, going]) => {
      const g = LR.newGuest(name, comp, cat); g.rsvp = rsvp; g.going = going; return g;
    });
    const count = {};
    guests.forEach((g, i) => {
      if (g.rsvp !== 'si' || i % 5 === 4) return;
      const tid = SEAT[g.cat]; count[tid] = (count[tid] || 0) + g.going;
      if (count[tid] <= 10) g.tableId = tid;
    });
    const now = Date.now();
    return {
      v: 3,
      event: Object.assign({ id: 'ev-demo', type: 'boda', showTable: true }, t),
      guests,
      tables: TABLES.map(x => Object.assign({}, x)),
      scans: [],
      quotes: [
        { folio: 'LR-261128-K7P2', ts: now - 86400000 * 6, type: 'XV años', date: '2027-05-22', slot: 'Noche', guests: 180, space: 'La Regina', services: ['Mobiliario', 'Banquete y alimentos'], budget: '', name: 'Karla Estrada', phone: '311 000 0001', email: '', pref: 'WhatsApp', notes: '', status: 'En revisión', demo: true },
        { folio: 'LR-261202-Q4MN', ts: now - 86400000 * 2, type: 'Celebración privada', date: '2027-02-06', slot: 'Tarde', guests: 60, space: 'Azul Terraza', services: ['Decoración'], budget: '', name: 'Óscar Medina', phone: '311 000 0002', email: '', pref: 'Llamada', notes: '', status: 'Nueva', demo: true }
      ],
      menu: { items: [] },
      staff: null,
      pend: {}
    };
  }

  const KEY = 'lre.v3';
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 3) return s; } catch (e) { /* sin almacenamiento */ }
    return null;
  }
  LR.state = load() || seed();
  LR.save = () => { try { localStorage.setItem(KEY, JSON.stringify(LR.state)); } catch (e) { /* almacenamiento lleno o bloqueado */ } };
  LR.reset = () => { try { localStorage.removeItem(KEY); } catch (e) { /* nada */ } LR.state = seed(); LR.ready = LR.hashAll(); };
  LR.hashAll = () => Promise.all(LR.state.guests.map(async g => { if (!g.hash) g.hash = await LR.sha256(g.token); })).then(LR.save);
  LR.ready = LR.hashAll();

  LR.guest = id => LR.state.guests.find(g => g.id === id);
  LR.table = id => LR.state.tables.find(t => t.id === id);
  LR.party = g => g.rsvp === 'si' ? Math.max(1, g.going) : 1 + g.comp; // lugares que ocupa
  LR.used = tid => LR.state.guests.filter(g => g.tableId === tid && g.rsvp !== 'no').reduce((a, g) => a + LR.party(g), 0);
  LR.RSVP = { si: 'Confirmado', no: 'No asistirá', pend: 'Pendiente' };

  // ---------- "servidor" de validación simulado ----------
  // En producción esto es una función en el servidor con la sentencia UPDATE ... RETURNING.
  LR.checkIn = async (raw, device) => {
    await LR.ready;
    const s = LR.state, staff = s.staff ? s.staff.name : 'Sin sesión';
    const m = String(raw || '').trim().match(/(?:\/a\/)?([A-Za-z0-9_-]{22})$/);
    const log = (result, reason, g) => {
      const e = { ts: Date.now(), result, reason, guestId: g ? g.id : null, name: g ? g.name : null, staff, device: device || 'Acceso principal' };
      s.scans.unshift(e); LR.save(); return e;
    };
    if (!m) return log('bad', 'Formato no reconocido', null);
    const h = await LR.sha256(m[1]);
    // sección crítica: compara y marca en un solo paso, sin esperas en medio
    const g = s.guests.find(x => x.hash === h);
    const old = g ? null : s.guests.find(x => (x.oldHashes || []).includes(h));
    if (old) return log('bad', 'Pase reemplazado por uno nuevo', old);
    if (!g) return log('bad', 'No existe en este evento', null);
    if (g.pass === 'revocado') return log('bad', 'Pase revocado', g);
    if (g.usedAt) return Object.assign(log('used', 'Ya registrado', g), { usedAt: g.usedAt, usedBy: g.usedBy });
    g.usedAt = Date.now(); g.usedBy = device || 'Acceso principal';
    return log('ok', '', g);
  };

  // ---------- eventos entre módulos ----------
  const subs = [];
  LR.on = fn => subs.push(fn);
  LR.changed = src => { LR.save(); subs.forEach(fn => { try { fn(src); } catch (e) { console.error(e); } }); };
})();
