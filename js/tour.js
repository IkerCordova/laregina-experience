/* 03 · Tour virtual: visor equirectangular WebGL propio, espacios, puntos interactivos, pantalla completa y galería.
   Las fotografías normales se muestran como fotografías: nunca se presentan como 360°. */
(function () {
  const LR = window.LR, esc = LR.esc;
  const SP = () => LR.SPACES, CAP = LR.CAP;
  const space = id => SP().find(s => s.id === id);
  let cur = 'acceso', addMode = false, pending = null, card = null, spin = false, fsFallback = false, touched = false;
  const pano = {}; // por espacio: { img, test, hotspots: [] }
  let canvas, gl, prog, tex, uni = {}, yaw = 0, pitch = 0, fov = 1.5, raf = 0, ro, spinRaf = 0, dragging = false;

  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;uniform sampler2D t;uniform vec2 res;uniform float yaw,pitch,f;
  void main(){vec2 q=(gl_FragCoord.xy/res)*2.-1.;q.x*=res.x/res.y;vec3 d=normalize(vec3(q.x,q.y,-f));
  float cp=cos(pitch),sp=sin(pitch);d=vec3(d.x,d.y*cp-d.z*sp,d.y*sp+d.z*cp);
  float cy=cos(yaw),sy=sin(yaw);d=vec3(d.x*cy-d.z*sy,d.y,d.x*sy+d.z*cy);
  float lon=atan(d.x,-d.z),lat=asin(clamp(d.y,-1.,1.));
  gl_FragColor=texture2D(t,vec2(lon/6.2831853+.5,.5-lat/3.1415927));}`;

  function initGL() {
    canvas = document.createElement('canvas');
    gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: false });
    if (!gl) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['res', 'yaw', 'pitch', 'f', 't'].forEach(k => { uni[k] = gl.getUniformLocation(prog, k); });
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
    bindInput();
    return true;
  }

  function upload(img) {
    const max = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), 8192);
    let src = img;
    if (img.width > max || img.height > max) {
      const c = document.createElement('canvas'), k = max / Math.max(img.width, img.height);
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); src = c;
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
  }

  function draw() {
    raf = 0;
    if (!canvas || !canvas.isConnected) return;
    const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, LR.lite ? 1 : 2);
    const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    gl.viewport(0, 0, W, H);
    gl.uniform2f(uni.res, W, H); gl.uniform1f(uni.yaw, yaw); gl.uniform1f(uni.pitch, pitch); gl.uniform1f(uni.f, 1 / Math.tan(fov / 2));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    placeHotspots();
  }
  const req = () => { if (!raf) raf = requestAnimationFrame(draw); };

  function pick(px, py) {
    const r = canvas.getBoundingClientRect(), f = 1 / Math.tan(fov / 2);
    const x = ((px - r.left) / r.width * 2 - 1) * (r.width / r.height), y = 1 - (py - r.top) / r.height * 2;
    let d = [x, y, -f]; const l = Math.hypot(d[0], d[1], d[2]); d = d.map(v => v / l);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    d = [d[0], d[1] * cp - d[2] * sp, d[1] * sp + d[2] * cp];
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    d = [d[0] * cy - d[2] * sy, d[1], d[0] * sy + d[2] * cy];
    return { lon: Math.atan2(d[0], -d[2]), lat: Math.asin(Math.max(-1, Math.min(1, d[1]))) };
  }
  function project(lon, lat, r) {
    let x = Math.cos(lat) * Math.sin(lon), y = Math.sin(lat), z = -Math.cos(lat) * Math.cos(lon);
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    [x, z] = [x * cy + z * sy, -x * sy + z * cy];
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    [y, z] = [y * cp + z * sp, -y * sp + z * cp];
    if (z >= -0.05) return null;
    const f = 1 / Math.tan(fov / 2), sx = x / -z * f, syy = y / -z * f;
    return { x: (sx / (r.width / r.height) + 1) / 2 * r.width, y: (1 - (syy + 1) / 2) * r.height };
  }
  function placeHotspots() {
    const p = pano[cur]; if (!p) return;
    const r = canvas.getBoundingClientRect();
    LR.$$('.hs', LR.$('#tViewer')).forEach(el => {
      const h = p.hotspots[el.dataset.i], s = project(h.lon, h.lat, r);
      if (!s || s.x < -40 || s.x > r.width + 40) { el.hidden = true; return; }
      el.hidden = false; el.style.left = s.x + 'px'; el.style.top = s.y + 'px';
    });
  }

  function interacted() {
    if (spin) setSpin(false);
    if (!touched) { touched = true; const h = LR.$('#tViewer .v-help'); if (h) h.classList.add('gone'); }
  }
  function bindInput() {
    const pts = new Map(); let moved = 0, pinch = 0;
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; dragging = true; interacted(); });
    canvas.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      const prev = pts.get(e.pointerId), dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        const [a, b] = Array.from(pts.values()), dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) fov = Math.max(0.5, Math.min(2.1, fov * pinch / dist));
        pinch = dist; req(); return;
      }
      moved += Math.abs(dx) + Math.abs(dy);
      const k = fov / canvas.getBoundingClientRect().height;
      yaw -= dx * k; pitch = Math.max(-1.45, Math.min(1.45, pitch + dy * k)); req();
    });
    const up = e => {
      if (pts.size === 1 && moved < 6 && addMode) { pending = pick(e.clientX, e.clientY); tools(); }
      pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (!pts.size) dragging = false;
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => { e.preventDefault(); interacted(); fov = Math.max(0.5, Math.min(2.1, fov * (1 + e.deltaY * 0.001))); req(); }, { passive: false });
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', 'Panorámica 360°. Arrastra o usa las flechas para mirar; más y menos para acercar.');
    canvas.addEventListener('keydown', e => {
      const m = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
      if (e.key === '+' || e.key === '=') { zoom(-1); e.preventDefault(); return; }
      if (e.key === '-') { zoom(1); e.preventDefault(); return; }
      if (!m) return; e.preventDefault(); interacted(); yaw += m[0]; pitch = Math.max(-1.45, Math.min(1.45, pitch + m[1])); req();
    });
  }
  function zoom(dir) { fov = Math.max(0.5, Math.min(2.1, fov + dir * 0.18)); req(); }
  function setSpin(on) {
    spin = on && !LR.reduced;
    const b = LR.$('#tViewer [data-v="spin"]'); if (b) b.setAttribute('aria-pressed', spin);
    cancelAnimationFrame(spinRaf);
    if (spin) { const loop = () => { if (!spin || !canvas || !canvas.isConnected) return; if (!dragging) { yaw += 0.0016; req(); } spinRaf = requestAnimationFrame(loop); }; spinRaf = requestAnimationFrame(loop); }
  }

  function testPanorama() {
    const c = document.createElement('canvas'); c.width = 4096; c.height = 2048; const x = c.getContext('2d');
    const sky = x.createLinearGradient(0, 0, 0, 1024); sky.addColorStop(0, '#16150F'); sky.addColorStop(1, '#6F6A5C');
    x.fillStyle = sky; x.fillRect(0, 0, 4096, 1024);
    const gr = x.createLinearGradient(0, 1024, 0, 2048); gr.addColorStop(0, '#4A4537'); gr.addColorStop(1, '#1B1A15');
    x.fillStyle = gr; x.fillRect(0, 1024, 4096, 1024);
    x.strokeStyle = 'rgba(232,198,147,.32)'; x.lineWidth = 2;
    for (let i = 0; i <= 36; i++) { x.beginPath(); x.moveTo(i * 4096 / 36, 0); x.lineTo(i * 4096 / 36, 2048); x.stroke(); }
    for (let j = 1; j < 12; j++) { x.beginPath(); x.moveTo(0, j * 2048 / 12); x.lineTo(4096, j * 2048 / 12); x.stroke(); }
    x.fillStyle = '#E8C693'; x.textAlign = 'center'; x.font = '300 96px Georgia, serif';
    [['N', 2048], ['E', 3072], ['S', 0], ['S', 4096], ['O', 1024]].forEach(([t, px]) => x.fillText(t, px, 960));
    x.font = '500 54px Arial, sans-serif'; x.fillStyle = '#FFFFFF';
    [1024, 2048, 3072].forEach(px => { x.fillText('PANORÁMICA DE PRUEBA', px, 1180); x.fillText('No es una toma de La Regina', px, 1260); });
    return c;
  }

  // ---------- visor ----------
  function viewer() {
    const box = LR.$('#tViewer'), sp = space(cur), p = pano[cur];
    card = null;
    if (!p) {
      setSpin(false);
      const ph = sp.photos[0];
      if (LR.PUBLIC) { // sitio público: el espacio con su fotografía, sin visor de prueba
        box.innerHTML = `<div class="v-empty pub">${ph ? `<img src="${LR.photo(ph, 1600, 900)}" alt="${esc(CAP[ph] || sp.name)}">` : '<svg class="v-mono" aria-hidden="true"><use href="#lr-mono"/></svg>'}
          <div class="v-msg"><h3>${esc(sp.name)}</h3><p>${esc(sp.note)}</p>
          <div class="btns">${ph ? '<button class="btn light sm" type="button" data-v="photos">Ver fotografías</button>' : ''}<button class="btn ${ph ? 'line-light' : 'light'} sm" type="button" data-qt='${JSON.stringify({ space: cur === 'azul' ? 'Azul Terraza' : 'La Regina' })}'>Cotizar en este espacio</button></div></div></div>`;
        return;
      }
      box.innerHTML = `<div class="v-empty">${ph ? `<img src="${LR.photo(ph, 1600, 900)}" alt="">` : ''}
        <div class="v-msg"><span class="tag warn">Panorámica 360° pendiente</span><h3>${esc(sp.name)}</h3><p>${esc(sp.note)}</p><p>Este espacio todavía no tiene toma 360°. Para probar cómo se navega, carga una panorámica o usa la de prueba.</p>
        <div class="btns"><button class="btn light sm" type="button" data-t="test">Probar el visor</button>${ph ? '<button class="btn line-light sm" type="button" data-v="photos">Ver fotografías</button>' : ''}</div></div>
        ${ph ? `<span class="v-photo-note">Fondo: fotografía normal (${esc(CAP[ph] || '')}), no es 360°</span>` : ''}</div>`;
      return;
    }
    if (!canvas && !initGL()) { box.innerHTML = '<div class="v-empty"><div class="v-msg"><h3>Este navegador no soporta WebGL</h3><p>Las fotografías del espacio siguen disponibles abajo.</p></div></div>'; return; }
    upload(p.img);
    box.innerHTML = '';
    box.appendChild(canvas);
    box.insertAdjacentHTML('beforeend', `<div class="v-top"><div class="v-label"><b>${esc(sp.name)}</b><small>${p.test ? 'Panorámica de prueba · no es La Regina' : 'Panorámica 360°'}</small></div>
      <div class="v-ctl" role="group" aria-label="Controles del visor"><button type="button" data-v="out" aria-label="Alejar">${LR.ic('minus')}</button><button type="button" data-v="in" aria-label="Acercar">${LR.ic('plus')}</button><button type="button" data-v="spin" aria-pressed="${spin}" aria-label="Giro automático">${LR.ic('orbit')}</button><button type="button" data-v="fs" aria-label="${isFs() ? 'Salir de pantalla completa' : 'Pantalla completa'}">${LR.ic(isFs() ? 'shrink' : 'expand')}</button></div></div>
      <span class="v-help ${touched ? 'gone' : ''}">Arrastra para mirar · rueda o pellizco para acercar</span>` +
      p.hotspots.map((h, i) => `<button type="button" class="hs ${h.type === 'go' ? 'go' : ''}" data-i="${i}" aria-label="${esc(h.label)}"><i></i><span>${esc(h.label)}</span></button>`).join(''));
    if (!ro) { ro = new ResizeObserver(req); ro.observe(box); }
    req();
  }
  function showCard(h) {
    LR.$$('#tViewer .hs-card').forEach(x => x.remove());
    LR.$('#tViewer').insertAdjacentHTML('beforeend', `<div class="hs-card" role="dialog" aria-label="${esc(h.label)}"><button type="button" data-v="close" aria-label="Cerrar">${LR.ic('x')}</button><p class="k" style="margin-bottom:10px">Punto de información</p><h4>${esc(h.label)}</h4><p>${esc(space(cur).name)}. La descripción de cada punto se escribe con La Regina.</p></div>`);
  }

  function go(id) {
    if (id === cur) return;
    const v = LR.$('#tViewer');
    const swap = () => { cur = id; addMode = false; pending = null; yaw = 0; pitch = 0; fov = 1.5; all(); requestAnimationFrame(() => v.classList.remove('switching')); };
    if (LR.lite) { swap(); return; }
    v.classList.add('switching'); setTimeout(swap, 420);
  }

  // ---------- pantalla completa ----------
  const isFs = () => fsFallback || document.fullscreenElement === LR.$('#tViewer');
  async function toggleFs() {
    const v = LR.$('#tViewer');
    if (isFs()) {
      if (document.fullscreenElement) { try { await document.exitFullscreen(); } catch (e) { /* nada */ } }
      fsFallback = false; v.classList.remove('fs'); viewer(); return;
    }
    // Algunos navegadores embebidos dejan la promesa pendiente sin resolver: si en 700 ms no hay pantalla completa, se usa la versión CSS.
    try {
      if (!v.requestFullscreen) throw new Error('sin API');
      await Promise.race([v.requestFullscreen(), new Promise((_, no) => setTimeout(() => no(new Error('sin respuesta')), 700))]);
    } catch (e) { if (document.fullscreenElement !== v) { fsFallback = true; v.classList.add('fs'); } }
    viewer();
  }

  // ---------- herramientas de montaje ----------
  function tools() {
    const p = pano[cur], el = LR.$('#tTools');
    if (!el) return; // el sitio público no incluye las herramientas de montaje
    el.innerHTML = `<label class="btn sm line">${LR.ic('img')} Cargar panorámica<input type="file" accept="image/*" id="tFile"></label>
      <button class="btn sm line" type="button" data-t="test">Usar panorámica de prueba</button>
      ${p ? `<button class="btn sm ${addMode ? 'solid' : 'line'}" type="button" data-t="add">${addMode ? 'Toca la imagen para colocar el punto' : 'Añadir punto interactivo'}</button><button class="btn sm quiet" type="button" data-t="rm">Quitar panorámica</button>` : ''}
      ${pending ? `<div class="hs-form"><input class="inp" id="hsLabel" placeholder="Nombre del punto, p. ej. Pista" maxlength="40"><select class="inp" id="hsType" style="flex:0 1 220px"><option value="info">Información</option>${SP().filter(s => s.id !== cur).map(s => `<option value="go:${s.id}">Ir a ${esc(s.name)}</option>`).join('')}</select><button class="btn sm solid" type="button" data-t="save">Guardar punto</button><button class="btn sm quiet" type="button" data-t="cancel">Cancelar</button></div>` : ''}`;
    if (pending) LR.$('#hsLabel').focus();
  }

  function spaces() {
    LR.$('#tSpaces').innerHTML = SP().map((s, i) => `<button type="button" role="tab" data-sp="${s.id}" aria-selected="${s.id === cur}"><small>${String(i + 1).padStart(2, '0')}</small><b>${esc(s.name)}</b><em>${LR.PUBLIC ? (s.photos.length ? s.photos.length + ' fotografías' : 'Pregunta por este espacio') : `${pano[s.id] ? (pano[s.id].test ? 'Visor en prueba' : 'Panorámica cargada') : '360° pendiente'} · ${s.photos.length ? s.photos.length + ' fotos' : 'sin fotos'}`}</em></button>`).join('');
  }

  function gallery() {
    const sp = space(cur);
    LR.$('#tGalTitle').textContent = 'Fotografías · ' + sp.name;
    LR.$('#tGallery').innerHTML = sp.photos.length ? sp.photos.map((k, i) => `<figure><button type="button" data-ph="${i}" style="all:unset;display:block;cursor:zoom-in;width:100%" aria-label="Ampliar: ${esc(CAP[k] || sp.name)}"><img loading="lazy" src="${LR.photo(k, 900, 675)}" alt="${esc(CAP[k] || sp.name)}"></button><figcaption>${String(i + 1).padStart(2, '0')} · ${esc(CAP[k] || '')}</figcaption></figure>`).join('')
      : `<p class="empty">${LR.PUBLIC ? 'Para conocer Azul Terraza, agenda un recorrido por WhatsApp.' : 'Azul Terraza no tiene fotografías en el sitio actual. Pendiente: fotos y video de este espacio.'}</p>`;
    LR.$('#tGallery').scrollLeft = 0;
    LR.$('#tQuote').textContent = cur === 'azul' ? 'Cotizar en Azul Terraza' : 'Cotizar en La Regina';
  }

  function all() { viewer(); tools(); spaces(); gallery(); }

  function bind() {
    LR.$('#tSpaces').addEventListener('click', e => { const b = e.target.closest('[data-sp]'); if (b) go(b.dataset.sp); });
    LR.$('#tSpaces').addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const ids = SP().map(s => s.id), i = ids.indexOf(cur), n = ids[(i + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length];
      go(n); setTimeout(() => { const b = LR.$(`#tSpaces [data-sp="${n}"]`); if (b) b.focus(); }, LR.lite ? 0 : 450);
    });
    const onTools = e => {
      const b = e.target.closest('[data-t]'); if (!b) return;
      const t = b.dataset.t;
      if (t === 'test') { pano[cur] = { img: testPanorama(), test: true, hotspots: (pano[cur] && pano[cur].hotspots) || [] }; all(); }
      if (t === 'add') { addMode = !addMode; pending = null; tools(); if (addMode) LR.$('#tViewer').scrollIntoView({ block: 'center', behavior: LR.reduced ? 'auto' : 'smooth' }); }
      if (t === 'rm') { delete pano[cur]; addMode = false; pending = null; all(); }
      if (t === 'cancel') { pending = null; tools(); }
      if (t === 'save') {
        const label = LR.$('#hsLabel').value.trim() || 'Punto', ty = LR.$('#hsType').value;
        pano[cur].hotspots.push(Object.assign({ label, type: ty === 'info' ? 'info' : 'go', target: ty.startsWith('go:') ? ty.slice(3) : null }, pending));
        pending = null; addMode = false; viewer(); tools();
      }
    };
    if (LR.$('#tTools')) LR.$('#tTools').addEventListener('click', onTools);
    if (LR.$('#tTools')) LR.$('#tTools').addEventListener('change', e => {
      if (e.target.id !== 'tFile' || !e.target.files[0]) return;
      const img = new Image();
      img.onload = () => {
        if (Math.abs(img.width / img.height - 2) > 0.15) LR.toast('Aviso: una panorámica equirectangular mide el doble de ancho que de alto (2:1).');
        pano[cur] = { img, test: false, hotspots: (pano[cur] && pano[cur].hotspots) || [] }; all();
      };
      img.src = URL.createObjectURL(e.target.files[0]);
    });
    LR.$('#tViewer').addEventListener('click', e => {
      if (e.target.closest('[data-t]')) { onTools(e); return; }
      const v = e.target.closest('[data-v]');
      if (v) {
        const a = v.dataset.v;
        if (a === 'in') { interacted(); zoom(-1); }
        if (a === 'out') { interacted(); zoom(1); }
        if (a === 'spin') setSpin(!spin);
        if (a === 'fs') toggleFs();
        if (a === 'close') LR.$$('#tViewer .hs-card').forEach(x => x.remove());
        if (a === 'photos') LR.$('#tGallery').scrollIntoView({ block: 'center', behavior: LR.reduced ? 'auto' : 'smooth' });
        return;
      }
      const b = e.target.closest('.hs'); if (!b) return;
      const h = pano[cur].hotspots[b.dataset.i];
      if (h.type === 'go' && h.target) { go(h.target); LR.toast('Ahora en ' + space(h.target).name); }
      else showCard(h);
    });
    document.addEventListener('fullscreenchange', () => { if (LR.$('#v-tour').hidden) return; if (!document.fullscreenElement && !fsFallback) viewer(); else if (document.fullscreenElement) viewer(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && fsFallback) toggleFs(); });
    LR.$('#tGallery').addEventListener('click', e => { const b = e.target.closest('[data-ph]'); if (b) LR.lightbox(space(cur).photos, Number(b.dataset.ph), b); });
    LR.$('.tour-more .gal-nav').addEventListener('click', e => { const b = e.target.closest('[data-gal]'); if (!b) return; const g = LR.$('#tGallery'); g.scrollBy({ left: Number(b.dataset.gal) * g.clientWidth * 0.8, behavior: LR.reduced ? 'auto' : 'smooth' }); });
    LR.$('#tQuote').addEventListener('click', () => { LR.ui.qPreset = { space: cur === 'azul' ? 'Azul Terraza' : 'La Regina' }; location.hash = 'cotizar'; });
  }

  let bound = false;
  LR.mod.tour = {
    show() {
      if (!bound) { bind(); bound = true; }
      if (LR.ui.tourSpace && space(LR.ui.tourSpace)) { cur = LR.ui.tourSpace; yaw = 0; pitch = 0; }
      LR.ui.tourSpace = null;
      all();
    },
    hide() { setSpin(false); if (fsFallback) { fsFallback = false; LR.$('#tViewer').classList.remove('fs'); } if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  };
})();
