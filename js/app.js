/* Trader Academy — application */
(function () {
  const TA = window.TA;
  const KEY = 'ta3';
  const app = (TA.app = { charts: [], cleanup: [] });

  /* ---------- état ---------- */
  const def = { xp: 0, done: {}, streak: 0, lastDay: '', seen: {}, known: {}, voice: true, sound: true, unlockAll: false, defi: {} };
  let state;
  try { state = Object.assign({}, def, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { state = Object.assign({}, def); }
  app.state = state;
  const saveLocal = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  let inSync = false, pushT = null;
  app.save = () => { saveLocal(); if (!inSync && app.cloudSync) { clearTimeout(pushT); pushT = setTimeout(() => app.cloudSync(true), 2500); } };

  const today = () => new Date().toISOString().slice(0, 10);
  function bumpStreak() {
    const t = today(); if (state.lastDay === t) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    state.streak = state.lastDay === y ? state.streak + 1 : 1; state.lastDay = t;
  }
  const RANKS = [[0, 'Novice', '🌱'], [150, 'Apprenti', '📘'], [400, 'Trader', '📈'], [800, 'Analyste', '🔍'], [1400, 'Pro', '💼'], [2200, 'Expert', '🎯'], [3200, 'Légende', '👑']];
  function rank(xp) { let r = 0; RANKS.forEach((k, i) => { if (xp >= k[0]) r = i; }); const nx = RANKS[r + 1]; return { name: RANKS[r][1], emo: RANKS[r][2], from: RANKS[r][0], to: nx ? nx[0] : RANKS[r][0] + 1000, next: nx ? nx[1] : null }; }

  /* ---------- utilitaires ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const strip = (t) => String(t).replace(/<[^>]+>/g, '');
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  let toastT;
  app.toast = (t) => { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2300); };

  // sons
  let ac;
  app.sfx = (k) => {
    if (!state.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const seq = { ok: [[660, 0], [880, 0.09], [1320, 0.18]], ko: [[260, 0], [200, 0.12]], tap: [[520, 0]], win: [[523, 0], [659, 0.1], [784, 0.2], [1046, 0.3]] }[k] || [];
      seq.forEach(([f, t]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = k === 'ko' ? 'sawtooth' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(k === 'ko' ? 0.05 : 0.12, ac.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t + 0.18); o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.2); });
    } catch (e) {}
  };
  if (navigator.vibrate === undefined) navigator.vibrate = () => {};

  // voix (synthèse vocale)
  let voice = null;
  function loadVoice() {
    const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    const fr = vs.filter((v) => /^fr/i.test(v.lang));
    voice = fr.find((v) => /thomas|amélie|amelie|google fran|audrey|aurélie|marie|daniel/i.test(v.name)) || fr.find((v) => /fr-FR/i.test(v.lang)) || fr[0] || null;
  }
  if (window.speechSynthesis) { loadVoice(); speechSynthesis.onvoiceschanged = loadVoice; }
  app.say = (text, onend) => {
    if (!window.speechSynthesis) { onend && setTimeout(onend, 4000); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(strip(text).replace(/·/g, ','));
    u.lang = 'fr-FR'; if (voice) u.voice = voice; u.rate = 0.98; u.pitch = 1;
    let fired = false; const fin = () => { if (!fired) { fired = true; onend && onend(); } };
    u.onend = fin; u.onerror = fin;
    speechSynthesis.speak(u);
    return u;
  };
  app.hush = () => { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} };

  // confettis
  app.confetti = () => {
    const cv = $('#confetti'), ctx = cv.getContext('2d'), d = devicePixelRatio || 1;
    cv.width = innerWidth * d; cv.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const cols = ['#8b5cf6', '#22d3ee', '#22c55e', '#fbbf24', '#f472b6', '#fff'];
    const P = Array.from({ length: 140 }, () => ({ x: innerWidth / 2 + (Math.random() - 0.5) * 80, y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 4, c: pick(cols), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4 }));
    let f = 0;
    (function loop() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach((p) => { p.vy += 0.38; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
      if (++f < 160) requestAnimationFrame(loop); else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })();
  };

  function addXP(n) { const before = rank(state.xp).name; state.xp += n; bumpStreak(); app.save(); const after = rank(state.xp); if (after.name !== before) setTimeout(() => { app.toast(`Nouveau rang : ${after.emo} ${after.name} !`); app.confetti(); }, 900); }

  /* ---------- progression ---------- */
  const L = TA.LESSONS;
  const unlocked = (i) => state.unlockAll || i === 0 || !!state.done[L[i - 1].id] || !!state.done[L[i].id];
  const nextLesson = () => { for (let i = 0; i < L.length; i++) if (!state.done[L[i].id]) return unlocked(i) ? L[i] : null; return null; };
  const lvlProgress = (lv) => { const ls = L.filter((x) => x.lvl === lv); return ls.filter((x) => state.done[x.id]).length / ls.length; };
  const starsTxt = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

  /* ---------- routeur ---------- */
  const root = $('#app');
  function teardown() { app.charts.forEach((c) => c.destroy && c.destroy()); app.charts = []; app.cleanup.forEach((f) => { try { f(); } catch (e) {} }); app.cleanup = []; app.hush(); const fb = $('.fb'); fb && fb.remove(); const pl = $('.player'); pl && pl.remove(); }
  function route() {
    teardown();
    const h = location.hash.replace(/^#\/?/, '') || 'home';
    const [pg, arg] = h.split('/');
    document.body.classList.toggle('full', ['lesson', 'defi'].includes(pg));
    document.querySelectorAll('#tabs a').forEach((a) => a.classList.toggle('on', a.dataset.t === (pg === 'video' ? 'videos' : ['flash', 'lexquiz'].includes(pg) ? 'lex' : pg)));
    root.scrollTop = 0;
    (PAGES[pg] || PAGES.home)(arg);
  }
  window.addEventListener('hashchange', route);
  const go = (h) => { location.hash = h; };

  /* ---------- graphiques helper ---------- */
  function mountChart(host, scene, opt) { const c = new TA.Chart(host, scene, opt || {}); app.charts.push(c); return c; }

  /* ================= PAGES ================= */
  const PAGES = {};

  /* ----- Accueil ----- */
  PAGES.home = () => {
    const rk = rank(state.xp), pct = Math.min(100, ((state.xp - rk.from) / (rk.to - rk.from)) * 100);
    const nx = nextLesson(), doneN = Object.keys(state.done).length;
    const di = Math.floor(Date.now() / 864e5) % TA.GLOSS.length, w = TA.GLOSS[di];
    const defiDone = state.defi[today()];
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    root.innerHTML = `<div class="page">
      <div class="hello"><div><div class="mut" style="font-weight:700">Salut Solal 👋</div><h1>Prêt à <span class="gt">trader</span> ?</h1></div><a href="#/profile" class="avatar">${rk.emo}</a></div>
      <div class="stats">
        <div class="stat"><small>Série</small><b>🔥 ${state.streak}</b></div>
        <div class="stat"><small>XP</small><b>⚡ ${state.xp}</b></div>
        <div class="stat"><small>Leçons</small><b>📚 ${doneN}/${L.length}</b></div>
      </div>
      <div class="card"><div class="row" style="justify-content:space-between"><b>${rk.emo} ${rk.name}</b><small class="mut">${rk.next ? 'Prochain : ' + rk.next : 'Rang max !'}</small></div><div class="xpbar"><i style="width:0" data-w="${pct}"></i></div></div>
      ${nx ? `<div class="hero"><small>${TA.LEVELS[nx.lvl].emoji} ${TA.LEVELS[nx.lvl].name} · leçon ${L.indexOf(nx) + 1}/${L.length}</small><h3>${esc(nx.title)}</h3><div style="opacity:.85;font-size:14px">⏱ ${nx.min} min · cours + pratique + quiz</div><button class="btn" onclick="location.hash='#/lesson/${nx.id}'">▶ ${doneN ? 'Continuer' : 'Commencer'}</button><div class="big">${nx.emoji}</div></div>`
      : `<div class="hero"><small>Parcours terminé 🏆</small><h3>Tu as tout fini !</h3><div style="opacity:.85;font-size:14px">Entraîne-toi avec le défi du jour et le simulateur.</div><button class="btn" onclick="location.hash='#/defi'">⚡ Défi du jour</button><div class="big">👑</div></div>`}
      <h2>Raccourcis</h2>
      <div class="tiles">
        <a class="tile" href="#/defi"><span>⚡</span><b>Défi du jour</b>${defiDone ? '<br><small class="mut">✅ fait</small>' : ''}</a>
        <a class="tile" href="#/videos"><span>🎬</span><b>Vidéos</b></a>
        <a class="tile" href="#/sim"><span>🎮</span><b>Simulateur</b></a>
        <a class="tile" href="#/flash"><span>🃏</span><b>Flashcards</b></a>
        <a class="tile" href="#/calc"><span>🧮</span><b>Calculatrice</b></a>
        <a class="tile" href="${TA.TV}" target="_blank" rel="noopener"><span>📈</span><b>TradingView</b></a>
      </div>
      <h2>Mot du jour</h2>
      <a class="card wotd" href="#/lex" style="display:block"><span class="pill">${w.cat}</span><h4>${esc(w.w)}</h4><div style="font-size:15px;line-height:1.4">${esc(w.d)}</div><div class="mut" style="font-size:13px;margin-top:6px">💬 ${esc(w.ex)}</div></a>
      <h2>Ta progression</h2>
      <div class="card lvls">${TA.LEVELS.map((lv) => { const p = lvlProgress(lv.id), C = 2 * Math.PI * 26; return `<a class="ring" href="#/path"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="rgba(148,163,184,.15)" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="${lv.color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p)}" transform="rotate(-90 32 32)" style="transition:stroke-dashoffset 1s"/><text x="32" y="38" text-anchor="middle" font-size="18">${lv.emoji}</text></svg><b>${lv.name}</b><small class="mut">${Math.round(p * 100)} %</small></a>`; }).join('')}</div>
      <a class="card" href="#/sync" style="display:flex;gap:12px;align-items:center;margin-top:16px"><span style="font-size:30px">🔗</span><div><b>Relier iPhone et Chromebook</b><div class="mut" style="font-size:13px">${state.syncId ? '☁️ Synchro automatique activée' : 'Synchronise ta progression entre tes appareils.'}</div></div></a>
      ${standalone ? '' : `<a class="card" href="#/install" style="display:flex;gap:12px;align-items:center;margin-top:16px"><span style="font-size:30px">📲</span><div><b>Installe l'app</b><div class="mut" style="font-size:13px">Sur ton iPhone et ton Chromebook, en plein écran.</div></div></a>`}
    </div>`;
    requestAnimationFrame(() => setTimeout(() => { const i = $('.xpbar i'); if (i) i.style.width = i.dataset.w + '%'; }, 80));
  };

  /* ----- Parcours ----- */
  PAGES.path = () => {
    let html = `<div class="page"><h1>Ton <span class="gt">parcours</span></h1><p class="mut" style="margin:0">De zéro jusqu'au niveau pro. ${L.length} leçons, chacune avec du cours, de la pratique et un quiz.</p>`;
    TA.LEVELS.forEach((lv) => {
      const ls = L.filter((x) => x.lvl === lv.id);
      html += `<div class="lvlhead" style="background:linear-gradient(135deg, ${lv.color}55, ${lv.color}15);border:1px solid ${lv.color}55"><small style="font-weight:800;letter-spacing:1px;opacity:.8">NIVEAU ${lv.id + 1}</small><h2>${lv.name}</h2><p>${lv.sub} · ${Math.round(lvlProgress(lv.id) * 100)} %</p><div class="e">${lv.emoji}</div></div><div class="road">`;
      ls.forEach((x, k) => {
        const i = L.indexOf(x), d = state.done[x.id], un = unlocked(i), isNext = nextLesson() === x;
        html += `<a class="node ${d ? 'done' : ''} ${isNext ? 'next' : ''} ${un ? '' : 'lock'}" style="animation-delay:${k * 0.05}s" ${un ? `href="#/lesson/${x.id}"` : ''} data-lock="${un ? '' : 1}"><div class="ic">${un ? x.emoji : '🔒'}</div><div class="tx"><b>${esc(x.title)}</b><small>${x.min} min · ${x.ex.length} exercices · ${x.quiz.length} quiz</small></div>${d ? `<span class="stars" style="color:var(--gold)">${starsTxt(d.stars)}</span>` : isNext ? '<span class="pill">GO</span>' : ''}</a>`;
      });
      html += '</div>';
    });
    html += `<div class="card" style="margin-top:24px;text-align:center"><div style="font-size:15px">🔓 Tu veux tout explorer ?</div><button class="chip" style="margin-top:10px" id="unl">${state.unlockAll ? 'Remettre le mode progressif' : 'Débloquer toutes les leçons'}</button></div></div>`;
    root.innerHTML = html;
    root.querySelectorAll('[data-lock="1"]').forEach((n) => (n.onclick = () => app.toast('🔒 Termine la leçon d\'avant pour débloquer')));
    $('#unl').onclick = () => { state.unlockAll = !state.unlockAll; app.save(); route(); };
  };

  /* ----- Lecteur de leçon / défi ----- */
  function player(lesson, opts = {}) {
    const steps = [];
    (lesson.cards || []).forEach((c, i) => steps.push({ k: 'card', c, i }));
    (lesson.ex || []).forEach((e) => steps.push({ k: 'ex', e }));
    (lesson.quiz || []).forEach((q) => steps.push({ k: 'ex', e: Object.assign({ k: 'choice' }, q), quiz: true }));
    if (lesson.mission) steps.push({ k: 'mission' });
    if (lesson.words && lesson.words.length) steps.push({ k: 'words' });
    steps.push({ k: 'end' });
    const scored = steps.filter((s) => s.k === 'ex').length;
    let idx = 0, good = 0;

    root.innerHTML = `<div class="lp"><div class="lp-top"><button class="x" id="lpX">✕</button><div class="prog"><i id="lpP"></i></div><span id="lpN" style="font-weight:800;font-size:13px;color:var(--mut)"></span></div><div id="lpB"></div></div>`;
    $('#lpX').onclick = () => { if (idx === 0 || confirm('Quitter la leçon ? Ta progression dans cette leçon sera perdue.')) go(opts.back || '#/path'); };

    function show() {
      teardownStep();
      const s = steps[idx];
      $('#lpP').style.width = (idx / (steps.length - 1)) * 100 + '%';
      $('#lpN').textContent = s.k === 'end' ? '' : `${idx + 1}/${steps.length - 1}`;
      const B = $('#lpB');
      B.innerHTML = ''; root.scrollTop = 0;
      const body = document.createElement('div'); body.className = 'lp-body'; B.appendChild(body);
      ({ card: stepCard, ex: stepEx, mission: stepMission, words: stepWords, end: stepEnd })[s.k](body, s);
    }
    function teardownStep() { app.charts.forEach((c) => c.destroy()); app.charts = []; app.hush(); const fb = $('.fb'); fb && fb.remove(); }
    function nextStep() { idx++; show(); }

    function stepCard(body, s) {
      const c = s.c;
      body.innerHTML = `<div class="row" style="justify-content:space-between"><span class="kicker">${lesson.emoji || '📘'} ${esc(lesson.title)} · ${s.i + 1}/${lesson.cards.length}</span><button class="speak" id="spk">🔊 Écouter</button></div><h2>${c.t}</h2><div class="${c.chart ? 'cgrid' : ''}">${c.chart ? '<div class="chartbox" id="cb"></div>' : ''}<div><ul class="pts">${c.pts.map((p, k) => `<li style="animation-delay:${0.15 + k * 0.18}s"><span>${p}</span></li>`).join('')}</ul>${c.tip ? `<div class="tip" style="animation-delay:${0.2 + c.pts.length * 0.18}s">💡 ${c.tip}</div>` : ''}</div></div><div class="lp-foot"><button class="btn full" id="nx">Suivant →</button></div>`;
      if (c.chart) mountChart($('#cb', body), TA.SC[c.chart]());
      $('#nx', body).onclick = () => { app.sfx('tap'); nextStep(); };
      let speaking = false;
      $('#spk', body).onclick = (e) => { if (speaking) { app.hush(); speaking = false; e.target.textContent = '🔊 Écouter'; return; } speaking = true; e.target.textContent = '⏹ Stop'; app.say(c.t + '. ' + c.pts.join('. ') + (c.tip ? '. Astuce : ' + c.tip : ''), () => { speaking = false; e.target.textContent = '🔊 Écouter'; }); };
    }

    function stepEx(body, s) {
      renderEx(body, s.e, s.quiz, (ok) => { if (ok) good++; nextStep(); });
    }

    function stepMission(body) {
      body.innerHTML = `<span class="kicker">🎯 Mission pratique</span><h2>À toi sur TradingView</h2><p class="mut" style="margin-top:-6px">Le meilleur moyen d'apprendre : le faire toi-même. Coche chaque étape.</p><a class="tvbtn" href="${TA.TV}" target="_blank" rel="noopener"><span>📈</span>Ouvrir BTCUSD sur TradingView ↗</a><div class="mission">${lesson.mission.map((m, k) => `<div class="check" data-k="${k}" style="animation:ptIn .5s ${0.1 + k * 0.12}s both"><i></i><div>${m}</div></div>`).join('')}</div><div class="lp-foot"><button class="btn full" id="nx">Continuer →</button><div class="mut" style="text-align:center;font-size:13px;margin-top:10px">Tu peux aussi le faire plus tard 😉</div></div>`;
      body.querySelectorAll('.check').forEach((c) => (c.onclick = () => { c.classList.toggle('on'); c.querySelector('i').textContent = c.classList.contains('on') ? '✓' : ''; app.sfx('tap'); }));
      $('#nx', body).onclick = nextStep;
    }

    function stepWords(body) {
      const ws = lesson.words.map((w) => TA.GLOSS.find((g) => g.w === w)).filter(Boolean);
      let k = 0;
      body.innerHTML = `<span class="kicker">📖 Vocabulaire de la leçon</span><h2>Les mots à retenir</h2><p class="mut" style="margin-top:-6px">Touche la carte pour la retourner.</p><div id="fl"></div><div class="row" style="justify-content:center;gap:10px;margin:6px 0 14px"><button class="chip" id="pv">←</button><b id="ct"></b><button class="chip" id="nv">→</button></div><div class="wordsmini">${ws.map((w) => `<span class="chip">${esc(w.w)}</span>`).join('')}</div><div class="lp-foot"><button class="btn full" id="nx">Terminer la leçon 🏁</button></div>`;
      const draw = () => { const w = ws[k]; $('#fl', body).innerHTML = flipCard(w); $('#ct', body).textContent = `${k + 1}/${ws.length}`; const f = $('.flip', body); f.onclick = () => { f.classList.toggle('on'); app.sfx('tap'); }; };
      $('#pv', body).onclick = () => { k = (k - 1 + ws.length) % ws.length; draw(); };
      $('#nv', body).onclick = () => { k = (k + 1) % ws.length; draw(); };
      $('#nx', body).onclick = nextStep;
      draw();
    }

    function stepEnd(body) {
      const ratio = scored ? good / scored : 1, stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
      const gain = good * 10 + (opts.defi ? 30 : 20);
      const first = opts.defi ? !state.defi[today()] : !state.done[lesson.id];
      const xp = opts.noSave ? good * 3 : first ? gain : Math.round(gain / 3);
      if (opts.defi) state.defi[today()] = { good, n: scored };
      else if (opts.noSave) { /* quiz libre */ }
      else { const prev = state.done[lesson.id]; state.done[lesson.id] = { stars: Math.max(stars, prev ? prev.stars : 0), at: Date.now() }; }
      addXP(xp);
      $('#lpP').style.width = '100%';
      const nl = opts.defi || opts.noSave ? null : L[L.indexOf(lesson) + 1];
      const msg = stars === 3 ? 'Parfait, tu maîtrises ! 🔥' : stars === 2 ? 'Très bien ! Encore un peu de pratique 💪' : 'C\'est un début ! Refais-la pour progresser 📚';
      body.innerHTML = `<div class="end"><div class="trophy">${stars === 3 ? '🏆' : stars === 2 ? '🥈' : '🎓'}</div><h2 style="margin:8px 0 0">${opts.defi ? 'Défi terminé !' : opts.noSave ? 'Quiz terminé !' : 'Leçon terminée !'}</h2><div class="st">${[0, 1, 2].map((k) => `<span style="animation-delay:${0.3 + k * 0.2}s;color:${k < stars ? 'var(--gold)' : 'rgba(148,163,184,.3)'}">★</span>`).join('')}</div><p class="mut">${good}/${scored} bonnes réponses · ${msg}</p><div class="xpgain">+${xp} XP ⚡</div><div style="display:flex;flex-direction:column;gap:10px">${nl ? `<button class="btn full" id="nl">Leçon suivante : ${esc(nl.title)} →</button>` : ''}${!opts.defi && !opts.noSave && TA.VIDEOS.find((v) => v.lesson === lesson.id) ? `<button class="btn ghost full" id="vd">🎬 Voir la vidéo de ce thème</button>` : ''}<button class="btn ghost full" id="bk">${opts.defi ? 'Retour à l\'accueil' : opts.noSave ? 'Retour au lexique' : 'Retour au parcours'}</button></div></div>`;
      app.sfx('win'); setTimeout(app.confetti, 250);
      if (nl) $('#nl', body).onclick = () => go('#/lesson/' + nl.id);
      const vb = $('#vd', body); if (vb) vb.onclick = () => go('#/video/' + TA.VIDEOS.find((v) => v.lesson === lesson.id).id);
      $('#bk', body).onclick = () => go(opts.back || (opts.defi ? '#/home' : '#/path'));
    }
    show();
  }

  function flipCard(w) { return `<div class="flip"><div class="in"><div class="f">${esc(w.w)}<small>${w.cat} · touche pour voir</small></div><div class="b"><div>${esc(w.d)}</div><em>💬 ${esc(w.ex)}</em></div></div></div>`; }

  /* ----- moteur d'exercices ----- */
  const OK = ['Bien joué ! 🔥', 'Parfait ! 💎', 'Exact ! 🎯', 'Trop fort ! 🚀', 'Validé ! ✅'];
  const KO = ['Pas tout à fait 🤏', 'Presque ! 💪', 'Raté, mais on apprend 📚'];
  function renderEx(body, e, isQuiz, done) {
    const kick = isQuiz ? '🧠 Quiz' : { choice: '✏️ Exercice', tf: '✏️ Vrai ou faux ?', predict: '🔮 Prédiction', tapPrice: '👆 Sur le graphique', tapCandle: '👆 Sur le graphique', calc: '🧮 Calcul' }[e.k];
    body.innerHTML = `<span class="kicker">${kick}</span><div class="q">${e.q}</div><div class="${e.chart ? 'cgrid' : ''}">${e.chart ? '<div class="chartbox" id="cb"></div>' : ''}<div><div id="ans"></div><div class="lp-foot" id="ft"></div></div></div>`;
    let chart = null, scene = null, answered = false;
    if (e.chart) {
      scene = e.chart();
      chart = mountChart($('#cb', body), scene, { bare: !!e.bare || scene.hideFrom != null });
    }
    const A = $('#ans', body), F = $('#ft', body);
    const feedback = (ok, extra) => {
      if (answered) return; answered = true;
      app.sfx(ok ? 'ok' : 'ko'); try { navigator.vibrate(ok ? 20 : [30, 40, 30]); } catch (er) {}
      if (chart) { if (chart.hideFrom != null) chart.revealRest(() => chart.showOverlays()); else chart.showOverlays(); }
      const why = (extra ? extra + ' ' : '') + (e.why || '');
      const fb = document.createElement('div');
      fb.className = 'fb ' + (ok ? 'ok' : 'ko');
      fb.innerHTML = `<h3>${ok ? pick(OK) : pick(KO)}</h3>${why.trim() ? `<p>${why}</p>` : ''}<button class="btn full ${ok ? 'green' : 'red'}">Continuer</button>`;
      setTimeout(() => { document.body.appendChild(fb); fb.querySelector('button').onclick = () => { fb.remove(); done(ok); }; }, chart && chart.hideFrom != null ? 1500 : 250);
    };
    if (e.k === 'choice' || e.k === 'tf') {
      const opts = e.k === 'tf' ? ['Vrai ✅', 'Faux ❌'] : e.opts;
      const ans = e.k === 'tf' ? (e.a ? 0 : 1) : e.a;
      A.innerHTML = `<div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}" style="animation:ptIn .4s ${i * 0.07}s both">${o}</button>`).join('')}</div>`;
      A.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
        if (answered) return; const i = +b.dataset.i;
        A.querySelectorAll('.opt').forEach((x) => { if (+x.dataset.i === ans) x.classList.add('good'); });
        if (i !== ans) b.classList.add('bad');
        feedback(i === ans, i !== ans && e.k === 'choice' ? `Bonne réponse : <b>${strip(opts[ans])}</b>.` : '');
      }));
    } else if (e.k === 'predict') {
      A.innerHTML = `<div class="updown"><button class="opt" data-v="up">⬆️ Hausse</button><button class="opt" data-v="down">⬇️ Baisse</button></div>`;
      A.querySelectorAll('.opt').forEach((b) => (b.onclick = () => { if (answered) return; const ok = b.dataset.v === e.a; b.classList.add(ok ? 'good' : 'bad'); feedback(ok); }));
    } else if (e.k === 'tapPrice' || e.k === 'tapCandle') {
      $('#cb', body).classList.add('tap');
      const hint = document.createElement('div'); hint.className = 'hint'; hint.textContent = '👆 Touche le graphique'; $('#cb', body).appendChild(hint);
      let sel = null;
      F.innerHTML = '<button class="btn full" id="val" disabled>Valider</button>';
      chart.onTap = (t) => {
        if (answered) return; sel = t; hint.remove(); app.sfx('tap');
        chart.marks = [e.k === 'tapPrice' ? { t: 'user', p: t.p, x: t.x, color: '#fbbf24' } : { t: 'ucandle', i: t.i, color: '#fbbf24' }];
        chart.draw(performance.now());
        $('#val', body).disabled = false;
      };
      $('#val', body).onclick = () => {
        if (!sel || answered) return;
        let ok;
        if (e.k === 'tapPrice') ok = e.check ? e.check(sel.p, scene) : Math.abs(sel.p - e.target(scene)) <= (e.tol || 1.2);
        else ok = Math.abs(sel.i - e.target(scene)) <= (e.tol || 1);
        chart.marks[0].color = ok ? '#22c55e' : '#f43f5e'; chart.marks[0].label = ok ? 'Ta réponse ✓' : 'Ta réponse';
        $('#val', body).remove();
        feedback(ok, ok ? '' : 'Regarde la bonne zone qui s\'affiche sur le graphique.');
      };
    } else if (e.k === 'calc') {
      A.innerHTML = `<div class="calcin"><input id="ci" inputmode="decimal" placeholder="Ta réponse" autocomplete="off"><span>${e.unit || ''}</span></div>`;
      F.innerHTML = '<button class="btn full" id="val" disabled>Valider</button>';
      const inp = $('#ci', body);
      inp.oninput = () => { $('#val', body).disabled = !inp.value.trim(); };
      const val = () => { if (answered) return; const v = parseFloat(inp.value.replace(/\s/g, '').replace(',', '.')); const ok = !isNaN(v) && Math.abs(v - e.a) <= (e.tol || 0) + 1e-9; inp.style.borderColor = ok ? 'var(--up)' : 'var(--down)'; inp.blur(); $('#val', body).remove(); feedback(ok, ok ? '' : `Réponse : <b>${String(e.a).replace('.', ',')} ${e.unit || ''}</b>.`); };
      $('#val', body).onclick = val; inp.onkeydown = (ev) => { if (ev.key === 'Enter' && inp.value.trim()) val(); };
    }
  }

  PAGES.lesson = (id) => { const ls = L.find((x) => x.id === id); if (!ls) return go('#/path'); player(ls); };

  /* ----- Défi du jour ----- */
  PAGES.defi = () => {
    const pool = [];
    const maxI = Math.max(0, ...L.map((x, i) => (state.done[x.id] ? i : -1))) + 1;
    L.slice(0, Math.max(3, maxI + 1)).forEach((x) => x.ex.forEach((e) => pool.push(e)));
    const ex = shuffle(pool).slice(0, 6);
    const gl = shuffle(TA.GLOSS).slice(0, 2).map((g) => { const wrong = shuffle(TA.GLOSS.filter((x) => x.w !== g.w)).slice(0, 2); const opts = shuffle([g, ...wrong]); return { k: 'choice', q: `Quel mot correspond à : « ${esc(g.d)} »`, opts: opts.map((o) => o.w), a: opts.indexOf(g), why: `${g.w} : ${g.d}` }; });
    player({ id: 'defi', title: 'Défi du jour', emoji: '⚡', ex: ex.concat(gl) }, { defi: true, back: '#/home' });
  };

  /* ----- Vidéos ----- */
  function withRecap(v) {
    if (v.recap) return v; v.recap = 1;
    const body = v.scenes.filter((s) => !/Mission/.test(s.cap));
    v.scenes.splice(v.scenes.length - 1, 0, { chart: v.scenes[0].chart, cap: 'Récap 📌', pts: body.slice(0, 7).map((s) => s.cap.replace(/[^\p{L}\p{N}\s':%,.<>/=-]/gu, '').trim()), say: 'Petit récap avant de terminer. ' + body.map((s) => s.cap.replace(/[^\p{L}\p{N}\s':%,.-]/gu, '').trim()).join('. ') + '. Si tu as tout compris, tu es prêt pour la pratique.' });
    return v;
  }
  TA.VIDEOS.forEach(withRecap);
  const vDur = (v) => Math.round(v.scenes.reduce((a, s) => a + s.say.split(/\s+/).length / 2.4 + 1.6, 0));
  PAGES.videos = () => {
    const cols = ['#8b5cf6', '#22d3ee', '#22c55e', '#f472b6', '#fbbf24', '#60a5fa'];
    root.innerHTML = `<div class="page"><h1>Mini-<span class="gt">vidéos</span></h1><p class="mut" style="margin:0 0 16px">Des vidéos courtes, animées et commentées à voix haute. 2-3 min chacune. Monte le son 🔊</p><div class="vgrid">${TA.VIDEOS.map((v, i) => { const d = vDur(v); const c = cols[i % cols.length]; return `<a class="vcard" href="#/video/${v.id}" style="animation-delay:${i * 0.04}s"><div class="vthumb" style="background:radial-gradient(circle at 30% 20%, ${c}88, ${c}22 60%, transparent), #0d1426">${v.emoji}<span class="pl">▶</span>${state.seen[v.id] ? '<span class="seen pill" style="background:rgba(34,197,94,.25);color:#86efac">✓ vue</span>' : ''}</div><div class="vt"><b>${esc(v.title)}</b><small>⏱ ${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')} · ${v.scenes.length} parties</small></div></a>`; }).join('')}</div></div>`;
  };

  PAGES.video = (id) => {
    const v = TA.VIDEOS.find((x) => x.id === id); if (!v) return go('#/videos');
    withRecap(v);
    PAGES.videos();
    const el = document.createElement('div'); el.className = 'player';
    el.innerHTML = `<div class="ptop"><button class="x" id="vX">✕</button><b>${v.emoji} ${esc(v.title)}</b><button class="x" id="vV" title="Voix">${state.voice ? '🔊' : '🔇'}</button></div><div class="pbar">${v.scenes.map(() => '<i><u></u></i>').join('')}</div><div class="stage" id="stg"></div><div class="ctrls"><button id="vP">⏮</button><button class="main" id="vM">⏸</button><button id="vN">⏭</button></div><div class="startov" id="sov"><div style="text-align:center;padding:20px"><div style="font-size:64px">${v.emoji}</div><h2 style="margin:10px 0 4px">${esc(v.title)}</h2><p class="mut">${v.scenes.length} parties · voix française · sous-titres</p><button class="btn" id="go" style="margin-top:10px">▶ Lancer la vidéo</button></div></div>`;
    document.body.appendChild(el);
    let k = 0, playing = false, tm = null, chart = null;
    const bars = el.querySelectorAll('.pbar u');
    const dur = (s) => Math.max(5500, (s.say.split(/\s+/).length / 2.4) * 1000 + 1200);
    function render() {
      clearTimeout(tm); app.hush();
      if (chart) chart.destroy();
      const s = v.scenes[k];
      bars.forEach((b, i) => { b.style.transition = 'none'; b.style.width = i < k ? '100%' : '0'; });
      const stg = $('#stg', el);
      stg.innerHTML = `<div class="cap" key="${k}">${s.cap}</div><div class="vpts">${s.pts.map((p, i) => `<span style="animation-delay:${0.4 + i * 0.5}s">${p}</span>`).join('')}</div><div class="chartbox" id="vc"></div><div class="sub">${esc(s.say)}</div>`;
      chart = new TA.Chart($('#vc', stg), TA.SC[s.chart](), { h: Math.min(300, Math.max(170, innerHeight * 0.3)) });
      if (playing) start();
    }
    function start() {
      const s = v.scenes[k], d = dur(s), b = bars[k];
      requestAnimationFrame(() => { b.style.transition = `width ${d}ms linear`; b.style.width = '100%'; });
      const adv = () => { if (!playing) return; if (k < v.scenes.length - 1) { k++; render(); } else finish(); };
      if (state.voice && window.speechSynthesis) { const t0 = Date.now(); app.say(s.say, () => { if (!playing) return; const el = Date.now() - t0; clearTimeout(tm); tm = setTimeout(adv, el < d * 0.45 ? d - el : 1200); }); tm = setTimeout(adv, d + 8000); }
      else tm = setTimeout(adv, d);
    }
    function finish() {
      playing = false; $('#vM', el).textContent = '▶';
      if (!state.seen[v.id]) { state.seen[v.id] = 1; addXP(15); }
      app.save(); app.sfx('win'); app.confetti();
      const ov = document.createElement('div'); ov.className = 'startov';
      const vi = TA.VIDEOS.indexOf(v), nv = TA.VIDEOS[vi + 1];
      ov.innerHTML = `<div style="text-align:center;padding:20px;max-width:380px"><div style="font-size:64px">🎉</div><h2 style="margin:8px 0">Vidéo terminée !</h2><div class="xpgain">+15 XP ⚡</div><div style="display:flex;flex-direction:column;gap:10px"><button class="btn full" id="toL">✏️ Pratiquer : faire la leçon</button>${nv ? `<button class="btn ghost full" id="toN">Vidéo suivante : ${esc(nv.title)} →</button>` : ''}<button class="btn ghost full" id="toB">Retour aux vidéos</button></div></div>`;
      el.appendChild(ov);
      $('#toL', ov).onclick = () => { el.remove(); go('#/lesson/' + v.lesson); };
      if (nv) $('#toN', ov).onclick = () => { el.remove(); go('#/video/' + nv.id); };
      $('#toB', ov).onclick = () => { el.remove(); go('#/videos'); };
    }
    const toggle = () => { playing = !playing; $('#vM', el).textContent = playing ? '⏸' : '▶'; if (playing) render(); else { clearTimeout(tm); app.hush(); const b = bars[k]; const w = getComputedStyle(b).width; b.style.transition = 'none'; b.style.width = w; } };
    $('#go', el).onclick = () => { $('#sov', el).remove(); playing = true; $('#vM', el).textContent = '⏸'; render(); };
    $('#vM', el).onclick = toggle;
    $('#vN', el).onclick = () => { if (k < v.scenes.length - 1) { k++; render(); } else finish(); };
    $('#vP', el).onclick = () => { k = Math.max(0, k - 1); render(); };
    $('#vV', el).onclick = () => { state.voice = !state.voice; app.save(); $('#vV', el).textContent = state.voice ? '🔊' : '🔇'; if (!state.voice) app.hush(); if (playing) render(); };
    $('#vX', el).onclick = () => { el.remove(); go('#/videos'); };
    app.cleanup.push(() => { clearTimeout(tm); playing = false; if (chart) chart.destroy(); el.remove(); });
    render(); playing = false; $('#vM', el).textContent = '▶';
  };

  /* ----- Lexique ----- */
  let lexCat = 'Tous', lexQ = '';
  PAGES.lex = () => {
    const kn = Object.keys(state.known).length;
    root.innerHTML = `<div class="page"><h1>Le <span class="gt">lexique</span></h1><p class="mut" style="margin:0 0 12px">${TA.GLOSS.length} mots du trading expliqués simplement · ⭐ ${kn} maîtrisés</p><div class="grid2" style="margin-bottom:12px"><a class="btn" href="#/flash">🃏 Flashcards</a><a class="btn ghost" href="#/lexquiz">❓ Quiz</a></div><input class="search" id="q" placeholder="🔎 Chercher un mot (ex : spread, RSI…)" value="${esc(lexQ)}"><div class="chips">${TA.GCATS.map((c) => `<button class="chip ${c === lexCat ? 'on' : ''}" data-c="${c}">${c}</button>`).join('')}</div><div id="lst" style="margin-top:8px"></div></div>`;
    const draw = () => {
      const q = lexQ.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const ls = TA.GLOSS.filter((g) => (lexCat === 'Tous' || g.cat === lexCat) && (!q || norm(g.w).includes(q) || norm(g.d).includes(q)));
      $('#lst').innerHTML = ls.length ? ls.map((g, i) => `<div class="term" style="animation-delay:${Math.min(i, 12) * 0.03}s"><div class="h"><b>${esc(g.w)}</b><div class="row"><span class="pill">${g.cat}</span><button class="k ${state.known[g.w] ? 'on' : ''}" data-w="${esc(g.w)}">⭐</button></div></div><p>${esc(g.d)}</p><em>💬 ${esc(g.ex)}</em></div>`).join('') : '<p class="mut">Aucun mot trouvé.</p>';
      root.querySelectorAll('.k').forEach((b) => (b.onclick = () => { const w = b.dataset.w; if (state.known[w]) delete state.known[w]; else state.known[w] = 1; app.save(); b.classList.toggle('on'); app.sfx('tap'); }));
    };
    $('#q').oninput = (e) => { lexQ = e.target.value; draw(); };
    root.querySelectorAll('.chips .chip').forEach((b) => (b.onclick = () => { lexCat = b.dataset.c; root.querySelectorAll('.chips .chip').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
    draw();
  };

  PAGES.flash = () => {
    let deck = shuffle(TA.GLOSS.filter((g) => !state.known[g.w])); if (!deck.length) deck = shuffle(TA.GLOSS);
    let k = 0, okN = 0;
    root.innerHTML = `<div class="page"><div class="row" style="justify-content:space-between"><h1>Flash<span class="gt">cards</span></h1><a class="x" href="#/lex">✕</a></div><p class="mut" style="margin:0 0 14px">Devine la définition, puis retourne la carte.</p><div id="fc"></div></div>`;
    const draw = () => {
      if (k >= Math.min(deck.length, 15)) { $('#fc').innerHTML = `<div class="end"><div class="trophy">🃏</div><h2>Série terminée !</h2><p class="mut">${okN} mots connus sur ${Math.min(deck.length, 15)}</p><div class="xpgain">+${okN * 2} XP ⚡</div><div style="display:flex;flex-direction:column;gap:10px"><button class="btn full" id="ag">Nouvelle série</button><a class="btn ghost full" href="#/lex">Retour au lexique</a></div></div>`; addXP(okN * 2); app.confetti(); $('#ag').onclick = route; return; }
      const w = deck[k];
      $('#fc').innerHTML = `<div class="mut" style="text-align:center;font-weight:800;margin-bottom:8px">${k + 1} / ${Math.min(deck.length, 15)}</div>${flipCard(w)}<div class="grid2"><button class="btn red" id="no">🔁 À revoir</button><button class="btn green" id="yes">✅ Je savais</button></div>`;
      const f = $('.flip'); f.style.height = '260px'; f.onclick = () => { f.classList.toggle('on'); app.sfx('tap'); };
      $('#no').onclick = () => { k++; draw(); };
      $('#yes').onclick = () => { state.known[w.w] = 1; okN++; app.save(); app.sfx('ok'); k++; draw(); };
    };
    draw();
  };

  PAGES.lexquiz = () => {
    const qs = shuffle(TA.GLOSS).slice(0, 10).map((g) => { const wrong = shuffle(TA.GLOSS.filter((x) => x.w !== g.w && x.cat === g.cat)).slice(0, 3); const opts = shuffle([g, ...wrong]); return { k: 'choice', q: `« ${esc(g.d)} »<br><span class="mut" style="font-size:15px">C'est quel mot ?</span>`, opts: opts.map((o) => o.w), a: opts.indexOf(g), why: `💬 ${esc(g.ex)}` }; });
    player({ id: 'lexquiz', title: 'Quiz du lexique', emoji: '📖', ex: qs }, { defi: false, back: '#/lex', noSave: true });
  };

  /* ----- Calculatrice ----- */
  PAGES.calc = () => {
    root.innerHTML = `<div class="page"><h1>Calculatrice <span class="gt">de position</span></h1><p class="mut" style="margin:0 0 14px">L'outil des pros : combien acheter pour ne risquer que ce que tu as décidé.</p>
      <div class="grid2"><div class="field"><label>Capital (€)</label><input id="c1" inputmode="decimal" value="${state.calc ? state.calc[0] : 10000}"></div><div class="field"><label>Risque par trade (%)</label><input id="c2" inputmode="decimal" value="${state.calc ? state.calc[1] : 1}"></div></div>
      <div class="grid2"><div class="field"><label>Prix d'entrée ($)</label><input id="c3" inputmode="decimal" value="${state.calc ? state.calc[2] : 60000}"></div><div class="field"><label>Stop loss ($)</label><input id="c4" inputmode="decimal" value="${state.calc ? state.calc[3] : 59400}"></div></div>
      <div class="field"><label>Ratio R:R visé (1:?)</label><input id="c5" inputmode="decimal" value="${state.calc ? state.calc[4] : 2}"></div>
      <div class="res" id="cr"></div>
      <div class="card" style="margin-top:14px;font-size:14px;line-height:1.5">📐 <b>Formule :</b> taille = (capital × risque %) ÷ |entrée − stop loss|<br>🎯 <b>Take profit</b> = entrée ± R:R × distance du stop.</div></div>`;
    const calc = () => {
      const v = [1, 2, 3, 4, 5].map((i) => parseFloat(($('#c' + i).value || '').replace(/\s/g, '').replace(',', '.')));
      state.calc = v; app.save();
      const [cap, r, en, sl, rr] = v; const risk = (cap * r) / 100, dist = Math.abs(en - sl);
      if (!(cap > 0 && r > 0 && en > 0 && sl > 0 && dist > 0)) { $('#cr').innerHTML = '<span class="mut">Remplis tous les champs 👆</span>'; return; }
      const size = risk / dist, long = en > sl, tp = long ? en + rr * dist : en - rr * dist;
      $('#cr').innerHTML = `<div class="mut" style="font-weight:700">Taille de position</div><div class="big">${size.toLocaleString('fr-FR', { maximumFractionDigits: 4 })} <small style="font-size:18px">BTC</small></div><div style="margin-top:8px;line-height:1.7">${long ? '🟢 Long' : '🔴 Short'} · valeur ≈ <b>${Math.round(size * en).toLocaleString('fr-FR')} $</b><br>Perte max si SL touché : <b style="color:var(--down)">−${risk.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} €</b><br>Take profit (1:${rr || 0}) : <b style="color:var(--up)">${tp.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} $</b> → gain <b style="color:var(--up)">+${(risk * (rr || 0)).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} €</b></div>`;
    };
    root.querySelectorAll('input').forEach((i) => (i.oninput = calc));
    calc();
  };

  /* ----- Profil ----- */
  PAGES.profile = () => {
    const rk = rank(state.xp), seen = Object.keys(state.seen).length, st = state.sim || { trades: [] };
    const sw = (id, on, label) => `<div class="toggle" id="${id}"><span>${label}</span><span class="sw ${on ? 'on' : ''}"></span></div>`;
    root.innerHTML = `<div class="page"><div class="row" style="justify-content:space-between"><h1>Profil</h1><a class="x" href="#/home">✕</a></div>
      <div class="card" style="text-align:center;padding:24px"><div style="font-size:56px">${rk.emo}</div><h2 style="margin:6px 0 2px">Solal</h2><div class="mut">${rk.name} · ${state.xp} XP</div></div>
      <div class="grid2" style="margin-top:12px"><div class="stat"><small>Leçons finies</small><b>${Object.keys(state.done).length}/${L.length}</b></div><div class="stat"><small>Vidéos vues</small><b>${seen}/${TA.VIDEOS.length}</b></div><div class="stat"><small>Mots maîtrisés</small><b>${Object.keys(state.known).length}</b></div><div class="stat"><small>Trades simulés</small><b>${(st.trades || []).length}</b></div></div>
      <h2>Réglages</h2>${sw('tV', state.voice, '🔊 Voix dans les vidéos')}${sw('tS', state.sound, '🎵 Sons et effets')}${sw('tU', state.unlockAll, '🔓 Débloquer toutes les leçons')}
      <a class="toggle" href="#/sync"><span>🔗 Relier mes appareils (iPhone ↔ Chromebook)</span><span>›</span></a>
      <a class="toggle" href="#/install"><span>📲 Installer l'app (iPhone / Chromebook)</span><span>›</span></a>
      <button class="chip" id="rst" style="margin-top:12px">🗑️ Remettre ma progression à zéro</button>
      <p class="mut" style="font-size:12px;margin-top:20px;line-height:1.5">⚠️ Trader Academy est un outil d'apprentissage. Le trading avec levier comporte un risque élevé de perte. Entraîne-toi en démo avant tout argent réel.</p></div>`;
    const bind = (id, key) => ($('#' + id).onclick = () => { state[key] = !state[key]; app.save(); $('#' + id + ' .sw').classList.toggle('on', state[key]); app.sfx('tap'); });
    bind('tV', 'voice'); bind('tS', 'sound'); bind('tU', 'unlockAll');
    $('#rst').onclick = () => { if (confirm('Effacer toute ta progression ?')) { localStorage.removeItem(KEY); location.hash = '#/home'; location.reload(); } };
  };

  /* ----- Installation ----- */
  PAGES.install = () => {
    root.innerHTML = `<div class="page"><div class="row" style="justify-content:space-between"><h1>Installer <span class="gt">l'app</span></h1><a class="x" href="#/home">✕</a></div>
      <h2>📱 Sur iPhone</h2><div class="card"><div class="mission">${['Ouvre ce lien dans <b>Safari</b> (pas Chrome).', 'Touche le bouton <b>Partager</b> (carré avec flèche ⬆️).', 'Choisis <b>« Sur l\'écran d\'accueil »</b>.', 'Touche <b>Ajouter</b> : l\'icône apparaît, l\'app s\'ouvre en plein écran.'].map((t, i) => `<div class="check on"><i>${i + 1}</i><div>${t}</div></div>`).join('')}</div></div>
      <h2>💻 Sur Chromebook</h2><div class="card"><div class="mission">${['Ouvre ce lien dans <b>Chrome</b>.', 'Clique sur l\'icône <b>Installer</b> ⊕ à droite de la barre d\'adresse.', 'Ou : menu <b>⋮</b> → <b>Caster, enregistrer et partager</b> → <b>Installer la page en tant qu\'application</b>.', 'L\'app apparaît dans ton lanceur et ta barre d\'étagère. Clic droit → <b>Épingler</b>.'].map((t, i) => `<div class="check on"><i>${i + 1}</i><div>${t}</div></div>`).join('')}</div></div>
      ${deferred ? '<button class="btn full" id="ins" style="margin-top:16px">⬇️ Installer maintenant</button>' : ''}
      <p class="mut" style="font-size:13px;margin-top:16px">Ta progression est enregistrée sur chaque appareil séparément.</p></div>`;
    const b = $('#ins'); if (b) b.onclick = async () => { deferred.prompt(); await deferred.userChoice; deferred = null; route(); };
  };

  let deferred = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });

  /* ----- Synchronisation entre appareils ----- */
  const b64e = (str) => btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b64d = (str) => decodeURIComponent(escape(atob(str.replace(/-/g, '+').replace(/_/g, '/'))));
  function packState() {
    const d = {}; Object.entries(state.done).forEach(([k, v]) => (d[k] = v.stars));
    return b64e(JSON.stringify({ v: 1, x: state.xp, d, s: Object.keys(state.seen), k: Object.keys(state.known), st: state.streak, l: state.lastDay, df: state.defi, sim: state.sim, t: Date.now() }));
  }
  function unpack(code) {
    code = String(code || '').trim();
    const m = code.match(/#\/sync\/([A-Za-z0-9_-]+)/); if (m) code = m[1];
    code = code.replace(/[^A-Za-z0-9_-]/g, '');
    const o = JSON.parse(b64d(code)); if (!o || o.v !== 1) throw new Error('code');
    return o;
  }
  function merge(o) {
    Object.entries(o.d || {}).forEach(([k, st]) => { const p = state.done[k]; if (!p || p.stars < st) state.done[k] = { stars: st, at: Date.now() }; });
    state.xp = Math.max(state.xp, o.x || 0);
    (o.s || []).forEach((k) => (state.seen[k] = 1));
    (o.k || []).forEach((k) => (state.known[k] = 1));
    Object.assign(state.defi, o.df || {});
    if ((o.l || '') > (state.lastDay || '')) { state.lastDay = o.l; state.streak = o.st || 0; } else if (o.l === state.lastDay) state.streak = Math.max(state.streak, o.st || 0);
    const est = Object.values(state.done).reduce((a, v) => a + 50 + v.stars * 10, 0) + Object.keys(state.seen).length * 15 + Object.keys(state.defi).length * 60 + Object.keys(state.known).length * 2;
    state.xp = Math.max(state.xp, est);
    if (o.sim && (!state.sim || (o.sim.trades || []).length > (state.sim.trades || []).length)) state.sim = o.sim;
    app.save();
  }
  /* ----- Synchro automatique en ligne (Supabase) ----- */
  const CL = TA.CLOUD || {};
  const cloudReady = () => !!(CL.url && CL.key);
  const cloudOn = () => cloudReady() && !!state.syncId;
  const ALPH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const newCode = () => { const a = new Uint32Array(12); crypto.getRandomValues(a); return Array.from(a, (x) => ALPH[x % ALPH.length]).join(''); };
  const fmtCode = (c) => (c || '').replace(/(.{4})(?=.)/g, '$1-');
  const normCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  function packObj() { const d = {}; Object.entries(state.done).forEach(([k, v]) => (d[k] = v.stars)); return { v: 1, x: state.xp, d, s: Object.keys(state.seen), k: Object.keys(state.known), st: state.streak, l: state.lastDay, df: state.defi, sim: state.sim, t: Date.now() }; }
  async function rpc(fn, body) {
    const r = await fetch(CL.url.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: CL.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }
  let syncing = false;
  app.cloudSync = async (silent) => {
    if (!cloudOn() || syncing || !navigator.onLine) return false;
    syncing = true; inSync = true;
    try {
      const before = JSON.stringify(packObj().d) + state.xp + Object.keys(state.seen).length + Object.keys(state.known).length;
      const remote = await rpc('get_progress', { p_k: state.syncId });
      if (remote && remote.v === 1) merge(remote);
      await rpc('save_progress', { p_k: state.syncId, p_data: packObj() });
      state.lastSync = Date.now(); state.syncErr = ''; saveLocal();
      const after = JSON.stringify(packObj().d) + state.xp + Object.keys(state.seen).length + Object.keys(state.known).length;
      if (before !== after) { if (!silent) app.toast('Progression synchronisée ☁️'); const pg = (location.hash.replace(/^#\/?/, '') || 'home').split('/')[0]; if (['home', 'path', 'profile', 'videos', 'lex'].includes(pg)) route(); }
      else if (!silent) app.toast('Tout est à jour ☁️');
      return true;
    } catch (e) { state.syncErr = String(e.message || e); saveLocal(); if (!silent) app.toast('Synchro impossible pour le moment 📶'); return false; }
    finally { syncing = false; inSync = false; }
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') app.cloudSync(true); });
  window.addEventListener('online', () => app.cloudSync(true));
  setTimeout(() => app.cloudSync(true), 800);

  app.pack = packState;
  PAGES.sync = (arg) => {
    const link = () => location.origin + location.pathname + '#/sync/' + packState();
    let incoming = null;
    if (arg) { try { incoming = unpack(arg); } catch (e) { incoming = null; } }
    const inc = incoming ? `<div class="card" style="border-color:rgba(34,197,94,.5);margin-bottom:16px"><b>📥 Progression reçue</b><div class="mut" style="margin:6px 0 12px;font-size:14px">${Object.keys(incoming.d || {}).length} leçons · ${incoming.x || 0} XP · ${(incoming.s || []).length} vidéos · ${(incoming.k || []).length} mots</div><button class="btn green full" id="mg">Fusionner avec cet appareil</button></div>` : '';
    const t = state.lastSync ? new Date(state.lastSync).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
    const auto = !cloudReady() ? '' : state.syncId
      ? `<div class="card" style="border-color:rgba(34,211,238,.45);margin-bottom:18px"><b>☁️ Synchro automatique activée</b><div class="mut" style="font-size:13.5px;margin:6px 0 10px">Ta progression se met à jour toute seule sur tous tes appareils reliés.<br>Dernière synchro : ${t}${state.syncErr ? ' · ⚠️ ' + esc(state.syncErr) : ''}</div><div class="mut" style="font-size:13px;font-weight:700">Ton code (à taper sur l'autre appareil)</div><div style="font-size:28px;font-weight:900;letter-spacing:2px;margin:4px 0 12px" class="gt">${fmtCode(state.syncId)}</div><div class="grid2"><button class="btn" id="cs">🔄 Synchroniser</button><button class="btn ghost" id="cc">📋 Copier le code</button></div><button class="chip" id="cx" style="margin-top:12px">Déconnecter cet appareil</button></div>`
      : `<div class="card" style="border-color:rgba(34,211,238,.45);margin-bottom:18px"><b>☁️ Synchro automatique</b><div class="mut" style="font-size:13.5px;margin:6px 0 12px">Active-la sur un appareil, puis tape le code sur l'autre. Ensuite tout se synchronise tout seul.</div><button class="btn full" id="ca">✨ Activer sur cet appareil</button><div class="mut" style="text-align:center;margin:12px 0 8px;font-size:13px">— ou, si tu as déjà un code —</div><div class="calcin"><input id="cj" placeholder="XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" style="font-size:18px;letter-spacing:1px"></div><button class="btn green full" id="cjb" style="margin-top:10px">🔗 Relier avec ce code</button></div>`;
    root.innerHTML = `<div class="page"><div class="row" style="justify-content:space-between"><h1>Relier <span class="gt">mes appareils</span></h1><a class="x" href="#/home">✕</a></div>${auto}${cloudReady() ? '<h2 style="margin-top:6px">📴 Sans internet (manuel)</h2>' : ''}
      <p class="mut" style="margin:0 0 16px">Ta progression est fusionnée : tu gardes le meilleur des deux appareils (leçons, étoiles, XP, vidéos, mots). Rien n'est envoyé sur internet.</p>${inc}
      <h2>1️⃣ Sur l'appareil où tu as progressé</h2>
      <button class="btn full" id="sh">📤 Envoyer ma progression</button>
      <div class="mut" style="font-size:13px;margin:8px 0 0">Envoie-le-toi par message, e-mail ou AirDrop. Ou copie le code ci-dessous.</div>
      <button class="chip" id="cp" style="margin-top:10px">📋 Copier le code</button>
      <h2>2️⃣ Sur l'autre appareil</h2>
      <div class="card" style="font-size:14.5px;line-height:1.5;margin-bottom:12px">Ouvre l'app (depuis l'icône de l'écran d'accueil), va dans <b>Profil → Relier mes appareils</b>, et colle le code ou le lien ici 👇</div>
      <textarea class="search" id="code" rows="3" placeholder="Colle le code ou le lien ici" style="resize:none;font-size:14px"></textarea>
      <button class="btn green full" id="imp" style="margin-top:10px" disabled>📥 Recevoir la progression</button>
      <div class="card" style="margin-top:18px;font-size:13.5px;line-height:1.5">💡 <b>Astuce iPhone :</b> l'app de l'écran d'accueil et Safari ne partagent pas leurs données. Colle toujours le code <b>dans l'app</b> elle-même. Fais un échange dans les deux sens de temps en temps pour garder les deux à jour.</div></div>`;
    const bindAuto = () => {
      const ca = $('#ca'); if (ca) ca.onclick = async () => { state.syncId = newCode(); saveLocal(); const ok = await app.cloudSync(true); app.toast(ok ? 'Synchro activée ☁️' : 'Code créé, synchro dès que possible 📶'); route(); };
      const cjb = $('#cjb'); if (cjb) cjb.onclick = async () => { const c = normCode($('#cj').value); if (c.length !== 12) return app.toast('Le code fait 12 caractères 🤔'); state.syncId = c; saveLocal(); const ok = await app.cloudSync(true); if (ok) { app.sfx('win'); app.confetti(); app.toast('Appareils reliés ✅'); } else app.toast('Code enregistré, synchro dès que possible 📶'); route(); };
      const cs = $('#cs'); if (cs) cs.onclick = async () => { await app.cloudSync(false); route(); };
      const cc = $('#cc'); if (cc) cc.onclick = async () => { try { await navigator.clipboard.writeText(fmtCode(state.syncId)); app.toast('Code copié 📋'); } catch (e) { prompt('Ton code :', fmtCode(state.syncId)); } };
      const cx = $('#cx'); if (cx) cx.onclick = () => { if (confirm('Déconnecter cet appareil ? Ta progression reste sur l\'appareil.')) { state.syncId = ''; saveLocal(); route(); } };
    };
    bindAuto();
    if (incoming) $('#mg').onclick = () => { merge(incoming); app.sfx('win'); app.confetti(); app.toast('Progression fusionnée ✅'); history.replaceState(null, '', '#/home'); route(); };
    else if (arg) app.toast('Code invalide 🤔');
    $('#sh').onclick = async () => {
      const url = link();
      try { if (navigator.share) { await navigator.share({ title: 'Ma progression Trader Academy', text: 'Ouvre ce lien ou colle-le dans Profil → Relier mes appareils', url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(url); app.toast('Lien copié 📋'); } catch (e) { prompt('Copie ce lien :', url); }
    };
    $('#cp').onclick = async () => { const c = packState(); try { await navigator.clipboard.writeText(c); app.toast('Code copié 📋'); } catch (e) { prompt('Copie ce code :', c); } };
    const ta = $('#code'); ta.oninput = () => { $('#imp').disabled = !ta.value.trim(); };
    $('#imp').onclick = () => {
      try { const o = unpack(ta.value); merge(o); app.sfx('win'); app.confetti(); app.toast('Progression fusionnée ✅'); go('#/home'); }
      catch (e) { app.sfx('ko'); app.toast('Code invalide 🤔 Recopie-le en entier'); }
    };
  };

  PAGES.sim = () => TA.simPage(root, app);

  route();
})();
