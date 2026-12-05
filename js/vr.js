// ===== ТІРІ МУЗЕЙ · VR зертхана: «тап · көрсет · жауап бер», қол режимі, стерео және WebXR =====
(function () {
  const { $, el, Store, Voice, Sfx, W, D, MD } = TM, T = THREE;
  const VR = TM.VR = {}; let S = null;
  const ray = new T.Raycaster(), zero = new T.Vector2(0, 0), v = new T.Vector3(), q = new T.Vector3();

  VR.choose = function () {
    const box = el('div', { class: 'pick' }, el('p', { class: 'eyebrow' }, 'VR зертхана'), el('h2', null, 'Режимді таңда'));
    const add = (cls, t, s, fn) => { const b = el('button', { class: 'btn ' + cls }, el('span', null, el('b', null, t), el('i', null, s))); b.onclick = () => { TM.UI.closeModal(); fn(); }; box.append(b); };
    add('primary', 'Экранда · қол режимімен', 'Тінтуірмен немесе саусақпен айналаңа қара, затты басып таңда.', () => VR.start('screen'));
    add('', 'Стерео режим', 'Телефонды VR көзілдірікке (картон) салып қара. Затқа қарап тұрсаң — таңдалады.', () => VR.start('stereo'));
    if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then(ok => { if (ok) add('', 'VR гарнитура (WebXR)', 'Meta Quest сияқты гарнитурамен толық VR.', () => VR.start('xr')); }).catch(() => { });
    box.append(el('p', { class: 'note' }, 'Тапсырма: гид айтқан затты тауып көрсет, соңында сұрақтарға жауап бер.'));
    TM.UI.modal(box);
  };

  VR.start = function (mode) {
    if (S) return; const L = W.locs.h8; TM.UI.closeCard(); TM.UI.lock = true;
    S = { mode, L, i: 0, score: 0, phase: 'intro', dwell: 0, aim: null, hold: null, hands: [], handsOn: true, qi: 0, qs: D.quiz.slice().sort(() => Math.random() - .5).slice(0, 3), busy: false };
    W.player.pos.copy(L.center); W.fp = true; W.frozen = true; W.hideMarks = true; W.cam.tyaw = W.cam.yaw = 0; W.cam.pitch = 0; W.snap = 2;
    $('#hud').hidden = true; $('#vrui').hidden = false; $('#vAns').hidden = true; $('#vTask').textContent = '';
    // қолдар
    ['L', 'R'].forEach((s, i) => { const h = MD.hand(s); h.scale.setScalar(1.35); h.position.set(i ? .3 : -.3, -.3, -.62); h.rotation.set(-.75, i ? -.3 : .3, i ? -.16 : .16); W.camera.add(h); h.userData.home = h.position.clone(); S.hands.push(h); });
    setHands(true); if (mode === 'stereo') setStereo(true); if (mode === 'xr') startXR();
    W.hooks.click = e => { if (!S || S.mode !== 'screen') return true; const hit = W.pick(e, [L.group]).find(h => h.object.userData.vr || h.object.userData.orb); if (hit) choose(hit.object.userData); return true; };
    const prevFrame = W.hooks.frame; S.prevFrame = prevFrame; W.hooks.frame = (dt, t) => tick(dt, t);
    W.speak = null; Voice.play('v_intro', { onend: () => { if (S) task(); } }); $('#vTask').textContent = 'Айналаңа қара: сегіз экспонат сені қоршап тұр'; S.phase = 'wait'; setTimeout(() => { if (S && S.phase === 'wait') task(); }, Voice.muted ? 600 : 14000);
  };
  function setHands(on) { if (!S) return; S.handsOn = on; S.hands.forEach(h => h.visible = on); $('#vHandsTx').textContent = on ? 'Қолды жасыру' : 'Қолды көрсету'; }
  function setStereo(on) { W.setStereo(on); document.body.classList.toggle('stereo', on); $('#vStereoTx').textContent = on ? 'Бір экран' : 'Стерео'; if (S) S.mode = on ? 'stereo' : 'screen'; if (on) gyro(true); }
  let gy = null;
  function gyro(on) {
    if (!on) { if (gy) window.removeEventListener('deviceorientation', gy); gy = null; return; } if (gy) return;
    const start = () => { gy = e => { if (e.alpha == null || !S) return; W.cam.tyaw = W.cam.yaw = T.MathUtils.degToRad(e.alpha); W.cam.pitch = TM.clamp(T.MathUtils.degToRad(90 - Math.abs(e.gamma || 0)) * (e.gamma > 0 ? 1 : -1) * -1, -1.1, 1.1); }; window.addEventListener('deviceorientation', gy); };
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') start(); }).catch(() => { }); else if ('ondeviceorientation' in window && matchMedia('(pointer: coarse)').matches) start(); } catch (e) { }
  }
  function startXR() {
    try { navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] }).then(s => { const r = W.renderer; r.xr.enabled = true; r.xr.setReferenceSpaceType('local-floor'); r.xr.setSession(s); W.xr = true; W.rig.position.copy(S.L.center); s.addEventListener('end', () => { W.xr = false; r.xr.enabled = false; W.rig.position.set(0, 0, 0); W.resize(); if (S) S.mode = 'screen'; }); }).catch(() => { TM.toast('VR гарнитура табылмады — экран режимі қосылды'); if (S) S.mode = 'screen'; }); } catch (e) { S.mode = 'screen'; }
  }
  function task() {
    if (!S) return; if (S.i >= D.vrTasks.length) return quizPhase(); S.phase = 'task'; const [key] = D.vrTasks[S.i]; $('#vTask').textContent = (S.i + 1) + '. ' + Voice.text(key); $('#vProg').textContent = 'Тапсырма ' + (S.i + 1) + ' / ' + D.vrTasks.length + ' · дұрысы: ' + S.score; W.speak = null; Voice.play(key);
  }
  function choose(u) {
    if (!S || S.busy) return;
    if (S.phase === 'task' && u.vr) {
      const want = D.vrTasks[S.i][1], o = S.L.vrObjs[u.vr];
      if (u.vr === want) { S.busy = true; S.score++; Sfx.ok(); Voice.stop(); grab(o, () => { S.i++; S.busy = false; task(); }); }
      else { Sfx.bad(); TM.toast('Бұл — ' + D.vrNames[u.vr] + '. Тағы ізде!'); o.userData.ring.material.emissive.set('#ff5a4a'); o.userData.ring.material.color.set('#ff5a4a'); setTimeout(() => { o.userData.ring.material.emissive.set('#b9a4ff'); o.userData.ring.material.color.set('#b9a4ff'); }, 700); S.dwell = 0; }
    } else if (S.phase === 'quiz' && u.orb) answer(u.orb - 1);
  }
  // затты қолға алу: ол көз алдына ұшып келеді, айналады, орнына қайтады
  function grab(o, done) {
    const cam = W.camera, home = o.userData.home.clone(), t0 = W.t; o.userData.held = true; const hd = S.hands[1];
    S.anim = (t) => {
      const k = (t - t0) / 2.4; cam.getWorldPosition(v); cam.getWorldDirection(q); const front = v.clone().add(new T.Vector3(q.x, q.y, q.z).multiplyScalar(1.5)); front.y -= .75;
      const a = k < .25 ? TM.ease(k / .25) : k > .8 ? 1 - TM.ease((k - .8) / .2) : 1; o.position.lerpVectors(home, front, a); o.rotation.y = o.userData.ry + a * (t - t0) * 2.2; o.scale.setScalar(1 - a * .25);
      if (S.handsOn) { hd.userData.setGrip(a * .8); hd.position.set(.3 - a * .12, -.3 + a * .1, -.62 - a * .25); }
      if (k >= 1) { o.position.copy(home); o.rotation.y = o.userData.ry; o.scale.setScalar(1); o.userData.held = false; hd.userData.setGrip(0); hd.position.copy(hd.userData.home); S.anim = null; done(); }
    };
  }
  function quizPhase() {
    S.phase = 'wait'; $('#vTask').textContent = 'Енді шарлар жаққа бұрыл: сұрақтарға жауап бер'; W.cam.tyaw = Math.round(W.cam.tyaw / (2 * Math.PI)) * 2 * Math.PI; W.speak = null; Voice.play('v_done'); S.L.orbs.forEach(o => o.visible = true); setTimeout(() => { if (S) ask(); }, 1200);
  }
  function ask() {
    if (!S) return; if (S.qi >= S.qs.length) return finish(); S.phase = 'quiz'; const qn = S.qs[S.qi]; $('#vTask').textContent = qn.q; $('#vProg').textContent = 'Сұрақ ' + (S.qi + 1) + ' / ' + S.qs.length;
    const box = $('#vAns'); box.hidden = false; box.innerHTML = ''; box.append(el('p', null, qn.q)); const row = el('div', { class: 'g-opts' }); box.append(row);
    S.L.orbs.forEach((o, i) => { if (o.userData.lb) o.remove(o.userData.lb); const lb = TM.label('ABC'[i] + ') ' + qn.o[i], { h: .42, fs: 40, depthTest: false }); lb.position.y = .95; o.add(lb); o.userData.lb = lb; o.scale.setScalar(1); const b = el('button', { class: 'opt' }, el('span', null, 'ABC'[i]), qn.o[i]); b.onclick = () => answer(i); row.append(b); });
  }
  function answer(i) {
    if (!S || S.busy || S.phase !== 'quiz') return; S.busy = true; const qn = S.qs[S.qi], ok = i === qn.a; if (ok) { S.score++; Sfx.ok(); } else Sfx.bad(); const btns = $('#vAns').querySelectorAll('.opt'); btns[i].classList.add(ok ? 'ok' : 'bad'); btns[qn.a].classList.add('ok');
    S.L.orbs.forEach((o, k) => o.scale.setScalar(k === qn.a ? 1.3 : .7)); setTimeout(() => { if (!S) return; S.qi++; S.busy = false; S.dwell = 0; ask(); }, 1300);
  }
  function finish() {
    const total = D.vrTasks.length + S.qs.length; S.phase = 'done'; $('#vAns').hidden = true; S.L.orbs.forEach(o => o.visible = false); $('#vTask').textContent = 'Тамаша! Нәтиже: ' + S.score + ' / ' + total; $('#vProg').textContent = 'Аяқталды';
    if (Store.mark('games', 'vr', 60)) TM.toast('+60 ұпай · VR тапсырмалары орындалды!', 'ok'); TM.UI.score(); TM.UI.checkStamp(); setTimeout(() => { if (S && S.phase === 'done') VR.exit(); }, 4500);
  }
  function tick(dt, t) {
    if (!S) return; if (S.anim) S.anim(t);
    // қолдардың тыныс алуы
    if (S.handsOn && !S.anim) S.hands.forEach((h, i) => { h.position.y = h.userData.home.y + Math.sin(t * 1.6 + i) * .008; });
    // көзбен таңдау (стерео және XR режимінде; экранда — тек көмекші нысана)
    ray.setFromCamera(zero, W.camera); const hit = ray.intersectObjects([S.L.group], true).find(h => h.object.userData.vr || h.object.userData.orb);
    const key = hit ? (hit.object.userData.vr || 'orb' + hit.object.userData.orb) : null; const active = (S.phase === 'task' || S.phase === 'quiz') && !S.busy && S.mode !== 'screen';
    if (key && key === S.aim && active) { S.dwell += dt; if (S.dwell > 1.6) { S.dwell = 0; choose(hit.object.userData); } } else { S.aim = key; S.dwell = 0; }
    $('#retFg').style.strokeDashoffset = String(151 * (1 - Math.min(1, S.dwell / 1.6)));
    for (const k in S.L.vrObjs) { const o = S.L.vrObjs[k]; o.userData.ring.scale.setScalar(k === key ? 1.25 : 1); }
  }
  VR.exit = function () {
    if (!S) return; Voice.stop(); try { const s = W.renderer.xr.getSession && W.renderer.xr.getSession(); if (s) s.end(); } catch (e) { }
    S.hands.forEach(h => W.camera.remove(h)); S.L.orbs.forEach(o => o.visible = false); for (const k in S.L.vrObjs) { const o = S.L.vrObjs[k]; o.position.copy(o.userData.home); o.rotation.y = o.userData.ry; o.scale.setScalar(1); o.userData.held = false; }
    setStereo(false); gyro(false); W.hooks.click = null; W.hooks.frame = S.prevFrame; S = null; W.fp = false; W.frozen = false; W.hideMarks = false; TM.UI.lock = false; $('#vrui').hidden = true; $('#hud').hidden = false; $('#bView').classList.remove('on'); W.snap = 2;
  };
  $('#vExit').onclick = () => VR.exit(); $('#vHands').onclick = () => setHands(!S.handsOn); $('#vStereo').onclick = () => setStereo(!W.stereo);
})();
