/* Trader Academy — moteur de graphiques (bougies, indicateurs, annotations animées) */
(function () {
  const TA = (window.TA = window.TA || {});

  /* ---------- utilitaires ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  TA.rng = rng;
  const K = 600; // échelle d'affichage : 100 -> 60 000 $
  TA.fmt = (v) => Math.round(v * K).toLocaleString('fr-FR');
  TA.fmtD = (v) => Math.round(v * K).toLocaleString('fr-FR') + ' $';

  /* Construit des bougies à partir de points de passage [index, prix, {l,h}] */
  function series(pts, o = {}) {
    const R = rng(o.seed || 7);
    const g = () => { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const noise = o.noise == null ? 0.55 : o.noise;
    const wick = o.wick == null ? 0.45 : o.wick;
    const n = pts[pts.length - 1][0] + 1;
    const close = new Array(n);
    for (let k = 0; k < pts.length - 1; k++) {
      const [i0, p0] = pts[k], [i1, p1] = pts[k + 1];
      const L = i1 - i0; if (L <= 0) continue;
      const w = [0];
      for (let j = 1; j <= L; j++) w[j] = w[j - 1] + g() * noise;
      for (let j = 0; j < L; j++) {
        const b = w[j] - (w[L] * j) / L;
        close[i0 + j] = p0 + ((p1 - p0) * j) / L + b;
      }
    }
    close[n - 1] = pts[pts.length - 1][1];
    const c = [];
    for (let i = 0; i < n; i++) {
      const cl = close[i];
      const op = i ? close[i - 1] + g() * noise * 0.12 : cl - g() * noise;
      let hi = Math.max(op, cl) + Math.abs(g()) * wick;
      let lo = Math.min(op, cl) - Math.abs(g()) * wick;
      c.push({ o: op, h: hi, l: lo, c: cl, v: 0 });
    }
    // contraintes (zones à ne pas traverser)
    (o.clamp || []).forEach(([a, b, mn, mx]) => {
      for (let i = Math.max(0, a); i <= Math.min(n - 1, b); i++) {
        const k = c[i];
        if (mn != null) { if (k.o < mn) k.o = mn + R() * 0.3; if (k.c < mn) k.c = mn + R() * 0.3; if (k.l < mn) k.l = mn - R() * 0.12; if (k.h < Math.max(k.o, k.c)) k.h = Math.max(k.o, k.c) + 0.1; }
        if (mx != null) { if (k.o > mx) k.o = mx - R() * 0.3; if (k.c > mx) k.c = mx - R() * 0.3; if (k.h > mx) k.h = mx + R() * 0.12; if (k.l > Math.min(k.o, k.c)) k.l = Math.min(k.o, k.c) - 0.1; }
      }
    });
    // mèches forcées sur les points de passage
    pts.forEach(([i, , op]) => {
      if (!op || !c[i]) return;
      const k = c[i];
      if (op.l != null) { k.l = op.l; if (k.o < op.l + 0.15) k.o = op.l + 0.3; if (k.c < op.l + 0.15) k.c = op.l + 0.4; }
      if (op.h != null) { k.h = op.h; if (k.o > op.h - 0.15) k.o = op.h - 0.3; if (k.c > op.h - 0.15) k.c = op.h - 0.4; }
      k.h = Math.max(k.h, k.o, k.c); k.l = Math.min(k.l, k.o, k.c);
    });
    Object.entries(o.custom || {}).forEach(([i, k]) => { c[+i] = Object.assign({ v: 0 }, k); if (c[+i + 1]) c[+i + 1].o = k.c; });
    // volume
    c.forEach((k, i) => { k.v = 40 + R() * 35 + (Math.abs(k.c - k.o) / Math.max(0.2, noise)) * 14; });
    Object.entries(o.vol || {}).forEach(([i, m]) => { if (c[+i]) c[+i].v *= m; });
    return c;
  }
  TA.series = series;

  /* ---------- indicateurs ---------- */
  const IND = {
    sma(c, p) { const r = []; let s = 0; c.forEach((k, i) => { s += k.c; if (i >= p) s -= c[i - p].c; r.push(i >= p - 1 ? s / p : null); }); return r; },
    ema(vals, p) { const r = []; const a = 2 / (p + 1); let e = null; vals.forEach((v, i) => { if (v == null) { r.push(null); return; } e = e == null ? v : v * a + e * (1 - a); r.push(i >= p - 1 ? e : null); }); return r; },
    rsi(c, p = 14) {
      const r = [null]; let ag = 0, al = 0;
      for (let i = 1; i < c.length; i++) {
        const d = c[i].c - c[i - 1].c, gn = Math.max(d, 0), ls = Math.max(-d, 0);
        if (i <= p) { ag += gn / p; al += ls / p; r.push(i === p ? 100 - 100 / (1 + ag / (al || 1e-9)) : null); }
        else { ag = (ag * (p - 1) + gn) / p; al = (al * (p - 1) + ls) / p; r.push(100 - 100 / (1 + ag / (al || 1e-9))); }
      }
      return r;
    },
    macd(c) {
      const cl = c.map((k) => k.c);
      const e12 = IND.ema(cl, 12), e26 = IND.ema(cl, 26);
      const m = cl.map((_, i) => (e12[i] != null && e26[i] != null ? e12[i] - e26[i] : null));
      const firstIdx = m.findIndex((x) => x != null);
      const sigRaw = IND.ema(m.slice(firstIdx), 9);
      const s = m.map((_, i) => (i < firstIdx ? null : sigRaw[i - firstIdx]));
      return { m, s, h: m.map((x, i) => (x != null && s[i] != null ? x - s[i] : null)) };
    },
  };
  TA.IND = IND;

  /* ---------- couleurs ---------- */
  const COL = { up: '#22c55e', down: '#f43f5e', grid: 'rgba(148,163,184,.08)', axis: '#64748b', text: '#cbd5e1', acc: '#8b5cf6', cyan: '#22d3ee', gold: '#fbbf24', blue: '#60a5fa', pink: '#f472b6', white: '#f8fafc' };
  TA.COL = COL;
  const named = (c) => COL[c] || c || COL.gold;

  /* ---------- rendu ---------- */
  class Chart {
    constructor(host, scene, opt = {}) {
      this.host = host; this.s = scene; this.opt = opt;
      this.cv = document.createElement('canvas');
      this.cv.className = 'chart-cv';
      host.innerHTML = ''; host.appendChild(this.cv);
      this.ctx = this.cv.getContext('2d');
      this.marks = [];
      this.hideFrom = scene.hideFrom != null ? scene.hideFrom : null;
      this.showOv = opt.bare ? false : true;
      this.t0 = performance.now();
      this.ovT0 = null;
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(host);
      this.resize();
      this.cv.addEventListener('pointerdown', (e) => this._tap(e));
      this.play();
    }
    destroy() { this.dead = true; this.ro.disconnect(); }
    resize() {
      const w = this.host.clientWidth || 320;
      const h = this.opt.h || Math.round(Math.min(420, Math.max(210, w * 0.62)));
      const d = window.devicePixelRatio || 1;
      this.W = w; this.H = h;
      this.cv.width = w * d; this.cv.height = h * d;
      this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px';
      this.ctx.setTransform(d, 0, 0, d, 0, 0);
      this.draw(performance.now());
    }
    get n() { return this.s.candles.length; }
    visN() { return this.hideFrom != null ? this.hideFrom : this.n; }
    layout() {
      const pane = this.s.pane && this.s.pane !== 'vol';
      const padR = 62, padL = 6, padT = 12, padB = 16;
      const mainH = (this.H - padT - padB) * (pane ? 0.7 : 1);
      return { padR, padL, padT, padB, plotW: this.W - padL - padR, mainH, paneT: padT + mainH + 8, paneH: this.H - padT - padB - mainH - 8 };
    }
    range() {
      const c = this.s.candles.slice(0, this.visN()); let lo = Infinity, hi = -Infinity;
      c.forEach((k) => { lo = Math.min(lo, k.l); hi = Math.max(hi, k.h); });
      const ovs = this.showOv ? this.s.ov || [] : [];
      ovs.forEach((o) => {
        ['p', 'p1', 'p2', 'entry', 'sl', 'tp'].forEach((f) => { if (typeof o[f] === 'number') { lo = Math.min(lo, o[f]); hi = Math.max(hi, o[f]); } });
      });
      const span = hi - lo || 1;
      ovs.forEach((o) => { if (o.t === 'arrow') { if (o.dir === 'down') hi = Math.max(hi, o.p + span * (o.label ? 0.24 : 0.16)); else lo = Math.min(lo, o.p - span * (o.label ? 0.24 : 0.16)); } });
      if (this.s.yr) { lo = Math.min(lo, this.s.yr[0]); hi = Math.max(hi, this.s.yr[1]); }
      const pad = (hi - lo) * (this.s.pad || 0.15) || 1;
      return [lo - pad, hi + pad];
    }
    xOf(i) { const L = this.L; return L.padL + (i + 0.5) * (L.plotW / this.n); }
    yOf(p) { const L = this.L, [lo, hi] = this.R; return L.padT + (1 - (p - lo) / (hi - lo)) * L.mainH; }
    pOf(y) { const L = this.L, [lo, hi] = this.R; return lo + (1 - (y - L.padT) / L.mainH) * (hi - lo); }
    iOf(x) { const L = this.L; return Math.floor((x - L.padL) / (L.plotW / this.n)); }
    play() {
      this.t0 = performance.now(); this.ovT0 = null; this.animating = true;
      const loop = (t) => { if (this.dead) return; this.draw(t); if (this.animating) requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
    revealRest(cb) {
      if (this.hideFrom == null) { cb && cb(); return; }
      this.revealStart = this.hideFrom; this.hideFrom = null; this.revT0 = performance.now(); this.animating = true;
      const loop = (t) => { if (this.dead) return; this.draw(t); if (this.animating) requestAnimationFrame(loop); else cb && cb(); };
      requestAnimationFrame(loop);
    }
    showOverlays() { this.showOv = true; this.ovT0 = performance.now(); this.animating = true; const loop = (t) => { if (this.dead) return; this.draw(t); if (this.animating) requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
    addMark(m) { this.marks.push(m); this.draw(performance.now()); }
    clearMarks() { this.marks = []; this.draw(performance.now()); }
    _tap(e) {
      if (!this.onTap) return;
      const r = this.cv.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (y > this.L.padT + this.L.mainH) return;
      this.onTap({ x, y, p: this.pOf(y), i: Math.max(0, Math.min(this.n - 1, this.iOf(x))) });
    }
    draw(now) {
      const ctx = this.ctx, s = this.s; if (!ctx) return;
      this.L = this.layout(); this.R = this.range();
      const L = this.L, n = this.n, cw = L.plotW / n;
      ctx.clearRect(0, 0, this.W, this.H);
      // grille + axe des prix
      ctx.font = '600 10px system-ui,-apple-system,sans-serif';
      ctx.textBaseline = 'middle';
      const [lo, hi] = this.R; const step = niceStep((hi - lo) / 5);
      for (let p = Math.ceil(lo / step) * step; p <= hi; p += step) {
        const y = this.yOf(p);
        ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L.padL, y); ctx.lineTo(L.padL + L.plotW, y); ctx.stroke();
        ctx.fillStyle = COL.axis; ctx.textAlign = 'left'; ctx.fillText(TA.fmt(p), L.padL + L.plotW + 6, y);
      }
      // animation d'apparition
      const el = now - this.t0;
      const rate = this.opt.instant ? 0 : Math.min(26, 1100 / n);
      const vis = this.visN();
      let shown = this.opt.instant ? vis : Math.min(vis, Math.floor(el / Math.max(rate, 1)) + 1);
      let revealing = false;
      if (this.revT0 != null && this.revealStart != null) {
        const k = Math.floor((now - this.revT0) / 140) + this.revealStart;
        shown = Math.min(n, k); revealing = shown < n;
      }
      const doneCandles = shown >= vis && !revealing;
      // volume
      if (s.pane === 'vol') {
        const mv = Math.max(...s.candles.map((k) => k.v));
        for (let i = 0; i < shown; i++) {
          const k = s.candles[i], h = (k.v / mv) * L.mainH * 0.22;
          ctx.fillStyle = (k.c >= k.o ? COL.up : COL.down) + '55';
          ctx.fillRect(this.xOf(i) - cw * 0.35, L.padT + L.mainH - h, cw * 0.7, h);
        }
      }
      // zones de session (fond)
      (s.bands || []).forEach((b) => {
        ctx.fillStyle = b.color; ctx.fillRect(this.xOf(b.i1) - cw / 2, L.padT, (b.i2 - b.i1 + 1) * cw, L.mainH);
        ctx.fillStyle = COL.text; ctx.textAlign = 'center'; ctx.font = '700 10px system-ui'; ctx.fillText(b.label, (this.xOf(b.i1) + this.xOf(b.i2)) / 2, L.padT + 8);
      });
      // moyennes mobiles
      (s.ma || []).forEach((m) => {
        const vals = m.type === 'ema' ? IND.ema(s.candles.map((k) => k.c), m.p) : IND.sma(s.candles, m.p);
        ctx.strokeStyle = named(m.color); ctx.lineWidth = 2; ctx.beginPath(); let st = false;
        for (let i = 0; i < shown; i++) { if (vals[i] == null) continue; const x = this.xOf(i), y = this.yOf(vals[i]); st ? ctx.lineTo(x, y) : ctx.moveTo(x, y); st = true; }
        ctx.stroke();
        if (doneCandles && m.label) { const i = n - 1; if (vals[shown - 1] != null) { ctx.fillStyle = named(m.color); ctx.textAlign = 'right'; ctx.font = '700 10px system-ui'; ctx.fillText(m.label, this.xOf(shown - 1) - 4, this.yOf(vals[shown - 1]) - 10); } }
      });
      // bougies ou courbe
      if (s.type === 'line') {
        ctx.strokeStyle = COL.cyan; ctx.lineWidth = 2.5; ctx.beginPath();
        for (let i = 0; i < shown; i++) { const x = this.xOf(i), y = this.yOf(s.candles[i].c); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
        const grd = ctx.createLinearGradient(0, L.padT, 0, L.padT + L.mainH); grd.addColorStop(0, 'rgba(34,211,238,.25)'); grd.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.lineTo(this.xOf(shown - 1), L.padT + L.mainH); ctx.lineTo(this.xOf(0), L.padT + L.mainH); ctx.fillStyle = grd; ctx.fill();
      } else {
        for (let i = 0; i < shown; i++) {
          const k = s.candles[i], x = this.xOf(i);
          const age = this.opt.instant ? 1 : Math.min(1, (el - i * rate) / 180);
          const up = k.c >= k.o, col = k.col || (up ? COL.up : COL.down);
          const hl = this.showOv && (s.hl || []).includes(i);
          ctx.globalAlpha = Math.max(0.15, age) * (s.dim && !hl && s.dim(i) ? 0.35 : 1);
          ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = Math.max(1, Math.min(2, cw * 0.12));
          ctx.beginPath(); ctx.moveTo(x, this.yOf(k.h)); ctx.lineTo(x, this.yOf(k.l)); ctx.stroke();
          const yo = this.yOf(k.o), yc = this.yOf(k.c);
          const top = Math.min(yo, yc), bh = Math.max(1.5, Math.abs(yc - yo));
          const bw = Math.max(2, cw * 0.68);
          ctx.fillRect(x - bw / 2, top, bw, bh);
          if (hl) { ctx.strokeStyle = COL.gold; ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.strokeRect(x - bw / 2 - 4, this.yOf(k.h) - 4, bw + 8, this.yOf(k.l) - this.yOf(k.h) + 8); ctx.setLineDash([]); }
        }
        ctx.globalAlpha = 1;
      }
      // masque du futur
      if (this.hideFrom != null) {
        const x = this.xOf(this.hideFrom) - cw / 2;
        ctx.fillStyle = 'rgba(139,92,246,.10)'; ctx.fillRect(x, L.padT, L.padL + L.plotW - x, L.mainH);
        ctx.strokeStyle = 'rgba(139,92,246,.6)'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x, L.padT); ctx.lineTo(x, L.padT + L.mainH); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#c4b5fd'; ctx.font = '800 22px system-ui'; ctx.textAlign = 'center'; ctx.fillText('?', (x + L.padL + L.plotW) / 2, L.padT + L.mainH / 2);
      }
      // sous-graphique
      if (s.pane === 'rsi' || s.pane === 'macd') this.drawPane(shown);
      // annotations
      let ovBusy = false;
      if (this.showOv && doneCandles) {
        if (this.ovT0 == null) this.ovT0 = now;
        const oe = this.opt.instant ? 1e9 : now - this.ovT0;
        (s.ov || []).forEach((o, idx) => {
          if (o.paneOnly) return;
          const start = (o.at != null ? o.at : idx * 380);
          const k = Math.max(0, Math.min(1, (oe - start) / 550));
          if (k < 1) ovBusy = true;
          if (k <= 0) return;
          this.drawOv(o, ease(k));
        });
      }
      // marques de l'utilisateur
      this.marks.forEach((m) => this.drawOv(m, 1));
      if (doneCandles && !ovBusy && !revealing && (this.showOv || !(s.ov || []).length || true)) {
        if (this.animating && (this.showOv ? this.ovT0 != null : true)) this.animating = false;
      }
    }
    drawPane(shown) {
      const ctx = this.ctx, s = this.s, L = this.L;
      const y0 = L.paneT, h = L.paneH;
      ctx.fillStyle = 'rgba(15,23,42,.5)'; ctx.fillRect(L.padL, y0, L.plotW, h);
      ctx.font = '700 10px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = COL.axis;
      if (s.pane === 'rsi') {
        const r = IND.rsi(s.candles);
        const yv = (v) => y0 + (1 - v / 100) * h;
        ctx.fillStyle = 'rgba(244,63,94,.10)'; ctx.fillRect(L.padL, yv(100), L.plotW, yv(70) - yv(100));
        ctx.fillStyle = 'rgba(34,197,94,.10)'; ctx.fillRect(L.padL, yv(30), L.plotW, yv(0) - yv(30));
        [70, 30].forEach((v) => { ctx.strokeStyle = 'rgba(148,163,184,.35)'; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(L.padL, yv(v)); ctx.lineTo(L.padL + L.plotW, yv(v)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = COL.axis; ctx.fillText(v, L.padL + L.plotW + 6, yv(v)); });
        ctx.fillText('RSI 14', L.padL + 4, y0 + 9);
        ctx.strokeStyle = COL.acc; ctx.lineWidth = 2; ctx.beginPath(); let st = false;
        for (let i = 0; i < shown; i++) { if (r[i] == null) continue; const x = this.xOf(i), y = yv(r[i]); st ? ctx.lineTo(x, y) : ctx.moveTo(x, y); st = true; }
        ctx.stroke();
        this.rsiY = yv; this.rsiV = r;
      } else {
        const m = IND.macd(s.candles);
        const all = [...m.m, ...m.s, ...m.h].filter((v) => v != null);
        const mx = Math.max(...all.map(Math.abs)) || 1;
        const yv = (v) => y0 + h / 2 - (v / mx) * (h / 2 - 4);
        const cw = L.plotW / this.n;
        for (let i = 0; i < shown; i++) { if (m.h[i] == null) continue; ctx.fillStyle = m.h[i] >= 0 ? 'rgba(34,197,94,.55)' : 'rgba(244,63,94,.55)'; const y = yv(m.h[i]); ctx.fillRect(this.xOf(i) - cw * 0.3, Math.min(y, yv(0)), cw * 0.6, Math.abs(y - yv(0))); }
        [[m.m, COL.blue], [m.s, COL.gold]].forEach(([arr, c]) => { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); let st = false; for (let i = 0; i < shown; i++) { if (arr[i] == null) continue; const x = this.xOf(i), y = yv(arr[i]); st ? ctx.lineTo(x, y) : ctx.moveTo(x, y); st = true; } ctx.stroke(); });
        ctx.fillStyle = COL.axis; ctx.fillText('MACD', L.padL + 4, y0 + 9);
        this.macdY = yv; this.macdV = m;
      }
      // annotations du sous-graphique
      if (this.showOv) (s.ov || []).filter((o) => o.pane).forEach((o) => {
        const yv = s.pane === 'rsi' ? this.rsiY : this.macdY;
        ctx.strokeStyle = named(o.color); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(this.xOf(o.i1), yv(o.v1)); ctx.lineTo(this.xOf(o.i2), yv(o.v2)); ctx.stroke();
      });
    }
    drawOv(o, k) {
      const ctx = this.ctx, L = this.L, n = this.n, cw = L.plotW / n;
      if (o.pane) return;
      const c = named(o.color);
      ctx.save();
      ctx.font = '800 11px system-ui,-apple-system,sans-serif';
      const pill = (txt, x, y, col, align = 'left') => {
        const w = ctx.measureText(txt).width + 12, h = 18;
        let xx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
        xx = Math.max(L.padL + 2, Math.min(L.padL + L.plotW - w - 2, xx));
        ctx.globalAlpha = k; ctx.fillStyle = col; roundRect(ctx, xx, y - h / 2, w, h, 6); ctx.fill();
        ctx.fillStyle = '#0b1020'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, xx + 6, y + 0.5); ctx.globalAlpha = 1;
      };
      switch (o.t) {
        case 'hline': {
          const y = this.yOf(o.p), x0 = o.i1 != null ? this.xOf(o.i1) : L.padL, x1 = o.i2 != null ? this.xOf(o.i2) : L.padL + L.plotW;
          ctx.strokeStyle = c; ctx.lineWidth = o.w || 2; if (o.dash !== false) ctx.setLineDash(o.dash || [6, 4]);
          ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (x1 - x0) * k, y); ctx.stroke(); ctx.setLineDash([]);
          ctx.globalAlpha = k; ctx.fillStyle = c; roundRect(ctx, L.padL + L.plotW + 2, y - 9, 58, 18, 5); ctx.fill();
          ctx.fillStyle = '#0b1020'; ctx.textAlign = 'left'; ctx.font = '800 10px system-ui'; ctx.fillText(TA.fmt(o.p), L.padL + L.plotW + 6, y + 0.5); ctx.globalAlpha = 1;
          if (o.label) { ctx.font = '800 11px system-ui'; pill(o.label, x0 + 6, y + (o.below ? 14 : -13), c); }
          break;
        }
        case 'zone': case 'box': {
          const y1 = this.yOf(Math.max(o.p1, o.p2)), y2 = this.yOf(Math.min(o.p1, o.p2));
          const x0 = o.i1 != null ? this.xOf(o.i1) - cw / 2 : L.padL, x1 = o.i2 != null ? this.xOf(o.i2) + cw / 2 : L.padL + L.plotW;
          ctx.globalAlpha = 0.22 * k; ctx.fillStyle = c; ctx.fillRect(x0, y1, (x1 - x0) * k, y2 - y1);
          ctx.globalAlpha = 0.9 * k; ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.strokeRect(x0, y1, (x1 - x0) * k, y2 - y1); ctx.globalAlpha = 1;
          if (o.label) pill(o.label, x0 + 4, y1 - 11 < L.padT + 8 ? y2 + 12 : y1 - 11, c);
          break;
        }
        case 'line': {
          let x1 = this.xOf(o.i1), y1 = this.yOf(o.p1), x2 = this.xOf(o.i2), y2 = this.yOf(o.p2);
          if (o.ext) { const ex = this.xOf(o.ext); const sl = (y2 - y1) / (x2 - x1); y2 = y2 + sl * (ex - x2); x2 = ex; }
          ctx.strokeStyle = c; ctx.lineWidth = o.w || 2.5; if (o.dash) ctx.setLineDash(o.dash);
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k); ctx.stroke(); ctx.setLineDash([]);
          if (o.label) pill(o.label, (x1 + x2) / 2, (y1 + y2) / 2 + (o.below ? 16 : -16), c, 'center');
          break;
        }
        case 'arrow': {
          const x = this.xOf(o.i), base = this.yOf(o.p), dir = o.dir === 'down' ? -1 : 1;
          const off = 8 + (1 - k) * 14, len = 22;
          const y0 = base + dir * off, y1 = y0 + dir * len;
          ctx.globalAlpha = k; ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y0 + dir * 6); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x - 7, y0 + dir * 9); ctx.lineTo(x + 7, y0 + dir * 9); ctx.closePath(); ctx.fill();
          ctx.globalAlpha = 1;
          if (o.label) pill(o.label, x, y1 + dir * 12, c, 'center');
          break;
        }
        case 'label': {
          pill(o.text, this.xOf(o.i) + (o.dx || 0), this.yOf(o.p), c, o.align || 'center');
          break;
        }
        case 'dot': {
          ctx.globalAlpha = k; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(this.xOf(o.i), this.yOf(o.p), 5 + (1 - k) * 8, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
          if (o.label) pill(o.label, this.xOf(o.i), this.yOf(o.p) + (o.below ? 16 : -16), c, 'center');
          break;
        }
        case 'fib': {
          const lv = o.levels || [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
          const x0 = this.xOf(o.i1), x1 = L.padL + L.plotW;
          lv.forEach((r, j) => {
            const p = o.p2 + (o.p1 - o.p2) * r; const y = this.yOf(p);
            const gold = r === 0.618 || r === 0.5;
            ctx.globalAlpha = k * (gold ? 1 : 0.75);
            if (gold && j > 0) { const pp = o.p2 + (o.p1 - o.p2) * lv[j - 1]; }
            ctx.strokeStyle = gold ? COL.gold : COL.cyan; ctx.lineWidth = gold ? 2 : 1.2; ctx.setLineDash(gold ? [] : [4, 4]);
            ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (x1 - x0) * k, y); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = gold ? COL.gold : COL.cyan; ctx.textAlign = 'right'; ctx.font = '800 10px system-ui'; ctx.fillText((r * 100).toFixed(1).replace('.0', '').replace('.', ',') + ' %', x1 - 4, y - 7);
          });
          ctx.globalAlpha = 0.14 * k; ctx.fillStyle = COL.gold; const ya = this.yOf(o.p2 + (o.p1 - o.p2) * 0.5), yb = this.yOf(o.p2 + (o.p1 - o.p2) * 0.618); ctx.fillRect(x0, Math.min(ya, yb), x1 - x0, Math.abs(yb - ya));
          ctx.globalAlpha = 1;
          break;
        }
        case 'trade': {
          const x0 = this.xOf(o.i) - cw / 2, x1 = o.i2 != null ? this.xOf(o.i2) : L.padL + L.plotW;
          const ye = this.yOf(o.entry), ys = this.yOf(o.sl), yt = this.yOf(o.tp);
          ctx.globalAlpha = 0.25 * k; ctx.fillStyle = COL.up; ctx.fillRect(x0, Math.min(ye, yt), (x1 - x0) * k, Math.abs(yt - ye));
          ctx.fillStyle = COL.down; ctx.fillRect(x0, Math.min(ye, ys), (x1 - x0) * k, Math.abs(ys - ye)); ctx.globalAlpha = 1;
          [[ye, COL.white, 'Entrée'], [ys, COL.down, 'Stop loss'], [yt, COL.up, 'Take profit']].forEach(([y, cc, t]) => { ctx.strokeStyle = cc; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (x1 - x0) * k, y); ctx.stroke(); pill(t + ' ' + TA.fmt(y === ye ? o.entry : y === ys ? o.sl : o.tp), x0 + 4, y + (y === ys ? 12 : -12) * (o.entry > o.sl ? 1 : -1), cc); });
          if (o.rr) { const r = Math.abs(o.tp - o.entry) / Math.abs(o.entry - o.sl); pill('R:R 1:' + (Math.round(r * 10) / 10), x1 - 4, (ye + yt) / 2, COL.gold, 'right'); }
          break;
        }
        case 'user': {
          const y = this.yOf(o.p);
          ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(L.padL, y); ctx.lineTo(L.padL + L.plotW, y); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = c; ctx.beginPath(); ctx.arc(o.x || L.padL + L.plotW / 2, y, 6, 0, 7); ctx.fill();
          pill(o.label || 'Ta réponse', (o.x || L.padL + L.plotW / 2) + 10, y - 14, c);
          break;
        }
        case 'ucandle': {
          const x = this.xOf(o.i);
          ctx.strokeStyle = c; ctx.lineWidth = 2.5; roundRect(ctx, x - cw * 0.7, L.padT + 2, cw * 1.4, L.mainH - 4, 6); ctx.stroke();
          break;
        }
      }
      ctx.restore();
    }
  }
  function ease(k) { return 1 - Math.pow(1 - k, 3); }
  function niceStep(x) { const p = Math.pow(10, Math.floor(Math.log10(x))); const m = x / p; return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p; }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  TA.Chart = Chart;
})();
