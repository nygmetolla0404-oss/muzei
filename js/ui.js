// ===== ТІРІ МУЗЕЙ · интерфейс: билет кассасы, лифт, экспонат карточкасы, билет пен мөрлер =====
(function () {
  const { $, $$, el, Store, Voice, Sfx, W, D } = TM;
  const UI = TM.UI = { started: false, introSeen: {} };
  window.addEventListener('error', e => { const b = $('#err'); if (b && TM.params.has('debug')) b.textContent += e.message + ' @' + String(e.filename).split('/').pop() + ':' + e.lineno + '\n'; });

  // ---------- сызықтық белгішелер ----------
  const P = {
    dombyra: '<path d="M9 14.5c-2.8 0-5 2-5 4.3S6 22 9 22s5-1 5-3.2-2.2-4.3-5-4.3z"/><path d="M11.5 15.5 19 4.5M17.6 3.6l2.8 1.9M9 18.2v.01"/>',
    voice: '<path d="M4 9.5h3l4-3.5v12l-4-3.5H4z"/><path d="M14.5 9a4 4 0 0 1 0 6M17 6.5a7.5 7.5 0 0 1 0 11"/>',
    lift: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 3v18M8.5 10l-1.2 1.6h2.4zM15.5 13.6l-1.2-1.6h2.4z"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5V19.500"/>',
    carpet: '<path d="M3 9l9-3 9 3-9 3z"/><path d="M3 9v3l9 3 9-3V9M6 14.5v2M10 16v2M14 16v2M18 14.5v2"/>',
    game: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/><path d="M12 12 20 4M17.500 4H20v2.500"/>',
    vr: '<path d="M3 8.5h18v8h-6l-2-2.500h-2l-2 2.500H3z"/><circle cx="8" cy="12.200" r="1.600"/><circle cx="16" cy="12.200" r="1.600"/>',
    ticket: '<path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 1 0-4V6H3z" transform="translate(0 1)"/><path d="M14.500 7.500v2M14.500 12v2M14.500 16v1"/>',
    sound: '<path d="M4 9.500h3l4-3.500v12l-4-3.500H4z"/><path d="M15 9.500a3.500 3.500 0 0 1 0 5"/>',
    mute: '<path d="M4 9.500h3l4-3.500v12l-4-3.500H4zM15 9.500l5 5M20 9.500l-5 5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.600 2.600 0 1 1 3.700 2.400c-.8.400-1.200 1-1.200 1.900M12 16.800v.01"/>',
    exit: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>', chev: '<path d="M7 10l5 5 5-5"/>', up: '<path d="M6 14l6-6 6 6"/>', down: '<path d="M6 10l6 6 6-6"/>',
    prev: '<path d="M14 6l-6 6 6 6"/>', next: '<path d="M10 6l6 6-6 6"/>', eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
    quiz: '<path d="M5 4h14v12H10l-5 4z"/><path d="M10 8.500a2 2 0 1 1 2.800 1.800c-.5.300-.8.700-.8 1.200M12 13.500v.01"/>',
    hand: '<path d="M8 12V6a1.300 1.300 0 0 1 2.600 0v5M10.600 10V4.800a1.300 1.300 0 0 1 2.600 0V10M13.200 10V5.800a1.300 1.300 0 0 1 2.600 0V11M15.800 11V8a1.300 1.300 0 0 1 2.600 0v6c0 4-2.500 6.500-6 6.500-3 0-4.300-1.500-5.600-4L5 13.500c-.6-1.200 1-2.300 2-1.200L8 13.500"/>',
    check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.800L12 16.900l-5.200 2.700 1-5.800L3.500 9.700l5.900-.8z"/>', play: '<path d="M8 5.500v13l10-6.500z"/>', stop: '<rect x="7" y="7" width="10" height="10" rx="1.500"/>'
  };
  TM.icon = n => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${(P[n] || '').replace(/(\d)00\b/g, '$1')}</svg>`;
  UI.icons = root => (root || document).querySelectorAll('[data-ico]').forEach(e => { if (!e.dataset.done) { e.insertAdjacentHTML('afterbegin', TM.icon(e.dataset.ico)); e.dataset.done = 1; } });

  // ---------- кейіпкер суреті (кассадағы таңдау) ----------
  function drawHero(cv, girl) {
    const x = cv.getContext('2d'), Wd = cv.width; x.clearRect(0, 0, Wd, cv.height); const cx = Wd / 2;
    x.fillStyle = girl ? '#f4f0ea' : '#14507a'; x.beginPath(); x.moveTo(cx - 36, 200); x.quadraticCurveTo(cx - 40, 118, cx, 112); x.quadraticCurveTo(cx + 40, 118, cx + 36, 200); x.fill();
    if (girl) { x.fillStyle = '#a8232a'; x.beginPath(); x.moveTo(cx - 30, 200); x.quadraticCurveTo(cx - 34, 122, cx, 116); x.quadraticCurveTo(cx + 34, 122, cx + 30, 200); x.lineTo(cx + 10, 200); x.lineTo(cx, 140); x.lineTo(cx - 10, 200); x.fill(); }
    x.strokeStyle = '#e0b04a'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx, 118); x.lineTo(cx, 200); x.stroke();
    x.fillStyle = '#1c120c'; x.beginPath(); x.arc(cx, 74, 39, 0, 7); x.fill(); if (girl) { [[-1], [1]].forEach(([s]) => { x.beginPath(); x.ellipse(cx + s * 40, 120, 8, 44, s * .08, 0, 7); x.fill(); }); }
    x.fillStyle = '#f0c39a'; x.beginPath(); x.ellipse(cx, 80, 33, 36, 0, 0, 7); x.fill();
    x.fillStyle = '#2a1a10'; [[-13], [13]].forEach(([d]) => { x.beginPath(); x.arc(cx + d, 80, 4.6, 0, 7); x.fill(); }); x.strokeStyle = '#b5524a'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.arc(cx, 90, 11, .25, Math.PI - .25); x.stroke();
    x.fillStyle = 'rgba(235,120,110,.4)'; [[-23], [23]].forEach(([d]) => { x.beginPath(); x.arc(cx + d, 92, 6, 0, 7); x.fill(); });
    if (girl) { x.fillStyle = '#a8232a'; TM.rr(x, cx - 30, 30, 60, 26, 10); x.fill(); x.fillStyle = '#f2c14e'; x.fillRect(cx - 30, 48, 60, 5); x.fillStyle = '#fff'; for (let i = -2; i <= 2; i++) { x.beginPath(); x.ellipse(cx + i * 5, 16, 3.5, 15, i * .2, 0, 7); x.fill(); } }
    else { x.fillStyle = '#14507a'; x.beginPath(); x.arc(cx, 46, 34, Math.PI, 0); x.fill(); x.fillStyle = '#5a3a22'; TM.rr(x, cx - 40, 40, 80, 18, 9); x.fill(); x.fillStyle = '#f2c14e'; x.beginPath(); x.arc(cx, 12, 5, 0, 7); x.fill(); }
  }

  // ---------- жазба жолағы (гидтің сөзі) ----------
  UI.sub = function (text) { const s = $('#sub'); if (!text) { s.hidden = true; return; } $('#subTx').textContent = text; s.hidden = false; };
  UI.guide = function (key) { W.speak = null; UI.sub(Voice.text(key)); Voice.play(key, { onend: () => { setTimeout(() => { if (Voice.key === key && !Voice.playing) UI.sub(null); }, 1200); } }); };

  // ---------- бастау ----------
  UI.boot = function () {
    UI.icons(); drawHero($('#pvGirl'), true); drawHero($('#pvBoy'), false);
    W.init($('#c3d')); W.setHero('girl'); W.go('out'); W.frozen = true; W.hideHero = true; W.hideMarks = true;
    // титул кезіндегі камера: ғимаратты баяу айналу
    const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
    W.hooks.frame = (dt, t) => { if (UI.started) return; const a = Math.sin(t * .09) * .6 + .2, R = 205, wide = window.innerWidth > 900; v1.set(Math.sin(a) * R, 46 + Math.sin(t * .13) * 10, Math.cos(a) * R); v2.set(wide ? -22 : 0, wide ? 70 : 82, 0); if (!W.camOv) { W.camOv = { pos: v1.clone(), target: v2.clone(), k: 2 }; W.camera.position.copy(v1); } W.camOv.pos.copy(v1); W.camOv.target.copy(v2); };
    W.hooks.prompt = it => { const p = $('#prompt'); if (!it || !UI.started) { p.hidden = true; return; } $('#promptTx').textContent = it.label || 'Қарау'; p.hidden = false; };
    W.hooks.enter = id => UI.place(id);
    W.hooks.mount = on => { $('#bCarpet').classList.toggle('on', on); $('#updown').hidden = !on; $('#bCarpet').lastElementChild.textContent = on ? 'Кілемнен түсу' : 'Кілем'; };
    W.hooks.keyF = () => $('#bCarpet').click();
    $('#prompt').onclick = () => { if (W.near) W.near.act(W.near); };
    // касса
    let hero = 'girl'; $$('.hero').forEach(b => b.onclick = () => { $$('.hero').forEach(k => k.classList.remove('on')); b.classList.add('on'); hero = b.dataset.hero; Sfx.click(); });
    $('#kassa').onsubmit = e => { e.preventDefault(); const n = $('#fName').value.trim(); if (!n) return; Store.create(n, $('#fCls').value.trim(), hero); UI.start(); };
    renderSaved();
    // құралдар
    $('#bTicket').onclick = () => UI.ticket(); $('#bHelp').onclick = () => UI.help();
    $('#bSound').onclick = () => { Voice.muted = !Voice.muted; if (Voice.muted) Voice.stop(); if (Sfx.out) Sfx.out.gain.value = Voice.muted ? 0 : .9; const b = $('#bSound'); b.firstElementChild.innerHTML = TM.icon(Voice.muted ? 'mute' : 'sound'); b.classList.toggle('off', Voice.muted); };
    $('#bHome').onclick = () => { Voice.stop(); UI.closeCard(); UI.started = false; W.camOv = null; W.go('out'); W.frozen = true; W.hideHero = true; W.hideMarks = true; W.fp = false; $('#hud').hidden = true; $('#title').hidden = false; renderSaved(); };
    $('#bCarpet').onclick = () => { if (W.cur !== 'out' && !W.fly) { TM.toast('Кілем залда да ұшады — бірақ аласа ғана!'); } W.mount(!W.fly); if (W.fly) UI.guide('g_carpet'); };
    $('#bView').onclick = () => { W.fp = !W.fp; $('#bView').classList.toggle('on', W.fp); $('#bView').lastElementChild.textContent = W.fp ? 'Сырттан қарау' : 'Көзбен қарау'; W.snap = 2; };
    const hold = (b, v) => { const on = e => { e.preventDefault(); W.vert.v = v; }, off = () => { W.vert.v = 0; }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); };
    hold($('#bUp'), 1); hold($('#bDown'), -1);
    $('#liftToggle').onclick = () => $('#lift').classList.toggle('shut');
    $('#cardX').onclick = () => UI.closeCard(); $('#subX').onclick = () => { UI.sub(null); if (!W.speak) Voice.stop(); };
    $('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal') UI.closeModal(); });
    window.addEventListener('keydown', e => { if (e.code === 'Escape') { UI.closeModal(); UI.closeCard(); } });
    buildLift(); joystick();
    Voice.listeners.push(st => { const live = Voice.playing && W.speak; $('#cLive').classList.toggle('on', !!live); $('#cPlayTx').textContent = live ? 'Тоқтату' : 'Сөйлет'; $('#cPlay').firstElementChild.innerHTML = TM.icon(live ? 'stop' : 'voice'); });
    if (window.innerWidth < 900) $('#lift').classList.add('shut');
    // сынақ режимі: ?test=h3 немесе ?test=out
    const tst = TM.params.get('test'); if (tst) { document.body.classList.add('notrans'); if (!Store.cur()) Store.create('Сынақ', '7', TM.params.get('hero') || 'girl'); UI.start(true); if (tst !== 'out') W.go(tst); const p = TM.params.get('p'); if (p) { const a = p.split(',').map(Number); W.player.pos.set(a[0], 0, a[1]); } const c = TM.params.get('c'); if (c) { const a = c.split(',').map(Number); W.cam.yaw = W.cam.tyaw = a[0]; W.cam.pitch = a[1]; W.cam.dist = a[2]; } W.snap = 3; const ac = TM.params.get('act'); if (ac) setTimeout(() => { try { (new Function('TM', ac))(TM); } catch (er) { $('#err').textContent += er.message; } }, 400); }
  };
  function renderSaved() {
    const box = $('#saved'), ps = Store.d.profiles; box.innerHTML = ''; box.hidden = !ps.length; if (!ps.length) return;
    box.append(el('span', { class: 'lbl' }, 'Бұрын келгендер — жалғастыру:'));
    ps.slice(-4).reverse().forEach(p => { const b = el('button', { type: 'button', class: 'sv' }, el('b', null, p.name), el('i', null, (p.cls ? p.cls + ' · ' : '') + p.score + ' ұпай · ' + Object.keys(p.stamps).length + '/10 мөр')); b.onclick = () => { Store.select(p.id); UI.start(); }; box.append(b); });
  }
  UI.start = function (silent) {
    const p = Store.cur(); if (!p) return; Sfx.init(); UI.started = true; $('#title').hidden = true; $('#hud').hidden = false;
    W.hideHero = false; W.hideMarks = false; W.frozen = false; W.camOv = null; W.setHero(p.hero); W.go('out'); W.refreshMarks(); UI.score(); if (!silent) { Sfx.ok(); UI.guide('g_welcome'); }
  };
  UI.score = function () { const p = Store.cur(); if (!p) return; $('#tName').textContent = p.name.split(' ')[0]; $('#tScore').textContent = p.score + ' ұпай · ' + Object.keys(p.stamps).length + '/10 мөр'; $$('#liftList .fl').forEach(b => b.classList.toggle('stamped', !!p.stamps[b.dataset.id])); };

  // ---------- лифт ----------
  function buildLift() {
    const list = $('#liftList'); list.innerHTML = '';
    D.floors.slice().reverse().forEach(f => { const b = el('button', { class: 'fl', 'data-id': f.id }, el('span', { class: 'num' }, f.n), el('span', { class: 'nm' }, el('b', null, f.name), el('i', null, f.sub)), el('span', { class: 'st', html: TM.icon('check') })); b.onclick = () => UI.goFloor(f.id); list.append(b); });
    const o = el('button', { class: 'fl out', 'data-id': 'out' }, el('span', { class: 'num', html: TM.icon('exit') }), el('span', { class: 'nm' }, el('b', null, 'Сыртқа шығу'), el('i', null, 'Алаң · ұшатын кілем'))); o.onclick = () => UI.goFloor('out'); list.append(o);
  }
  UI.liftPanel = function () { const l = $('#lift'); l.classList.remove('shut'); l.classList.remove('pulse'); void l.offsetWidth; l.classList.add('pulse'); Sfx.ding(); };
  UI.place = function (id) {
    const f = D.floors.find(k => k.id === id); $('#plName').textContent = f ? f.name : 'Музей алаңы'; $('#plPart').textContent = f ? (f.n + '-қабат · домбыраның ' + (f.part === 'шанақ' ? 'шанағы' : f.part === 'мойын' ? 'мойны' : 'басы')) : 'Сырт';
    $$('#liftList .fl').forEach(b => b.classList.toggle('on', b.dataset.id === id)); $('#bCarpet').hidden = false;
  };
  let busy = false;
  UI.goFloor = function (id, spawn) {
    if (busy || id === W.cur) return; busy = true; UI.closeCard(); UI.closeModal(); Voice.stop(); UI.sub(null); W.frozen = true;
    const f = D.floors.find(k => k.id === id), fx = $('#liftfx'); $('#lfNum').textContent = f ? f.n : '↗'; $('#lfName').textContent = f ? f.name : 'Музей алаңы'; $('#lfPart').textContent = f ? 'домбыраның ' + (f.part === 'шанақ' ? 'шанағы' : f.part === 'мойын' ? 'мойны' : 'басы') : 'сыртқа';
    fx.hidden = false; fx.classList.remove('open'); void fx.offsetWidth; fx.classList.add('shut'); Sfx.lift();
    const quick = document.body.classList.contains('notrans');
    setTimeout(() => { W.go(id, spawn || (id === 'out' ? 'door' : null)); setTimeout(() => { fx.classList.remove('shut'); fx.classList.add('open'); Sfx.ding(); setTimeout(() => { fx.hidden = true; busy = false; W.frozen = false; if (f && !UI.introSeen[id]) { UI.introSeen[id] = 1; UI.guide(id); } else if (id === 'out' && !UI.introSeen.out) { UI.introSeen.out = 1; UI.guide('g_out'); } }, quick ? 10 : 650); }, quick ? 10 : 750); }, quick ? 10 : 700);
  };
  UI.enterMuseum = () => UI.goFloor('h0', 'door');
  UI.exitMuseum = () => UI.goFloor('out', 'door');

  // ---------- экспонат карточкасы ----------
  let cur = null;
  function openCard(o) {
    cur = o; const c = $('#card'); $('#cTitle').textContent = o.t; $('#cTag').textContent = o.tag || ''; $('#cText').textContent = Voice.text(o.say);
    const ph = $('#cPhotos'); ph.innerHTML = ''; (o.ph || []).filter(Boolean).forEach(n => { const im = el('img', { src: 'assets/img/' + n + '.jpg', alt: o.t, loading: 'lazy' }); im.onerror = () => im.remove(); im.onclick = () => UI.zoom(im.src, o.t); ph.append(im); });
    $('#cQuiz').hidden = true; $('#cQuiz').innerHTML = ''; $('#cQuizBtn').hidden = !o.q; $('#cQuizBtn').classList.toggle('done', !!(o.id && Store.has('quiz', o.id)));
    c.hidden = false; c.scrollTop = 0; speak();
  }
  function speak() {
    const o = cur; if (!o) return; W.speak = o.it || null; UI.sub(null);
    Voice.play(o.say, { onend: () => { if (Store.mark('seen', o.id, 10)) { Sfx.ding(); TM.toast('+10 ұпай · «' + o.t + '» тыңдалды', 'ok'); } W.markSeen(o.it); UI.score(); UI.checkStamp(); } });
  }
  UI.exhibit = function (id, it) { const d = D.ex[id]; if (!d) return; Sfx.click(); openCard({ id, it, t: d.t, tag: d.tag, ph: d.ph, say: id, q: d.q ? d : null }); };
  UI.achievement = function (a, it) { Sfx.click(); openCard({ id: a.id, it, t: a.t, tag: a.year + ' жыл · ' + (D.ach.indexOf(a) + 1) + '/35', ph: [a.ph], say: a.id, q: null }); };
  UI.closeCard = function () { if ($('#card').hidden) return; $('#card').hidden = true; if (W.speak) { Voice.stop(); W.speak = null; } cur = null; };
  $('#cPlay').onclick = () => { if (Voice.playing && W.speak) Voice.stop(); else speak(); };
  $('#cQuizBtn').onclick = () => { const o = cur; if (!o || !o.q) return; const box = $('#cQuiz'); box.hidden = false; box.innerHTML = ''; box.append(el('p', { class: 'qq' }, o.q.q)); o.q.o.forEach((a, i) => { const b = el('button', { class: 'opt' }, el('span', null, 'ABC'[i]), a); b.onclick = () => { if (i === o.q.a) { b.classList.add('ok'); box.querySelectorAll('.opt').forEach(k => k.disabled = true); Sfx.ok(); if (Store.mark('quiz', o.id, 15)) TM.toast('+15 ұпай · дұрыс жауап!', 'ok'); $('#cQuizBtn').classList.add('done'); UI.score(); } else { b.classList.add('bad'); b.disabled = true; Sfx.bad(); } }; box.append(b); }); box.scrollIntoView({ block: 'nearest' }); };
  UI.zoom = function (src, cap) { UI.modal(el('div', { class: 'zoom' }, el('img', { src }), el('p', null, cap))); };

  // ---------- мөрлер ----------
  UI.hallDone = function (h) { const p = Store.cur(), n = D.need[h]; if (!p || !n) return [0, 1]; if (n.ids) return [n.ids.filter(i => p.seen[i]).length, n.n]; if (n.games) return [Object.keys(p.games).filter(k => /^(altybakan|sadaq|asyq)$/.test(k)).length, n.games]; if (n.books) return [Object.keys(p.games).filter(k => /^b\d/.test(k)).length, n.books]; if (n.vr) return [p.games.vr ? 1 : 0, 1]; return [0, 1]; };
  UI.checkStamp = function () {
    const p = Store.cur(); if (!p) return; let got = false;
    for (const h in D.need) { const [a, b] = UI.hallDone(h); if (a >= b && !p.stamps[h]) { Store.mark('stamps', h, 50); got = h; } }
    if (got) { const f = D.floors.find(k => k.id === got); Sfx.stamp(); TM.toast('Мөр басылды: «' + f.name + '» · +50 ұпай', 'gold'); UI.score(); if (Object.keys(p.stamps).length >= 10) setTimeout(() => { UI.guide('g_all'); UI.ticket(); }, 900); else if (!Voice.playing) UI.guide('g_stamp'); }
  };

  // ---------- терезелер ----------
  UI.modal = function (node, cls) { const b = $('#mbox'); b.className = 'mbox ' + (cls || ''); b.innerHTML = ''; const x = el('button', { class: 'x', 'aria-label': 'Жабу', html: TM.icon('x') }); x.onclick = UI.closeModal; b.append(x, node); $('#modal').hidden = false; W.frozen = true; };
  UI.closeModal = function () { if ($('#modal').hidden) return; $('#modal').hidden = true; if (UI.started && !UI.lock) W.frozen = false; };
  UI.ticket = function () {
    const p = Store.cur(); if (!p) return; const all = Object.keys(p.stamps).length >= 10;
    const stamps = el('div', { class: 'stamps' }, D.floors.map(f => { const [a, b] = UI.hallDone(f.id), ok = !!p.stamps[f.id]; return el('div', { class: 'stamp' + (ok ? ' ok' : '') }, el('span', { class: 'ring' }, ok ? el('span', { html: TM.icon('check') }) : f.n), el('b', null, f.name), el('i', null, ok ? 'мөр басылды' : Math.min(a, b) + ' / ' + b)); }));
    const node = el('div', { class: 'tk' },
      el('div', { class: 'tk-main' }, el('p', { class: 'eyebrow' }, 'Тірі музей · кіру билеті № ' + p.no), el('h2', null, p.name), el('p', { class: 'tk-sub' }, (p.cls ? p.cls + ' сынып · ' : '') + 'Тәуелсіздікке 35 жыл'),
        el('div', { class: 'tk-stats' }, el('div', null, el('b', null, String(p.score)), el('i', null, 'ұпай')), el('div', null, el('b', null, Object.keys(p.seen).length + ''), el('i', null, 'экспонат тыңдалды')), el('div', null, el('b', null, Object.keys(p.quiz).length + ''), el('i', null, 'дұрыс жауап')), el('div', null, el('b', null, Object.keys(p.stamps).length + '/10'), el('i', null, 'мөр'))),
        stamps, all ? el('div', { class: 'cert' }, el('span', { html: TM.icon('star') }), el('div', null, el('b', null, '«Адал азамат — музей білгірі» атағы берілді!'), el('i', null, 'Сен барлық он қабатты аралап шықтың.'))) : el('p', { class: 'note' }, 'Әр қабаттағы экспонаттарды тыңдап, тапсырмаларды орындасаң — билетке мөр басылады.')),
      el('div', { class: 'tk-stub' }, el('span', null, 'ТІРІ МУЗЕЙ'), el('div', { class: 'bars' }), el('span', null, '1991–2026')));
    UI.modal(node, 'wide');
  };
  UI.help = function () {
    const rows = [['W A S D / ← ↑ ↓ →', 'Жүру (телефонда — сол жақтағы джойстик)'], ['Тінтуірмен сүйреу', 'Камераны айналдыру · дөңгелекше — жақындату'], ['E немесе экспонатты басу', 'Экспонатты «сөйлету», есікке кіру, ойынды бастау'], ['F немесе «Кілем»', 'Ұшатын кілемге міну / түсу'], ['Бос орын / C', 'Кілеммен жоғары / төмен ұшу'], ['«Лифт · қабаттар»', 'Кез келген қабатқа бірден көтерілу'], ['«Көзбен қарау»', 'Бірінші жақтан қарау режимі']];
    UI.modal(el('div', { class: 'help' }, el('p', { class: 'eyebrow' }, 'Көмек'), el('h2', null, 'Музейде қалай жүруге болады?'), el('div', { class: 'keys' }, rows.map(r => el('div', null, el('b', null, r[0]), el('span', null, r[1])))), el('p', { class: 'note' }, 'Экспонаттың үстіндегі дыбыс белгісі — «мені тыңда» дегенді білдіреді. Тыңдап болған соң ол жасыл белгіге айналады.'), el('button', { class: 'btn ghost', onclick: () => UI.credits() }, 'Суреттердің дереккөздері')));
  };
  UI.credits = function () {
    const rows = (window.CREDITS || []).map(c => el('div', null, el('b', null, c[0]), el('span', null, [c[1], c[2]].filter(Boolean).join(' · ') + ' · Wikimedia Commons')));
    UI.modal(el('div', { class: 'help credits' }, el('p', { class: 'eyebrow' }, 'Дереккөздер'), el('h2', null, 'Суреттердің авторлары мен лицензиялары'), el('p', { class: 'note' }, 'Музейдегі фотосуреттер Wikimedia Commons ашық қорынан алынды. Дыбыстар — қазақ тіліндегі нейрондық дауыстар (Айгүл, Дәулет). 3D модельдер мен өрнектер осы жоба үшін арнайы жасалды.'), el('div', { class: 'keys' }, rows)));
  };
  // бірнеше сұрақтан тұратын тест
  UI.quizSet = function (list, title, key) {
    let i = 0, score = 0; const box = el('div', { class: 'qs' });
    const show = () => { box.innerHTML = ''; if (i >= list.length) { box.append(el('p', { class: 'eyebrow' }, title), el('h2', null, score + ' / ' + list.length + ' дұрыс жауап'), el('p', { class: 'note' }, score === list.length ? 'Тамаша! Барлық сұраққа дұрыс жауап бердің.' : 'Жақсы! Экспонаттарды тағы бір тыңдап, қайта байқап көр.')); if (score >= list.length - 1 && Store.mark('quiz', 'set_' + key, 30)) { TM.toast('+30 ұпай', 'ok'); UI.score(); } return; }
      const q = list[i]; box.append(el('p', { class: 'eyebrow' }, title + ' · ' + (i + 1) + '/' + list.length), el('h2', null, q.q)); q.o.forEach((a, k) => { const b = el('button', { class: 'opt' }, el('span', null, 'ABC'[k]), a); b.onclick = () => { box.querySelectorAll('.opt').forEach(z => z.disabled = true); if (k === q.a) { b.classList.add('ok'); score++; Sfx.ok(); } else { b.classList.add('bad'); box.querySelectorAll('.opt')[q.a].classList.add('ok'); Sfx.bad(); } setTimeout(() => { i++; show(); }, 1100); }; box.append(b); }); };
    show(); UI.modal(box);
  };

  // ---------- джойстик ----------
  function joystick() {
    const j = $('#joy'), k = j.firstElementChild; let id = null, r;
    const mv = e => { const b = j.getBoundingClientRect(), R = b.width / 2; let dx = e.clientX - (b.left + R), dy = e.clientY - (b.top + R); const d = Math.hypot(dx, dy), m = R * .62; if (d > m) { dx *= m / d; dy *= m / d; } k.style.transform = `translate(${dx}px,${dy}px)`; W.joy.x = dx / m; W.joy.y = -dy / m; };
    j.addEventListener('pointerdown', e => { id = e.pointerId; j.setPointerCapture(id); Sfx.init(); mv(e); });
    j.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); });
    const end = e => { if (e.pointerId !== id) return; id = null; k.style.transform = ''; W.joy.x = W.joy.y = 0; }; j.addEventListener('pointerup', end); j.addEventListener('pointercancel', end);
  }
  const go = () => { try { UI.boot(); } catch (e) { const b = $('#err'); if (b) b.textContent += 'boot: ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n'); } };
  if (document.fonts && document.fonts.ready) { let done = false; const once = () => { if (!done) { done = true; go(); } }; document.fonts.ready.then(once); setTimeout(once, 1500); } else go();
})();
