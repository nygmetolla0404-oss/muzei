// ===== ТІРІ МУЗЕЙ · тірі кітаптар: ашық кітап 45° бұрышпен, оң бетінен 3D көрініс көтеріледі =====
(function () {
  const { $, Store, Voice, Sfx, W, D, MD, M, mesh } = TM, T = THREE;
  const Books = TM.Books = {}; let S = null;
  const PW = 2.2, PH = 2.95;
  function paper(x, Wd, Hh, side) { const g = x.createLinearGradient(0, 0, Wd, 0); if (side === 'L') { g.addColorStop(0, '#efe3c6'); g.addColorStop(.86, '#f8efd9'); g.addColorStop(1, '#d6c6a2'); } else { g.addColorStop(0, '#d6c6a2'); g.addColorStop(.14, '#f8efd9'); g.addColorStop(1, '#efe3c6'); } x.fillStyle = g; x.fillRect(0, 0, Wd, Hh); x.strokeStyle = 'rgba(201,151,43,.55)'; x.lineWidth = 5; x.strokeRect(34, 34, Wd - 68, Hh - 68); }
  function leftTex(b, p, i) {
    return TM.ctex(900, 1206, (x, Wd, Hh) => {
      paper(x, Wd, Hh, 'L'); x.fillStyle = b.c; TM.rr(x, 70, 70, 250, 54, 27); x.fill(); x.fillStyle = '#fff'; x.font = `700 28px ${TM.SANS}`; x.fillText((i + 1) + '-бет · ' + b.sub.split(' ')[0], 94, 107);
      x.fillStyle = '#10283a'; let fs = 66; do { x.font = `700 ${fs}px ${TM.SERIF}`; fs -= 2; } while (x.measureText(p.t).width > Wd - 150 && fs > 34); x.fillText(p.t, 72, 220);
      x.fillStyle = b.c; x.fillRect(72, 244, 150, 7);
      // дерек қорабы
      x.font = `600 31px ${TM.SANS}`; const fl = TM.wrap(x, p.fact, Wd - 220), bh = 96 + fl.length * 42, by = Hh - 90 - bh; x.fillStyle = '#f6e4b8'; TM.rr(x, 72, by, Wd - 144, bh, 26); x.fill(); x.strokeStyle = '#c9972b'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#8c2f2b'; x.font = `700 26px ${TM.SANS}`; x.fillText('ҚЫЗЫҚТЫ ДЕРЕК', 104, by + 48); x.fillStyle = '#10283a'; x.font = `600 31px ${TM.SANS}`; fl.forEach((l, k) => x.fillText(l, 104, by + 96 + k * 42));
      const txt = Voice.text(p.say), top = 300, avail = by - top - 30; let f = 46, ls; do { x.font = `500 ${f}px ${TM.SERIF}`; ls = TM.wrap(x, txt, Wd - 150); f -= 1; } while (ls.length * f * 1.45 > avail && f > 20); x.fillStyle = '#1e1a14'; ls.forEach((l, k) => x.fillText(l, 72, top + f + k * (f + 1) * 1.45));
      TM.horn(x, Wd - 110, 104, 30, b.c, 6);
    });
  }
  function rightTex(b, p, i) {
    return TM.ctex(900, 1206, (x, Wd, Hh) => { paper(x, Wd, Hh, 'R'); const g = x.createRadialGradient(Wd / 2, Hh * .52, 60, Wd / 2, Hh * .52, 400); g.addColorStop(0, 'rgba(60,40,10,.28)'); g.addColorStop(1, 'rgba(60,40,10,0)'); x.fillStyle = g; x.fillRect(0, 0, Wd, Hh); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; TM.horn(x, Wd / 2 + Math.cos(a) * 350, Hh * .52 + Math.sin(a) * 350, 26, 'rgba(201,151,43,.6)', 5, a + Math.PI / 2); } x.fillStyle = '#6a5020'; x.font = `700 30px ${TM.SANS}`; x.textAlign = 'center'; x.fillText('✦ ' + b.t + ' ✦', Wd / 2, Hh - 80); x.fillText(String(i + 1) + ' / ' + b.pages.length, Wd / 2, 100); });
  }
  const pageMat = t => new T.MeshStandardMaterial({ map: t, roughness: .85, side: T.DoubleSide });
  function dio(name) { if (name === 'ballot') return MD.fit(MD.ballot(1), 1.35, 1.6); if (name === 'kobyz') return MD.fit(MD.kobyz(1.4), 1.6, 1.6); return MD.mini(name, 1.45, 1.75); }

  Books.open = function (b) {
    if (S) return; const L = W.locs.h7; TM.UI.closeCard(); Voice.stop(); TM.UI.sub(null); TM.UI.lock = true; W.frozen = true; W.hideHero = true; W.hideMarks = true;
    const g = new T.Group(); g.position.set(0, 1.09, 0); L.group.add(g); L.readLamp.intensity = .9; L.lecterns.forEach(l => l.visible = false);
    mesh(MD.box(PW * 2 + .22, .06, PH + .2), M.phys(b.c, { roughness: .45 }), 0, .03, 0, g); mesh(MD.box(PW * 2 + .04, .1, PH + .04), M.std('#efe3c6', .9), 0, .1, 0, g);
    const mk = x => { const m = new T.Mesh(new T.PlaneGeometry(PW, PH), pageMat(null)); m.rotation.x = -Math.PI / 2; m.position.set(x, .156, 0); m.receiveShadow = true; g.add(m); return m; };
    const lp = mk(-PW / 2 - .01), rp = mk(PW / 2 + .01);
    const flip = new T.Group(); flip.position.y = .16; const fm = new T.Mesh(new T.PlaneGeometry(PW, PH), pageMat(null)); fm.rotation.x = -Math.PI / 2; fm.position.x = PW / 2; flip.add(fm); flip.visible = false; g.add(flip);
    const stage = new T.Group(); stage.position.set(PW / 2 + .01, .16, .05); g.add(stage);
    // қатпарлы қағаз фон (pop-up)
    const bgT = TM.ctex(512, 320, (x, Wd, Hh) => { const gr = x.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#7fd0e6'); gr.addColorStop(1, '#f7f1e3'); x.fillStyle = gr; x.fillRect(0, 0, Wd, Hh); x.fillStyle = '#fff'; [[90, 80, 60], [330, 60, 80], [430, 130, 50]].forEach(([a, c, r]) => { x.beginPath(); x.ellipse(a, c, r, r * .35, 0, 0, 7); x.fill(); }); x.fillStyle = '#b9d49a'; x.beginPath(); x.moveTo(0, Hh); x.lineTo(0, 250); x.quadraticCurveTo(140, 170, 260, 240); x.quadraticCurveTo(400, 190, Wd, 250); x.lineTo(Wd, Hh); x.fill(); });
    const back = new T.Mesh(new T.PlaneGeometry(1.9, 1.2), new T.MeshStandardMaterial({ map: bgT, roughness: .9, side: T.DoubleSide })); back.geometry.translate(0, .6, 0); back.position.set(0, 0, -.95); stage.add(back);
    S = { b, i: 0, g, lp, rp, flip, fm, stage, back, model: null, age: 0, busy: false, read: {} };
    W.focus(new T.Vector3(0, 5.0, 4.3), new T.Vector3(0, 1.45, -.15), 2.6);
    $('#hud').hidden = true; $('#bookui').hidden = false; $('#bTitle').textContent = b.t; Sfx.whoosh(); show(0, true);
    if (!S.up) { S.up = (dt, t) => { if (!S) return; S.age += dt; const k = TM.clamp(S.age / .7, 0, 1), e = k < 1 ? 1 - Math.pow(1 - k, 3) * Math.cos(k * 7) : 1; if (S.model) { S.model.scale.setScalar(Math.max(.001, e)); S.model.rotation.y = Math.sin(t * .5) * .5; if (S.model.userData.update) S.model.userData.update(t); } S.back.rotation.x = -Math.PI / 2 * (1 - Math.min(1, k * 1.4)) - .12; }; L.ups.push(S.up); S.L = L; }
  };
  function show(i, first) {
    const b = S.b, p = b.pages[i]; S.i = i; S.lp.material.map = leftTex(b, p, i); S.lp.material.needsUpdate = true; S.rp.material.map = rightTex(b, p, i); S.rp.material.needsUpdate = true;
    if (S.model) S.stage.remove(S.model); S.model = new T.Group(); S.model.add(dio(p.dio)); const dm = S.model.children[0]; if (dm.userData.update) S.model.userData.update = dm.userData.update; S.model.scale.setScalar(.001); S.stage.add(S.model); S.age = document.body.classList.contains('notrans') ? 1 : first ? -.5 : 0;
    $('#bPage').textContent = (i + 1) + ' / ' + b.pages.length + ' бет'; $('#bHead').textContent = p.t; $('#bText').textContent = Voice.text(p.say); $('#bFact').textContent = p.fact;
    $('#bPrev').disabled = i === 0; $('#bNext').lastChild.previousSibling ? 0 : 0; $('#bNext').firstChild.textContent = i === b.pages.length - 1 ? 'Соңы' : 'Келесі';
    listen();
  }
  function listen() { const b = S.b, i = S.i; W.speak = null; Voice.play(b.pages[i].say, { onend: () => { if (!S || S.b !== b) return; S.read[i] = 1; if (Object.keys(S.read).length >= b.pages.length) { if (Store.mark('games', b.id, 30)) { Sfx.ok(); TM.toast('+30 ұпай · «' + b.t + '» кітабы оқылды!', 'ok'); } TM.UI.score(); TM.UI.checkStamp(); } } }); }
  function turn(d) {
    if (!S || S.busy) return; const n = S.i + d; if (n < 0 || n >= S.b.pages.length) { if (d > 0) Books.close(); return; } S.busy = true; Voice.stop(); Sfx.whoosh();
    if (S.model) { S.stage.remove(S.model); S.model = null; } const f = S.flip, t0 = W.t; f.visible = true; S.fm.material.map = d > 0 ? S.rp.material.map : S.lp.material.map; S.fm.material.needsUpdate = true;
    const run = () => { if (!S) return; const k = Math.min(1, (W.t - t0) / .55), e = TM.ease(k); f.rotation.z = d > 0 ? e * Math.PI : Math.PI - e * Math.PI; if (k < 1) requestAnimationFrame(run); else { f.visible = false; S.busy = false; show(n); } }; run();
  }
  Books.close = function () { if (!S) return; Voice.stop(); const L = W.locs.h7; L.group.remove(S.g); const i = L.ups.indexOf(S.up); if (i >= 0) L.ups.splice(i, 1); L.readLamp.intensity = 0; L.lecterns.forEach(l => l.visible = true); S = null; $('#bookui').hidden = true; $('#hud').hidden = false; TM.UI.lock = false; W.frozen = false; W.hideHero = false; W.hideMarks = false; W.focus(null); W.snap = 2; };
  $('#bClose').onclick = () => Books.close(); $('#bPrev').onclick = () => turn(-1); $('#bNext').onclick = () => turn(1); $('#bListen').onclick = () => { if (S) { if (Voice.playing) Voice.stop(); else listen(); } };
  window.addEventListener('keydown', e => { if (!S) return; if (e.code === 'ArrowRight') turn(1); if (e.code === 'ArrowLeft') turn(-1); if (e.code === 'Escape') Books.close(); });
})();
