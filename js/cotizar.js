/* 06 · Cotizaciones: solicitud guiada en seis pasos, para prospectos. La bandeja del personal vive aparte (#bandeja). */
(function () {
  const LR = window.LR, esc = LR.esc;
  const TYPES = [['Boda', 'Ceremonia y recepción'], ['XV años', 'Fiesta y vals'], ['Graduación', 'Generación o grupo'], ['Empresarial', 'Conferencia, convención, lanzamiento'], ['Cumpleaños', 'Cualquier edad'], ['Celebración privada', 'Bautizo, baby shower, aniversario'], ['Otro', 'Cuéntanos en el contacto']];
  const SLOTS = ['Mañana', 'Tarde', 'Noche', 'Aún no lo sé'];
  const SPACES = [['La Regina', 'edificio', 'Edificio, área techada, pista y jardín'], ['Azul Terraza', '', 'La extensión para eventos íntimos'], ['Que me recomienden', '', 'El equipo te sugiere el espacio']];
  const SERVICES = ['Renta del espacio', 'Mobiliario', 'Banquete y alimentos', 'Bebidas y barra', 'Decoración', 'Música o DJ', 'Iluminación', 'Fotografía y video', 'Coordinación del evento'];
  const STATUS = ['Nueva', 'En revisión', 'Cotización enviada', 'Visita agendada', 'Confirmada por La Regina', 'No concretada'];
  const STEPS = [['Tipo de evento', '¿Qué vas a celebrar?', 'Elige el tipo de evento.'], ['Fecha', '¿Cuándo?', 'La fecha que te gustaría y un horario aproximado.'], ['Invitados y espacio', '¿Cuántos y dónde?', 'Un número aproximado basta.'], ['Servicios', '¿Qué incluimos en tu cotización?', 'Elige lo que te interesa. La Regina te dirá qué ofrece directamente y qué con proveedores aliados.'], ['Contacto', '¿Cómo te respondemos?', 'Solo usamos estos datos para responder tu solicitud.'], ['Resumen', 'Revisa tu solicitud', 'Puedes corregir cualquier paso antes de enviarla.']];
  const LAST = STEPS.length - 1;
  const blank = () => ({ type: '', date: '', slot: '', alt: '', guests: '', space: '', services: [], budget: '', name: '', phone: '', email: '', pref: 'WhatsApp', notes: '', privacy: false });
  const pad = n => String(n).padStart(2, '0');

  let step = 0, dir = 1, d = Object.assign(blank(), LR.state.qdraft || {}), files = [], errs = {}, done = null;
  const t = new Date(); let cal = new Date(t.getFullYear(), t.getMonth(), 1);
  const keep = () => { LR.state.qdraft = d; LR.save(); };
  const pressed = on => `aria-pressed="${on ? 'true' : 'false'}"`;
  const err = k => errs[k] ? `<span class="err" role="alert">${errs[k]}</span>` : '';
  const bad = k => errs[k] ? ' bad' : '';

  function calendar() {
    const y = cal.getFullYear(), m = cal.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const min = new Date(today.getFullYear(), today.getMonth(), 1);
    let cells = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('');
    for (let i = 0; i < first; i++) cells += '<i></i>';
    for (let n = 1; n <= days; n++) {
      const dt = new Date(y, m, n), iso = LR.iso(dt), past = dt <= today;
      cells += `<button type="button" data-day="${iso}" ${past ? 'disabled' : ''} class="${iso === d.date ? 'sel' : ''} ${dt.getTime() === today.getTime() ? 'today' : ''}" aria-label="${LR.fmtDate(iso, true)}" ${iso === d.date ? 'aria-pressed="true"' : ''}>${n}</button>`;
    }
    const lb = cal.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }), label = lb.charAt(0).toUpperCase() + lb.slice(1);
    return `<div class="cal"><div class="cal-head"><button class="icb" type="button" data-cal="-1" aria-label="Mes anterior" ${cal <= min ? 'disabled' : ''}>${LR.ic('left')}</button><b>${label}</b><button class="icb" type="button" data-cal="1" aria-label="Mes siguiente">${LR.ic('right')}</button></div>
      <div class="cal-grid">${cells}</div>
      <p class="cal-note">${LR.ic('cal')}<span>${LR.PUBLIC ? 'Elige la fecha que te gustaría. El equipo de La Regina te confirma la disponibilidad.' : 'Elige la fecha que te gustaría. Todavía no mostramos disponibilidad en línea: el equipo de La Regina la confirma contigo.'}</span></p></div>`;
  }

  function stepHTML() {
    if (step === 0) return `<div class="types">${TYPES.map(([n, s], i) => `<button type="button" class="type" data-type="${n}" ${pressed(d.type === n)}><small>${pad(i + 1)}</small><span><b>${n}</b><span>${s}</span></span></button>`).join('')}</div>${err('type')}`;
    if (step === 1) return `${calendar()}${err('date')}
      <div class="field${bad('slot')}"><span>Horario aproximado</span><div class="chips">${SLOTS.map(s => `<button type="button" class="chip" data-slot="${s}" ${pressed(d.slot === s)}>${s}</button>`).join('')}</div>${err('slot')}</div>
      <label class="field"><span>Fecha alternativa (opcional)</span><input type="date" id="q-alt" value="${esc(d.alt)}" min="${LR.iso(new Date(Date.now() + 864e5))}"></label>`;
    if (step === 2) {
      if (!d.guests) d.guests = 100;
      return `<div class="field${bad('guests')}"><span>Número estimado de invitados</span><div class="stepper"><button type="button" data-g="-10" aria-label="Menos 10">−</button><input class="inp" id="q-guests" type="number" inputmode="numeric" min="1" value="${d.guests}" aria-label="Invitados"><button type="button" data-g="10" aria-label="Más 10">+</button></div>${err('guests')}</div>
      <div class="field${bad('space')}"><span>Espacio de interés</span><div class="spc-grid">${SPACES.map(([n, ph, s]) => `<button type="button" class="spc" data-space="${n}" ${pressed(d.space === n)}>${ph ? `<img loading="lazy" src="${LR.photo(ph, 600, 450)}" alt="">` : `<span class="spc-ph" aria-hidden="true">${n === 'Azul Terraza' ? '<svg><use href="#lr-mono"/></svg>' : LR.ic('info')}</span>`}<span><b>${n}</b><small>${s}${n === 'Azul Terraza' && !LR.PUBLIC ? ' · sin fotografías publicadas' : ''}</small></span></button>`).join('')}</div>${err('space')}</div>
      <p class="small">${LR.PUBLIC ? 'El equipo de La Regina te ayuda a elegir el espacio según tu número de invitados.' : 'Capacidades por espacio: pendientes de confirmar con La Regina.'}</p>`;
    }
    if (step === 3) return `<div class="field"><span>Servicios de interés</span><div class="chips">${SERVICES.map(s => `<button type="button" class="chip" data-svc="${s}" ${pressed(d.services.includes(s))}>${s}</button>`).join('')}</div></div>
      <label class="field"><span>Presupuesto aproximado en pesos (opcional)</span><input id="q-budget" type="number" inputmode="numeric" min="0" step="1000" value="${esc(d.budget)}" placeholder="Ej. 150000"></label>`;
    if (step === 4) return `<label class="field${bad('name')}"><span>Nombre completo</span><input id="q-name" autocomplete="name" value="${esc(d.name)}">${err('name')}</label>
      <div class="row2"><label class="field${bad('phone')}"><span>Teléfono (10 dígitos)</span><input id="q-phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(d.phone)}">${err('phone')}</label>
      <label class="field${bad('email')}"><span>Correo electrónico (opcional)</span><input id="q-email" type="email" autocomplete="email" value="${esc(d.email)}">${err('email')}</label></div>
      <div class="field"><span>¿Por dónde prefieres que te respondan?</span><div class="chips">${['WhatsApp', 'Llamada', 'Correo'].map(s => `<button type="button" class="chip" data-pref="${s}" ${pressed(d.pref === s)}>${s}</button>`).join('')}</div></div>
      <label class="field"><span>Comentarios (opcional)</span><textarea id="q-notes" placeholder="Temática, horario de ceremonia, dudas…">${esc(d.notes)}</textarea></label>
      ${LR.PUBLIC ? `<p class="note-data">${LR.ic('lock')}<span>Este formulario no envía tus datos a ningún servidor. Al final se abre WhatsApp con tu solicitud y tú decides enviarla. Ahí mismo puedes mandar fotos de inspiración.</span></p>` : `<div class="field"><span>Referencias o fotos de inspiración (opcional)</span><label class="btn sm line" style="justify-self:start">${LR.ic('img')} Adjuntar imágenes<input type="file" id="q-files" accept="image/*" multiple hidden></label>
      <div class="thumbs">${files.map((f, i) => `<figure><img src="${f.url}" alt="Referencia ${i + 1}"><button type="button" data-rmf="${i}" aria-label="Quitar">${LR.ic('x')}</button></figure>`).join('')}</div></div>
      <label class="check"><input type="checkbox" id="q-priv" ${d.privacy ? 'checked' : ''}><span>Acepto el aviso de privacidad de La Regina <span class="small">(documento pendiente de La Regina)</span></span></label>${err('privacy')}`}`;
    const rows = [[0, 'Evento', d.type], [1, 'Fecha', d.date ? LR.fmtDate(d.date, true) + (d.slot ? ' · ' + d.slot : '') : ''], [1, 'Alternativa', d.alt ? LR.fmtDate(d.alt) : 'Sin fecha alternativa'], [2, 'Invitados', d.guests + ' aprox.'], [2, 'Espacio', d.space], [3, 'Servicios', d.services.join(', ') || 'Sin especificar'], [3, 'Presupuesto', LR.money(d.budget) || 'Sin especificar'], [4, 'Contacto', `${d.name} · ${d.phone}${d.email ? ' · ' + d.email : ''}`], [4, 'Respuesta por', d.pref], [4, 'Comentarios', d.notes || '—']];
    return `<dl class="q-rev">${rows.map(([s, k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd><button type="button" data-edit="${s}">Editar</button></div>`).join('')}</dl>
      <div class="alert mt-s">${LR.ic('cal')}<span><b>Es una solicitud, no una reservación.</b> La fecha queda apartada solo cuando el equipo de La Regina la confirma con sus condiciones de apartado.</span></div>`;
  }

  function validate() {
    errs = {};
    if (step === 0 && !d.type) errs.type = 'Elige un tipo de evento para continuar.';
    if (step === 1) { if (!d.date) errs.date = 'Elige una fecha en el calendario.'; if (!d.slot) errs.slot = 'Elige un horario aproximado.'; }
    if (step === 2) { if (!(d.guests >= 1)) errs.guests = 'Escribe un número de invitados.'; if (!d.space) errs.space = 'Elige una opción.'; }
    if (step === 4) {
      if (d.name.trim().length < 3) errs.name = 'Escribe tu nombre.';
      if (d.phone.replace(/\D/g, '').length !== 10) errs.phone = 'El teléfono debe tener 10 dígitos.';
      if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) errs.email = 'Revisa el correo.';
      if (!LR.PUBLIC && !d.privacy) errs.privacy = 'Necesitamos tu aceptación para responderte.';
    }
    return !Object.keys(errs).length;
  }

  function summary(q) {
    return [['Evento', q.type], ['Fecha', q.date ? LR.fmtDate(q.date, true) : ''], ['Horario', q.slot], ['Alternativa', q.alt ? LR.fmtDate(q.alt) : ''], ['Invitados', q.guests ? q.guests + ' aprox.' : ''], ['Espacio', q.space], ['Servicios', q.services.join(', ')], ['Presupuesto', LR.money(q.budget)]].filter(r => r[1]);
  }
  function side() {
    const rows = summary(d);
    return `<div class="sum"><h3>Tu solicitud</h3>${rows.length ? `<dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '<p>Aún no eliges nada.</p>'}
      <p class="note">Es una solicitud de cotización, no una reservación. La fecha queda apartada solo cuando La Regina la confirma.</p></div>`;
  }
  const waText = q => LR.PUBLIC
    ? `Hola, La Regina. Me gustaría solicitar una cotización (folio ${q.folio}).\n` + summary(q).map(([k, v]) => `${k}: ${v}`).join('\n') + `\nNombre: ${q.name}\nTeléfono: ${q.phone}` + (q.email ? `\nCorreo: ${q.email}` : '') + `\nPrefiero respuesta por: ${q.pref}` + (q.notes ? `\nComentarios: ${q.notes}` : '')
    : `Hola, La Regina. Envié una solicitud de cotización (folio ${q.folio}).\n` + summary(q).map(([k, v]) => `${k}: ${v}`).join('\n') + `\nNombre: ${q.name}`;

  function doneHTML(q) {
    if (LR.PUBLIC) return `<div class="done-box q-anim"><p class="k">Tu solicitud está lista</p><p class="folio">${q.folio}</p>
      <div class="alert">${LR.ic('chat')}<span><b>Falta un paso: envía el mensaje en WhatsApp.</b> Abrimos WhatsApp con tu solicitud escrita; llega al equipo de La Regina cuando tú la envías. Si no se abrió, usa el botón.</span></div>
      <div class="btns"><a class="btn solid" href="${LR.wa(waText(q))}" target="_blank" rel="noopener">${LR.ic('chat')} Enviar por WhatsApp</a><button class="btn line" type="button" data-act="copy">${LR.ic('copy')} Copiar solicitud</button><button class="tlink" type="button" data-act="new">Nueva solicitud</button></div>
      <p class="small">WhatsApp y llamadas de La Regina: <span class="nw">${LR.CONFIG.phone}</span></p>
      <div class="alert mt-s">${LR.ic('cal')}<span><b>Tu fecha todavía no está apartada.</b> Una solicitud no es una reservación: el equipo de La Regina revisa disponibilidad, te envía tu cotización y la fecha se reserva solo cuando ellos la confirman.</span></div>
      <h3 class="h3 mt">Qué sigue</h3>
      <ol class="next"><li><span><b>Envías tu solicitud</b>Por WhatsApp, con tu folio.</span></li><li><span><b>Revisión de disponibilidad</b>El equipo de La Regina revisa tu fecha.</span></li><li><span><b>Cotización personalizada</b>Según invitados, espacio y servicios.</span></li><li><span><b>Visita al recinto</b>Para conocer los espacios en persona.</span></li><li><span><b>Reservación confirmada</b>Solo con la confirmación de La Regina y sus condiciones de apartado.</span></li></ol></div>`;
    return `<div class="done-box q-anim"><p class="k">Solicitud recibida</p><p class="folio">${q.folio}</p>
      <div class="alert">${LR.ic('cal')}<span><b>Tu fecha todavía no está apartada.</b> Una solicitud no es una reservación: el equipo de La Regina revisa disponibilidad, te envía tu cotización y la fecha se reserva solo cuando ellos la autorizan.</span></div>
      <div class="btns"><a class="btn solid" href="${LR.wa(waText(q))}" target="_blank" rel="noopener">${LR.ic('chat')} Enviar resumen por WhatsApp</a><button class="btn line" type="button" data-act="copy">${LR.ic('copy')} Copiar resumen</button><button class="tlink" type="button" data-act="new">Nueva solicitud</button></div>
      <p class="small">WhatsApp de La Regina: <span class="nw">${LR.CONFIG.phone}</span>${files.length ? ` · ${files.length} imagen(es) de referencia adjunta(s)` : ''}</p>
      <h3 class="h3 mt">Qué sigue</h3>
      <ol class="next"><li><span><b>Confirmación automática</b>Te llega un mensaje con tu folio.</span></li><li><span><b>Revisión de disponibilidad</b>El equipo de La Regina revisa tu fecha.</span></li><li><span><b>Cotización personalizada</b>Según invitados, espacio y servicios.</span></li><li><span><b>Visita al recinto</b>Para conocer los espacios en persona.</span></li><li><span><b>Reservación confirmada</b>Solo con la autorización de La Regina y sus condiciones de apartado.</span></li></ol></div>`;
  }

  function render(anim) {
    const main = LR.$('#qMain');
    if (done) { main.innerHTML = doneHTML(done); LR.$('#qSide').innerHTML = side(); return; }
    const [short, title, sub] = STEPS[step];
    main.innerHTML = `<div class="q-prog"><p class="q-prog-t"><span>Paso <b>${pad(step + 1)}</b> de ${pad(STEPS.length)}</span><span>${short}</span></p><div class="q-bar"><i style="width:${(step + 1) / STEPS.length * 100}%"></i></div>
      <ol class="q-dots">${STEPS.map((s, i) => `<li class="${i === step ? 'on' : i < step ? 'done' : ''}">${i < step ? `<button type="button" data-edit="${i}">${s[0]}</button>` : `<span>${s[0]}</span>`}</li>`).join('')}</ol></div>
      <div class="q-step ${anim ? 'q-anim' + (dir < 0 ? ' back' : '') : ''}"><h2>${title}</h2><p>${sub}</p>${stepHTML()}</div>
      <div class="q-nav"><button class="btn quiet" type="button" data-act="back" ${step === 0 ? 'disabled' : ''}>${LR.ic('left')} Atrás</button><button class="btn solid" type="button" data-act="next">${step === LAST ? (LR.PUBLIC ? 'Enviar por WhatsApp' : 'Enviar solicitud') : 'Continuar'} ${LR.ic('arrow')}</button></div>`;
    LR.$('#qSide').innerHTML = side();
  }
  const toTop = () => { const m = LR.$('#qMain'), y = m.getBoundingClientRect().top; if (y < 80 || y > window.innerHeight * .6) m.scrollIntoView({ block: 'start', behavior: LR.reduced ? 'auto' : 'smooth' }); };

  // ---------- bandeja del personal ----------
  function inbox() {
    const q = LR.state.quotes;
    LR.$('#qInbox').innerHTML = !q.length ? '<p class="empty">Sin solicitudes todavía.</p>' : `<div class="scroll"><table class="tbl stack"><thead><tr><th>Folio</th><th>Recibida</th><th>Evento</th><th>Fecha deseada</th><th>Invitados</th><th>Contacto</th><th>Estado</th></tr></thead><tbody>
      ${q.map((x, i) => `<tr><td data-l="Folio"><b class="nw">${esc(x.folio)}</b>${x.demo ? ' <span class="tag mute">demo</span>' : ''}</td><td data-l="Recibida" class="nw">${new Date(x.ts).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}</td><td data-l="Evento">${esc(x.type)}<br><span class="small">${esc(x.space)}</span></td><td data-l="Fecha deseada" class="nw">${LR.fmtDate(x.date)} · ${esc(x.slot)}</td><td data-l="Invitados" class="num">${x.guests}</td><td data-l="Contacto">${esc(x.name)}<br><span class="small nw">${esc(x.pref)} · ${esc(x.phone)}</span></td>
      <td data-l="Estado"><select data-st="${i}" aria-label="Estado de ${esc(x.folio)}">${STATUS.map(s => `<option ${s === x.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>`;
    const l = q[0] || {}, v = s => `<var>${esc(s)}</var>`;
    LR.$('#qMsgs').innerHTML = `<div class="msg"><small>Al prospecto, al instante</small><p>Hola ${v((l.name || 'nombre').split(' ')[0])}, recibimos tu solicitud ${v(l.folio || 'folio')} para ${v(l.type || 'evento')} el ${v(l.date ? LR.fmtDate(l.date) : 'fecha')}. Revisaremos disponibilidad y te enviaremos tu cotización. Tu fecha aún no está apartada.</p></div>
      <div class="msg"><small>Al equipo de La Regina</small><p>Nueva solicitud ${v(l.folio || 'folio')}: ${v(l.type || 'evento')}, ${v(l.date ? LR.fmtDate(l.date) : 'fecha')} (${v(l.slot || 'horario')}), ${v((l.guests || 0) + ' invitados')}, ${v(l.space || 'espacio')}. Contacto: ${v(l.name || 'nombre')}, ${v(l.phone || 'teléfono')}.</p></div>
      <div class="msg"><small>Al equipo, si nadie responde en 24 h</small><p>La solicitud ${v(l.folio || 'folio')} de ${v(l.name || 'nombre')} lleva 24 horas sin respuesta.</p></div>`;
  }

  function sync() {
    const g = id => { const el = document.getElementById(id); return el ? el.value : null; };
    if (step === 1 && g('q-alt') !== null) d.alt = g('q-alt');
    if (step === 2 && g('q-guests') !== null) d.guests = parseInt(g('q-guests'), 10) || 0;
    if (step === 3 && g('q-budget') !== null) d.budget = g('q-budget');
    if (step === 4 && g('q-name') !== null) { d.name = g('q-name'); d.phone = g('q-phone'); d.email = g('q-email').trim(); d.notes = g('q-notes'); d.privacy = !!(LR.$('#q-priv') && LR.$('#q-priv').checked); }
  }

  function bind() {
    const main = LR.$('#qMain');
    main.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      sync();
      let anim = false;
      if (b.dataset.type) { d.type = b.dataset.type; delete errs.type; }
      else if (b.dataset.day) { d.date = b.dataset.day; delete errs.date; }
      else if (b.dataset.cal) cal = new Date(cal.getFullYear(), cal.getMonth() + Number(b.dataset.cal), 1);
      else if (b.dataset.slot) { d.slot = b.dataset.slot; delete errs.slot; }
      else if (b.dataset.space) { d.space = b.dataset.space; delete errs.space; }
      else if (b.dataset.pref) d.pref = b.dataset.pref;
      else if (b.dataset.svc) { const s = b.dataset.svc; d.services = d.services.includes(s) ? d.services.filter(x => x !== s) : d.services.concat(s); }
      else if (b.dataset.g) d.guests = Math.max(1, (d.guests || 0) + Number(b.dataset.g));
      else if (b.dataset.rmf) files.splice(Number(b.dataset.rmf), 1);
      else if (b.dataset.edit) { dir = -1; step = Number(b.dataset.edit); errs = {}; anim = true; }
      else if (b.dataset.act === 'back') { dir = -1; step = Math.max(0, step - 1); errs = {}; anim = true; }
      else if (b.dataset.act === 'next') {
        if (!validate()) { render(); const f = main.querySelector('.err'); if (f) f.scrollIntoView({ block: 'center', behavior: LR.reduced ? 'auto' : 'smooth' }); return; }
        if (step < LAST) { dir = 1; step++; anim = true; } else { submit(); return; }
      }
      else if (b.dataset.act === 'copy') { LR.copy(waText(done), 'Resumen copiado'); return; }
      else if (b.dataset.act === 'new') { done = null; d = blank(); files = []; step = 0; dir = 1; anim = true; }
      else return;
      keep(); render(anim);
      if (anim) toTop();
    });
    main.addEventListener('input', e => {
      if (e.target.id === 'q-guests' || e.target.id === 'q-budget') { sync(); keep(); LR.$('#qSide').innerHTML = side(); }
    });
    main.addEventListener('change', e => {
      if (e.target.id === 'q-files') {
        Array.from(e.target.files).slice(0, 6 - files.length).forEach(f => files.push({ name: f.name, url: URL.createObjectURL(f) }));
        sync(); render();
      } else if (e.target.id === 'q-alt') { sync(); keep(); LR.$('#qSide').innerHTML = side(); }
    });
  }

  function submit() {
    const now = new Date(), rnd = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
    const folio = `LR-${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${rnd}`;
    done = Object.assign({}, d, { folio, ts: Date.now(), status: 'Nueva', files: files.length, phone: d.phone.replace(/\D/g, '').replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3') });
    LR.state.quotes.unshift(done); LR.state.qdraft = null;
    LR.changed('quotes'); render(); toTop();
    // Sitio público: se abre WhatsApp con la solicitud (mismo clic del usuario, así no lo bloquea el navegador)
    if (LR.PUBLIC) { try { window.open(LR.wa(waText(done)), '_blank', 'noopener'); } catch (e) { /* queda el botón */ } }
  }

  let bound = false, bBound = false;
  LR.mod.cotizar = {
    show() {
      if (!bound) { bind(); bound = true; }
      const p = LR.ui.qPreset;
      if (p) {
        LR.ui.qPreset = null; done = null; errs = {}; step = 0; dir = 1;
        d.type = p.type || d.type; if (p.space) d.space = p.space; keep();
        LR.toast('Elegiste: ' + [p.type, p.space].filter(Boolean).join(' · '));
      }
      render(true);
    }
  };
  LR.mod.bandeja = {
    show() {
      if (!bBound) {
        bBound = true;
        LR.$('#qInbox').addEventListener('change', e => {
          const s = e.target.dataset.st; if (s == null) return;
          LR.state.quotes[s].status = e.target.value; LR.changed('quotes');
          LR.toast(e.target.value === 'Confirmada por La Regina' ? 'Fecha confirmada por el equipo de La Regina' : 'Estado actualizado');
        });
      }
      inbox();
    }
  };
})();
