/* Trader Academy — simulateur de trading (marché rejoué bougie par bougie) */
(function () {
  const TA = window.TA;
  const WIN = 60;

  TA.genMarket = function (seed) {
    const R = TA.rng(seed);
    const pts = [[0, 100]]; let i = 0, p = 100;
    while (i < 260) {
      const L = 10 + Math.floor(R() * 26), t = R();
      let target;
      if (t < 0.38) target = p + L * (0.22 + R() * 0.35);
      else if (t < 0.74) target = p - L * (0.22 + R() * 0.35);
      else target = p + (R() - 0.5) * 3;
      target = Math.max(55, Math.min(170, target));
      i += L; p = target; pts.push([i, p]);
    }
    return TA.series(pts, { seed: seed + 1, noise: 0.5 + R() * 0.35 });
  };

  function atr(c, end, n = 14) { let s = 0, k = 0; for (let i = Math.max(1, end - n); i <= end; i++) { s += c[i].h - c[i].l; k++; } return s / Math.max(1, k); }

  TA.simPage = function (root, app) {
    const st = app.state;
    st.sim = st.sim || { bal: 10000, trades: [] };
    let seed = Math.floor(Math.random() * 1e6);
    let all = TA.genMarket(seed), cur = WIN, pos = null, rr = st.simRR || 2, showMA = !!st.simMA, showRSI = !!st.simRSI, timer = null, chart;

    root.innerHTML = `
      <div class="page">
        <div class="row" style="justify-content:space-between"><h1 style="font-size:26px">Simulateur 🎮</h1><button class="chip" id="sNew">🔄 Nouveau marché</button></div>
        <p class="mut" style="margin:0 0 12px">Un vrai marché rejoué bougie par bougie. Analyse, prends position, gère ton risque. Argent virtuel.</p>
        <div class="simhead">
          <div class="stat"><small>Capital</small><b id="sBal"></b></div>
          <div class="stat"><small>Réussite</small><b id="sWr"></b></div>
          <div class="stat"><small>Trades</small><b id="sN"></b></div>
        </div>
        <div class="toolrow">
          <span class="mut" style="font-size:13px;font-weight:700">R:R</span>
          ${[1, 2, 3].map((r) => `<button class="chip rr" data-r="${r}">1:${r}</button>`).join('')}
          <button class="chip" id="sMA">〰️ MM20</button><button class="chip" id="sRSI">🌡️ RSI</button>
        </div>
        <div class="chartbox" id="sChart"></div>
        <div id="sPos"></div>
        <div class="simbtns" id="sBtns">
          <button class="btn green" id="sBuy">🟢 Acheter</button>
          <button class="btn red" id="sSell">🔴 Vendre</button>
        </div>
        <div class="grid2">
          <button class="btn ghost" id="sNext">▶ Bougie suivante</button>
          <button class="btn ghost" id="sAuto">⏩ Lecture auto</button>
        </div>
        <div class="card" style="margin-top:14px;font-size:14px;line-height:1.45">
          💡 <b>Comment ça marche :</b> chaque trade risque <b>1 %</b> de ton capital. Le stop loss est placé à 1,5 × la taille moyenne des bougies (ATR) et le take profit selon ton R:R. Cherche les supports, résistances, cassures… et applique tes leçons !
        </div>
        <h2>Historique</h2>
        <div class="card hist" id="sHist"></div>
        <button class="chip" id="sReset" style="margin-top:12px">♻️ Remettre le capital à 10 000 €</button>
      </div>`;
    const $ = (s) => root.querySelector(s);

    function scene() {
      const from = cur - WIN, c = all.slice(from, cur);
      const s = { candles: c, ov: [], pad: 0.1 };
      if (showMA) s.ma = [{ p: 20, type: 'ema', color: 'gold', label: 'MM20' }];
      if (showRSI) s.pane = 'rsi';
      if (pos) s.ov.push({ t: 'trade', i: Math.max(0, pos.i - from), entry: pos.entry, sl: pos.sl, tp: pos.tp, rr: true });
      return s;
    }
    function draw() {
      if (!chart) { chart = new TA.Chart($('#sChart'), scene(), { instant: true }); app.charts.push(chart); }
      else { chart.s = scene(); chart.draw(performance.now()); }
      const tr = st.sim.trades, w = tr.filter((t) => t.r > 0).length;
      $('#sBal').textContent = Math.round(st.sim.bal).toLocaleString('fr-FR') + ' €';
      $('#sBal').style.color = st.sim.bal >= 10000 ? 'var(--up)' : 'var(--down)';
      $('#sWr').textContent = tr.length ? Math.round((w / tr.length) * 100) + ' %' : '—';
      $('#sN').textContent = tr.length;
      root.querySelectorAll('.rr').forEach((b) => b.classList.toggle('on', +b.dataset.r === rr));
      $('#sMA').classList.toggle('on', showMA); $('#sRSI').classList.toggle('on', showRSI);
      $('#sBuy').disabled = $('#sSell').disabled = !!pos;
      if (pos) {
        const last = all[cur - 1].c, r = ((last - pos.entry) * pos.dir) / Math.abs(pos.entry - pos.sl), pnl = r * pos.risk;
        $('#sPos').innerHTML = `<div class="pos"><div><b>${pos.dir > 0 ? '🟢 Long' : '🔴 Short'}</b> · entrée ${TA.fmt(pos.entry)}<br><small class="mut">SL ${TA.fmt(pos.sl)} · TP ${TA.fmt(pos.tp)} · risque ${Math.round(pos.risk)} €</small></div><div style="text-align:right"><b style="color:${pnl >= 0 ? 'var(--up)' : 'var(--down)'}">${pnl >= 0 ? '+' : ''}${Math.round(pnl)} €</b><br><button class="chip" id="sClose">Fermer</button></div></div>`;
        $('#sClose').onclick = () => close(all[cur - 1].c, 'manuel');
      } else $('#sPos').innerHTML = '';
      $('#sHist').innerHTML = tr.length ? tr.slice(-8).reverse().map((t) => `<div><span>${t.side > 0 ? '🟢 Long' : '🔴 Short'} · ${t.why}</span><b style="color:${t.r >= 0 ? 'var(--up)' : 'var(--down)'}">${t.r >= 0 ? '+' : ''}${t.r.toFixed(1)}R · ${t.pnl >= 0 ? '+' : ''}${Math.round(t.pnl)} €</b></div>`).join('') : '<span class="mut">Aucun trade pour l\'instant. Lance-toi 🚀</span>';
    }
    function open(dir) {
      const i = cur - 1, k = all[i], a = atr(all, i) * 1.5;
      const entry = k.c, sl = entry - dir * a, tp = entry + dir * a * rr;
      pos = { dir, entry, sl, tp, i, risk: st.sim.bal * 0.01 };
      app.sfx('tap'); draw();
    }
    function close(price, why) {
      const r = ((price - pos.entry) * pos.dir) / Math.abs(pos.entry - pos.sl), pnl = r * pos.risk;
      st.sim.bal += pnl; st.sim.trades.push({ side: pos.dir, r, pnl, why }); st.sim.trades = st.sim.trades.slice(-60);
      pos = null; app.save();
      if (r > 0) { app.toast(`+${r.toFixed(1)}R · +${Math.round(pnl)} € 🎉`); app.sfx('ok'); if (r >= 1.5) app.confetti(); }
      else { app.toast(`${r.toFixed(1)}R · ${Math.round(pnl)} € — ça fait partie du jeu`); app.sfx('ko'); }
      draw();
    }
    function next() {
      if (cur >= all.length) { stopAuto(); app.toast('Fin du marché 🏁 Nouveau marché !'); seed++; all = TA.genMarket(seed); cur = WIN; pos = null; draw(); return; }
      cur++;
      if (pos) {
        const k = all[cur - 1];
        const hitSL = pos.dir > 0 ? k.l <= pos.sl : k.h >= pos.sl;
        const hitTP = pos.dir > 0 ? k.h >= pos.tp : k.l <= pos.tp;
        if (hitSL) { close(pos.sl, 'stop loss'); return; }
        if (hitTP) { close(pos.tp, 'take profit'); stopAuto(); return; }
      }
      draw();
    }
    function stopAuto() { if (timer) { clearInterval(timer); timer = null; $('#sAuto').textContent = '⏩ Lecture auto'; } }
    $('#sBuy').onclick = () => open(1);
    $('#sSell').onclick = () => open(-1);
    $('#sNext').onclick = () => { stopAuto(); next(); };
    $('#sAuto').onclick = () => { if (timer) return stopAuto(); timer = setInterval(next, 450); $('#sAuto').textContent = '⏸ Pause'; };
    $('#sNew').onclick = () => { stopAuto(); seed = Math.floor(Math.random() * 1e6); all = TA.genMarket(seed); cur = WIN; pos = null; draw(); app.toast('Nouveau marché chargé 📊'); };
    $('#sMA').onclick = () => { showMA = !showMA; st.simMA = showMA; app.save(); draw(); };
    $('#sRSI').onclick = () => { showRSI = !showRSI; st.simRSI = showRSI; app.save(); chart.destroy(); chart = null; draw(); };
    root.querySelectorAll('.rr').forEach((b) => (b.onclick = () => { rr = +b.dataset.r; st.simRR = rr; app.save(); draw(); }));
    $('#sReset').onclick = () => { st.sim = { bal: 10000, trades: [] }; pos = null; app.save(); draw(); app.toast('Capital remis à 10 000 €'); };
    app.cleanup.push(stopAuto);
    draw();
  };
})();
