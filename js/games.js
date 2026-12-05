// ===== ТІРІ МУЗЕЙ · ойындар: алтыбақан, садақ ату, асық ату (сұрақ-жауап), домбыра мен қобыз тарту =====
(function () {
  const { $, el, Store, Voice, Sfx, W, D } = TM, T = THREE;
  const Games = TM.Games = {};
  const tweens = []; let hooked = false;
  function tw(d, fn, done) { tweens.push({ t: 0, d, fn, done }); }
  function hook(L) { if (hooked) return; hooked = true; L.ups.push(dt => { for (let i = tweens.length - 1; i >= 0; i--) { const k = tweens[i]; k.t += dt; const p = Math.min(1, k.t / k.d); k.fn(p); if (p >= 1) { tweens.splice(i, 1); if (k.done) k.done(); } } }); }
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const CFG = {
    altybakan: { t: 'Алтыбақан', say: 'e_altybakan', pos: V(-2.6, 3.4, 6.5), tg: V(-9, 2.3, 1) },
    sadaq: { t: 'Садақ ату', say: 'e_sadaq', pos: V(9, 3.1, -3.2), tg: V(9, 2.2, 10.6) },
    asyq: { t: 'Асық ату', say: 'e_asyq', pos: V(0, 3.6, .2), tg: V(0, .2, 6.6) }
  };
  let st = null;
  Games.quiz = function (kind) {
    const L = W.locs.h5, G = L.game, c = CFG[kind]; if (!c || st) return; hook(L);
    st = { kind, qs: shuffle(D.quiz).slice(0, 6), i: 0, score: 0, lock: false }; TM.UI.closeCard(); TM.UI.lock = true; W.frozen = true; W.hideHero = true; W.hideMarks = true; W.focus(c.pos, c.tg, 2.5);
    $('#hud').hidden = true; $('#game').hidden = false; $('#gTitle').textContent = c.t; G.ab.userData.amp = .16;
    W.speak = null; Voice.play(c.say); show();
  };
  function show() {
    const q = st.qs[st.i]; $('#gProg').textContent = (st.i + 1) + ' / ' + st.qs.length + ' · ұпай: ' + st.score; $('#gQ').textContent = q.q; const box = $('#gOpts'); box.innerHTML = '';
    q.o.forEach((a, i) => { const b = el('button', { class: 'opt' }, el('span', null, 'ABC'[i]), a); b.onclick = () => answer(i, b); box.append(b); });
  }
  function answer(i, b) {
    if (st.lock) return; st.lock = true; Voice.stop(); const q = st.qs[st.i], ok = i === q.a, L = W.locs.h5, G = L.game;
    b.classList.add(ok ? 'ok' : 'bad'); if (!ok) $('#gOpts').children[q.a].classList.add('ok'); if (ok) st.score++;
    const fin = () => { ok ? Sfx.ok() : Sfx.bad(); setTimeout(next, 900); };
    if (st.kind === 'altybakan') { const a0 = G.ab.userData.amp, a1 = ok ? Math.min(.95, a0 + .14) : Math.max(.1, a0 - .07); tw(.6, p => { G.ab.userData.amp = TM.lerp(a0, a1, p); }, fin); }
    else if (st.kind === 'sadaq') {
      const from = V(9, 1.9, 1.7), t = G.targets[i], to = V(t.position.x, ok ? 2.1 : 3.9, ok ? 10.42 : 12.2), ar = G.arrow; ar.visible = true; Sfx.whoosh();
      tw(.45, p => { ar.position.lerpVectors(from, to, p); ar.position.y += Math.sin(p * Math.PI) * .5; ar.lookAt(to.x, to.y, to.z + 5); ar.rotateY(Math.PI); }, () => { if (ok) { Sfx.tone(140, .15, 'square', .2); const tg = t.userData.tg; tw(.4, p => { tg.scale.setScalar(1 + Math.sin(p * Math.PI) * .18); }); } else ar.visible = false; fin(); });
    } else {
      const s = G.saqa, a = G.asyqs[i], from = s.userData.home.clone(), to = a.userData.home.clone(); if (!ok) to.lerp(from, .35).x += .5; Sfx.whoosh();
      tw(.4, p => { s.position.lerpVectors(from, to, TM.ease(p)); s.rotation.y = p * 6; }, () => { Sfx.tone(600, .06, 'square', .15); if (ok) { const h = a.userData.home; tw(.5, p => { a.position.set(h.x + (i - 1) * 1.4 * p, .03 + Math.sin(p * Math.PI) * .7, h.z + 3 * p); a.rotation.x = p * 9; }); } fin(); });
    }
  }
  function next() {
    const G = W.locs.h5.game; G.arrow.visible = false; G.saqa.position.copy(G.saqa.userData.home); G.asyqs.forEach(a => { a.position.copy(a.userData.home); a.rotation.set(0, 0, 0); });
    st.i++; st.lock = false; if (st.i < st.qs.length) return show();
    $('#gProg').textContent = 'Ойын аяқталды'; $('#gQ').textContent = st.score + ' / ' + st.qs.length + ' дұрыс жауап! ' + (st.score >= 5 ? 'Жарайсың, нағыз мерген!' : st.score >= 3 ? 'Жақсы нәтиже!' : 'Тағы бір рет байқап көр.');
    const box = $('#gOpts'); box.innerHTML = ''; const k = st.kind; const again = el('button', { class: 'btn' }, 'Қайта ойнау'); again.onclick = () => { st = null; Games.quiz(k); }; const out = el('button', { class: 'btn primary' }, 'Залға оралу'); out.onclick = Games.exit; box.append(again, out);
    if (st.score >= 3 && Store.mark('games', k, 20 + st.score * 5)) TM.toast('+' + (20 + st.score * 5) + ' ұпай', 'ok'); TM.UI.score(); TM.UI.checkStamp();
  }
  Games.exit = function () { if (!st) return; st = null; tweens.length = 0; Voice.stop(); const G = W.locs.h5.game; G.ab.userData.amp = .16; G.arrow.visible = false; $('#game').hidden = true; $('#hud').hidden = false; TM.UI.lock = false; W.frozen = false; W.hideHero = false; W.hideMarks = false; W.focus(null); W.snap = 2; };
  $('#gExit').onclick = () => Games.exit();

  // ---------- ДОМБЫРА ----------
  const NAMES = ['ре', 'ре♯', 'ми', 'фа', 'фа♯', 'соль', 'соль♯', 'ля', 'ля♯', 'си', 'до', 'до♯'];
  const FRETS = [0, 2, 4, 5, 7, 9, 10, 12], BASE = [146.83, 196.0]; // D3, G3
  const NOTE = { D3: [0, 0], E3: [0, 2], 'F#3': [0, 4], G3: [1, 0], A3: [1, 2], B3: [1, 4], C4: [1, 5], D4: [1, 7], E4: [1, 9], F4: [1, 10], G4: [1, 12] };
  const X0 = 250, X1 = 1010; // тиек пен жоғарғы тиек
  const fx = s => X1 - (X1 - X0) * (1 - Math.pow(2, -s / 12)) * 1.12;
  function dsvg() {
    const SY = [150, 196];
    const spot = (st, s) => { const i = FRETS.indexOf(s), gap = s === 0 ? 60 : fx(FRETS[i - 1]) - fx(s), x = s === 0 ? X1 + 46 : fx(s) + gap / 2 + 2, r = Math.min(19, gap * .44), fs = r < 16 ? 11.5 : 15; const nm = NAMES[(s + (st ? 5 : 0)) % 12]; return `<g class="spot" data-st="${st}" data-s="${s}" transform="translate(${x},${SY[st]})"><circle r="${r.toFixed(1)}"/><text y="${fs / 3}" style="font-size:${fs}px">${nm}</text></g>`; };
    return `<svg class="dsvg" viewBox="0 0 1200 350"><defs><radialGradient id="dw" cx="42%" cy="38%" r="72%"><stop offset="0" stop-color="#e8b877"/><stop offset=".6" stop-color="#b97a3e"/><stop offset="1" stop-color="#7c4a22"/></radialGradient><linearGradient id="dn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4020"/><stop offset=".5" stop-color="#4a2a14"/><stop offset="1" stop-color="#3a2010"/></linearGradient></defs>
      <path d="M470 173C430 106 330 60 200 62 80 64 28 120 28 173s52 109 172 111c130 2 230-44 270-111z" fill="url(#dw)" stroke="#5a3418" stroke-width="5"/>
      <path d="M452 173C415 118 325 78 202 78 92 80 46 128 46 173s46 93 156 95c123 0 213-40 250-95z" fill="none" stroke="#f2c14e" stroke-width="2.5" stroke-dasharray="2 9" stroke-linecap="round"/>
      <circle cx="350" cy="173" r="13" fill="#2a160a"/>
      <g transform="translate(140,173)" fill="none" stroke="#f2c14e" stroke-width="6" stroke-linecap="round"><path d="M0 44V6c0-30 44-34 44-6 0 20-26 20-26 2M0 6c0-30-44-34-44-6 0 20 26 20 26 2"/></g>
      <path d="M440 128 ${X1} 118v110L440 218z" fill="url(#dn)" stroke="#2a160a" stroke-width="4"/>
      ${FRETS.slice(1).map(s => `<rect x="${fx(s) - 3}" y="119" width="6" height="108" rx="3" fill="#f1e1c2"/>`).join('')}
      <path d="M${X1} 116l150-16q40 4 40 36v74q0 32-40 36l-150-16z" fill="#6b4020" stroke="#2a160a" stroke-width="4"/>
      <rect x="${X1 - 4}" y="118" width="10" height="110" fill="#f1e1c2"/><rect x="${X0 - 6}" y="132" width="12" height="82" rx="4" fill="#f1e1c2" stroke="#5a3418" stroke-width="2"/>
      <g fill="#f1e1c2" stroke="#2a160a" stroke-width="3"><rect x="1090" y="68" width="22" height="42" rx="8"/><rect x="1140" y="238" width="22" height="42" rx="8"/></g>
      <line class="str" data-st="0" x1="${X0}" y1="150" x2="${X1 + 110}" y2="144"/><line class="str thin" data-st="1" x1="${X0}" y1="196" x2="${X1 + 130}" y2="202"/>
      ${[0, 1].map(st => FRETS.map(s => spot(st, s)).join('')).join('')}</svg>`;
  }
  Games.dombyra = function () {
    const box = $('#muBox'); box.innerHTML = ''; TM.UI.closeCard(); W.frozen = true; TM.UI.lock = true; $('#music').hidden = false; W.speak = null; Voice.play('e_playdom');
    const kuis = el('div', { class: 'kuis' }), holder = el('div', { html: dsvg() }), prog = el('div', { class: 'prog' }), ctr = el('div', { class: 'row' });
    const x = el('button', { class: 'x', html: TM.icon('x') }); x.onclick = close;
    box.append(x, el('p', { class: 'eyebrow' }, 'Саз залы · сиқырлы домбыра'), el('h2', null, 'Домбырада күй тарт'), el('p', { class: 'hint' }, 'Құлақ күйі: жуан ішек — ре, жіңішке ішек — соль. Бұл — бастауышқа арналған жеңілдетілген оқу күйлері. Жанған пернені басып, әуенді қайтала.'), kuis, holder, prog, ctr);
    let kui = null, notes = [], idx = 0, timer = null, mode = 'free';
    const spotEl = (st, s) => holder.querySelector(`.spot[data-st="${st}"][data-s="${s}"]`);
    const ring = (st, s) => { Sfx.pluck(BASE[st] * Math.pow(2, s / 12), .6); Sfx.pluck(BASE[1 - st], .1, .012); const l = holder.querySelector(`.str[data-st="${st}"]`); l.classList.remove('vib'); void l.getBBox(); l.classList.add('vib'); const p = spotEl(st, s); p.classList.add('hit'); setTimeout(() => p.classList.remove('hit'), 220); };
    const mark = () => { holder.querySelectorAll('.spot.next').forEach(s => s.classList.remove('next')); prog.querySelectorAll('i').forEach((d, i) => d.className = i < idx ? 'on' : (i === idx ? 'cur' : '')); if (mode === 'learn' && idx < notes.length) { const [a, b] = NOTE[notes[idx].n]; spotEl(a, b).classList.add('next'); } };
    const stop = () => { clearTimeout(timer); timer = null; };
    function choose(k, btn) { stop(); Voice.stop(); kui = k; notes = k.notes.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); return { n, d: +(d || 1) }; }); idx = 0; mode = 'learn'; kuis.querySelectorAll('.kui').forEach(b => b.classList.remove('on')); btn.classList.add('on'); prog.innerHTML = ''; notes.forEach(() => prog.append(el('i'))); mark(); }
    function listen() { if (!kui) return; stop(); mode = 'auto'; let i = 0; const step = () => { if (i >= notes.length) { mode = 'learn'; idx = 0; mark(); return; } idx = i; mark(); const [a, b] = NOTE[notes[i].n]; ring(a, b); const d = notes[i].d; i++; timer = setTimeout(step, kui.tempo * 1000 * d * 1.5); }; step(); }
    D.kui.forEach((k, i) => { const b = el('button', { class: 'kui' }, el('b', null, k.name), el('i', null, k.hint)); b.onclick = () => choose(k, b); kuis.append(b); if (!i) setTimeout(() => choose(k, b), 0); });
    holder.addEventListener('pointerdown', e => { const sp = e.target.closest('.spot'); if (!sp) return; e.preventDefault(); const a = +sp.dataset.st, s = +sp.dataset.s; ring(a, s); if (mode === 'learn' && kui && idx < notes.length) { const [na, ns] = NOTE[notes[idx].n]; if (na === a && ns === s) { idx++; mark(); if (idx >= notes.length) { Sfx.ok(); if (Store.mark('games', 'kui_' + kui.id, 20)) TM.toast('+20 ұпай · «' + kui.name + '» тартылды!', 'ok'); else TM.toast('Жарайсың! Күй аяғына дейін тартылды.', 'ok'); TM.UI.score(); idx = 0; setTimeout(mark, 900); } } } });
    const b1 = el('button', { class: 'btn primary', html: TM.icon('play') + '<span>Тыңда</span>' }); b1.onclick = listen; const b2 = el('button', { class: 'btn' }, 'Басынан бастау'); b2.onclick = () => { stop(); idx = 0; mode = 'learn'; mark(); }; const b3 = el('button', { class: 'btn' }, 'Еркін тарту'); b3.onclick = () => { stop(); mode = 'free'; mark(); }; ctr.append(b1, b2, b3);
    function close() { stop(); Voice.stop(); $('#music').hidden = true; W.frozen = false; TM.UI.lock = false; }
    Games.closeMusic = close;
  };
  // ---------- ҚОБЫЗ ----------
  Games.kobyz = function () {
    const box = $('#muBox'); box.innerHTML = ''; TM.UI.closeCard(); W.frozen = true; TM.UI.lock = true; $('#music').hidden = false; W.speak = null; Voice.play('e_playkob');
    const zs = [['ре', 146.83], ['ми', 164.81], ['соль', 196], ['ля', 220], ['си', 246.94], ['ре', 293.66], ['ми', 329.63]];
    const k = el('div', { class: 'kob' }, el('div', { class: 'ks' }), el('div', { class: 'ks' })); zs.forEach((z, i) => k.append(el('div', { class: 'kz', style: `left:${i / zs.length * 100}%;width:${100 / zs.length}%` }, z[0]))); const bow = el('div', { class: 'kbow' }); k.append(bow);
    const x = el('button', { class: 'x', html: TM.icon('x') }); let snd = null; const close = () => { if (snd) snd.stop(); Voice.stop(); $('#music').hidden = true; W.frozen = false; TM.UI.lock = false; }; x.onclick = close; Games.closeMusic = close;
    box.append(x, el('p', { class: 'eyebrow' }, 'Саз залы · қылқобыз'), el('h2', null, 'Қобыз тартып көр'), el('p', { class: 'hint' }, 'Ішекті басып тұрып, ысқышты оңға-солға жүргіз. Әр бөлік — бір дыбыс. Қобыздың қоңыр үнін тыңда.'), k, el('p', { class: 'note' }, 'Қобыздың үні адам даусына ұқсайды: баяу жүргізсең — мұңды, жылдам жүргізсең — екпінді шығады.'));
    const at = e => { const r = k.getBoundingClientRect(), u = TM.clamp((e.clientX - r.left) / r.width, 0, .999); bow.style.left = (u * 100) + '%'; return zs[Math.floor(u * zs.length)][1]; };
    let played = 0;
    k.addEventListener('pointerdown', e => { k.setPointerCapture(e.pointerId); const f = at(e); if (snd) snd.stop(); snd = Sfx.bow(f); });
    k.addEventListener('pointermove', e => { if (snd) { snd.set(at(e)); if (++played === 60 && Store.mark('games', 'kobyz', 15)) { TM.toast('+15 ұпай · қобыз күңіренді!', 'ok'); TM.UI.score(); } } });
    const end = () => { if (snd) { snd.stop(); snd = null; } }; k.addEventListener('pointerup', end); k.addEventListener('pointercancel', end);
  };
})();
