/* Trader Academy — bibliothèque de graphiques pédagogiques */
(function () {
  const TA = window.TA;
  const S = (pts, o, extra) => Object.assign({ candles: TA.series(pts, o || {}) }, extra || {});
  const lbl = (i, p, text, color, extra) => Object.assign({ t: 'label', i, p, text, color }, extra || {});
  const arr = (i, p, dir, label, color) => ({ t: 'arrow', i, p, dir, label, color: color || (dir === 'up' ? 'up' : 'down') });
  const hl = (p, label, color, extra) => Object.assign({ t: 'hline', p, label, color }, extra || {});

  function concat(parts) {
    let out = [];
    parts.forEach((c) => {
      if (out.length) { const last = out[out.length - 1].c, d = last - c[0].o; c = c.map((k) => ({ o: k.o + d, h: k.h + d, l: k.l + d, c: k.c + d, v: k.v })); }
      out = out.concat(c);
    });
    return out;
  }
  function findCross(a, b, from) { for (let i = Math.max(1, from || 1); i < a.length; i++) if (a[i - 1] != null && b[i - 1] != null && a[i - 1] < b[i - 1] && a[i] >= b[i]) return i; return -1; }

  const SC = {
    anatomy() {
      const c = [
        { o: 100, h: 101.2, l: 99.4, c: 100.7 },
        { o: 100.7, h: 105, l: 99.6, c: 104.2 },
        { o: 104.2, h: 104.9, l: 100.2, c: 101 },
        { o: 101, h: 102.4, l: 100.4, c: 101.9 },
      ].map((k) => Object.assign({ v: 50 }, k));
      return { candles: c, ov: [
        lbl(1, 105, 'Plus haut', 'cyan', { align: 'right', dx: -14 }), lbl(1, 104.2, 'Clôture', 'up', { align: 'right', dx: -14 }),
        lbl(1, 100.7, 'Ouverture', 'up', { align: 'right', dx: -14 }), lbl(1, 99.6, 'Plus bas', 'cyan', { align: 'right', dx: -14 }),
        lbl(2, 104.2, 'Ouverture', 'down', { align: 'left', dx: 16 }), lbl(2, 101, 'Clôture', 'down', { align: 'left', dx: 16 }),
        lbl(2, 102.6, 'Corps', 'gold', { align: 'left', dx: 16 }), lbl(2, 100.3, 'Mèche', 'gold', { align: 'left', dx: 16 }),
      ] };
    },
    uptrend(o = {}) {
      return S([[0, 90], [7, 97, { h: 97.6 }], [11, 94, { l: 93.6 }], [18, 102, { h: 102.8 }], [22, 99, { l: 98.5 }], [29, 107, { h: 107.8 }], [33, 104, { l: 103.6 }], [40, 112]], { seed: o.seed || 3, noise: 0.45 }, {
        ans: { dir: 'up' },
        ov: [lbl(7, 98.6, 'HH', 'up'), lbl(11, 92.6, 'HL', 'cyan'), lbl(18, 103.8, 'HH', 'up'), lbl(22, 97.5, 'HL', 'cyan'), lbl(29, 108.8, 'HH', 'up'), lbl(33, 102.6, 'HL', 'cyan'),
          { t: 'line', i1: 11, p1: 93.6, i2: 33, p2: 103.6, ext: 40, color: 'cyan', dash: [6, 4] }, arr(39, 112, 'up', 'Tendance haussière')],
      });
    },
    downtrend(o = {}) {
      return S([[0, 112], [7, 105, { l: 104.4 }], [11, 108, { h: 108.5 }], [18, 100, { l: 99.2 }], [22, 103, { h: 103.6 }], [29, 95, { l: 94.3 }], [33, 98, { h: 98.5 }], [40, 90]], { seed: o.seed || 5, noise: 0.45 }, {
        ans: { dir: 'down' },
        ov: [lbl(7, 103.4, 'LL', 'down'), lbl(11, 109.5, 'LH', 'pink'), lbl(18, 98.2, 'LL', 'down'), lbl(22, 104.6, 'LH', 'pink'), lbl(29, 93.3, 'LL', 'down'), lbl(33, 99.5, 'LH', 'pink'),
          { t: 'line', i1: 11, p1: 108.5, i2: 33, p2: 98.5, ext: 40, color: 'pink', dash: [6, 4] }, arr(39, 90, 'down', 'Tendance baissière')],
      });
    },
    range(o = {}) {
      return S([[0, 100], [5, 104.5, { h: 105 }], [11, 95.5, { l: 95 }], [17, 104.4, { h: 105 }], [23, 95.6, { l: 95 }], [29, 104.5, { h: 105 }], [35, 95.7, { l: 95 }], [40, 100]], { seed: o.seed || 11, noise: 0.4, clamp: [[0, 40, 95, 105]] }, {
        ans: { dir: 'range', sup: 95, res: 105 },
        ov: [hl(105, 'Haut du range', 'down'), hl(95, 'Bas du range', 'up'), { t: 'zone', p1: 95, p2: 105, color: 'acc' }],
      });
    },
    support(o = {}) {
      return S([[0, 108], [8, 95.6, { l: 95 }], [13, 101], [20, 95.5, { l: 95 }], [25, 102.5], [32, 95.4, { l: 95 }], [40, 106]], { seed: o.seed || 21, noise: 0.45, clamp: [[0, 40, 95.2, null]] }, {
        ans: { p: 95 },
        ov: [hl(95, 'Support', 'up'), arr(8, 95, 'up'), arr(20, 95, 'up'), arr(32, 95, 'up')],
      });
    },
    resistance(o = {}) {
      return S([[0, 92], [8, 104.4, { h: 105 }], [13, 99], [20, 104.5, { h: 105 }], [25, 97.5], [32, 104.6, { h: 105 }], [40, 94]], { seed: o.seed || 22, noise: 0.45, clamp: [[0, 40, null, 104.8]] }, {
        ans: { p: 105 },
        ov: [hl(105, 'Résistance', 'down'), arr(8, 105, 'down'), arr(20, 105, 'down'), arr(32, 105, 'down')],
      });
    },
    flip(o = {}) {
      return S([[0, 92], [6, 99.5, { h: 100 }], [10, 95], [16, 99.6, { h: 100 }], [20, 96], [25, 104], [30, 100.5, { l: 100 }], [38, 109]], { seed: o.seed || 9, noise: 0.4, clamp: [[0, 21, null, 99.9], [27, 38, 100.1, null]] }, {
        ans: { p: 100 },
        ov: [hl(100, 'Résistance', 'down', { i2: 22 }), hl(100, 'devient support', 'up', { i1: 22 }), arr(30, 100, 'up', 'Retest')],
      });
    },
    trendline(o = {}) {
      return S([[0, 90], [6, 96], [9, 93.3, { l: 93 }], [15, 99], [19, 97.3, { l: 97 }], [25, 103.5], [29, 101.3, { l: 101 }], [36, 108]], { seed: o.seed || 31, noise: 0.4 }, {
        ans: { line: [9, 93, 29, 101] },
        ov: [{ t: 'line', i1: 9, p1: 93, i2: 29, p2: 101, ext: 36, color: 'cyan', label: 'Ligne de tendance', below: true }, { t: 'dot', i: 9, p: 93, color: 'cyan' }, { t: 'dot', i: 19, p: 97, color: 'cyan' }, { t: 'dot', i: 29, p: 101, color: 'cyan' }],
      });
    },
    channel(o = {}) {
      return S([[0, 90], [6, 96.3, { h: 96.8 }], [9, 93.3, { l: 93 }], [15, 99.9, { h: 100.4 }], [19, 97.3, { l: 97 }], [25, 103.9, { h: 104.4 }], [29, 101.3, { l: 101 }], [35, 108.1, { h: 108.4 }], [38, 105.6]], { seed: o.seed || 33, noise: 0.35 }, {
        ov: [{ t: 'line', i1: 9, p1: 93, i2: 29, p2: 101, ext: 38, color: 'up', label: 'Bas du canal', below: true }, { t: 'line', i1: 6, p1: 96.8, i2: 35, p2: 108.4, ext: 38, color: 'down', label: 'Haut du canal' }],
      });
    },
    hammer(o = {}) {
      return S([[0, 110], [14, 100.8], [15, 100.6], [27, 107]], { seed: o.seed || 41, noise: 0.4, custom: { 15: { o: 100.2, h: 100.8, l: 96.4, c: 100.6 } } }, {
        ans: { i: 15 }, hl: [15], ov: [arr(15, 96.4, 'up', 'Marteau 🔨')],
      });
    },
    shootingStar(o = {}) {
      return S([[0, 90], [14, 99.4], [15, 99.4], [27, 93]], { seed: o.seed || 43, noise: 0.4, custom: { 15: { o: 99.8, h: 103.8, l: 99.3, c: 99.4 } } }, {
        ans: { i: 15 }, hl: [15], ov: [arr(15, 103.8, 'down', 'Étoile filante ⭐')],
      });
    },
    bullEngulf(o = {}) {
      return S([[0, 108], [13, 100.8], [15, 102.3], [27, 108]], { seed: o.seed || 45, noise: 0.4, custom: { 14: { o: 100.7, h: 100.9, l: 99.9, c: 100.1 }, 15: { o: 99.9, h: 102.5, l: 99.6, c: 102.3 } } }, {
        ans: { i: 15 }, hl: [14, 15], ov: [arr(15, 99.6, 'up', 'Englobante haussière')],
      });
    },
    bearEngulf(o = {}) {
      return S([[0, 92], [13, 99.4], [15, 97.6], [27, 92]], { seed: o.seed || 47, noise: 0.4, custom: { 14: { o: 99.4, h: 100.2, l: 99.2, c: 100 }, 15: { o: 100.2, h: 100.5, l: 97.4, c: 97.6 } } }, {
        ans: { i: 15 }, hl: [14, 15], ov: [arr(15, 100.5, 'down', 'Englobante baissière')],
      });
    },
    doji(o = {}) {
      return S([[0, 90], [14, 99.8], [15, 100], [27, 94]], { seed: o.seed || 49, noise: 0.4, custom: { 15: { o: 100, h: 101.5, l: 98.5, c: 100.05 } } }, {
        ans: { i: 15 }, hl: [15], ov: [arr(15, 101.5, 'down', 'Doji = hésitation')],
      });
    },
    maCross(o = {}) {
      const s = S([[0, 110], [30, 96], [38, 99], [44, 97], [60, 106], [79, 112]], { seed: o.seed || 51, noise: 0.5 }, { ma: [{ p: 20, color: 'gold', label: 'MM20' }, { p: 50, color: 'cyan', label: 'MM50' }] });
      const a = TA.IND.sma(s.candles, 20), b = TA.IND.sma(s.candles, 50);
      const x = findCross(a, b, 50);
      s.ans = { i: x };
      s.ov = x > 0 ? [{ t: 'dot', i: x, p: a[x], color: 'gold' }, arr(x, s.candles[x].l, 'up', 'Golden cross ✨', 'gold')] : [];
      return s;
    },
    maTrend(o = {}) {
      return S([[0, 90], [12, 98], [16, 96], [30, 106], [34, 104], [48, 114], [52, 112], [60, 118]], { seed: o.seed || 53, noise: 0.5 }, {
        ma: [{ p: 20, type: 'ema', color: 'gold', label: 'MM20' }],
        ov: [lbl(30, 92, 'Le prix rebondit sur la MM20', 'gold')],
      });
    },
    rsiLow(o = {}) {
      const s = S([[0, 104], [6, 106], [12, 103], [15, 104.5], [27, 91], [42, 104]], { seed: o.seed || 61, noise: 0.6 }, { pane: 'rsi' });
      const r = TA.IND.rsi(s.candles); let mi = 15; for (let i = 15; i < 32; i++) if (r[i] < r[mi]) mi = i;
      s.ans = { i: mi };
      s.ov = [arr(mi, s.candles[mi].l, 'up', 'RSI < 30 : survente')];
      return s;
    },
    rsiHigh(o = {}) {
      const s = S([[0, 96], [6, 94], [12, 97], [15, 95.5], [27, 109], [42, 96]], { seed: o.seed || 63, noise: 0.6 }, { pane: 'rsi' });
      const r = TA.IND.rsi(s.candles); let mi = 15; for (let i = 15; i < 32; i++) if (r[i] > r[mi]) mi = i;
      s.ans = { i: mi };
      s.ov = [arr(mi, s.candles[mi].h, 'down', 'RSI > 70 : surachat')];
      return s;
    },
    rsiDiv(o = {}) {
      const s = S([[0, 110], [9, 96.5, { l: 96 }], [15, 101], [32, 95.4, { l: 95.2 }], [42, 104]], { seed: o.seed || 65, noise: 0.8 }, { pane: 'rsi' });
      const r = TA.IND.rsi(s.candles);
      let a = 6, b = 28; for (let i = 6; i < 13; i++) if (r[i] < r[a]) a = i; for (let i = 26; i < 35; i++) if (r[i] < r[b]) b = i;
      s.ov = [{ t: 'line', i1: 9, p1: 96, i2: 32, p2: 95.2, color: 'down', label: 'Prix : creux plus bas' }, { t: 'pane', pane: true, i1: a, v1: r[a], i2: b, v2: r[b], color: 'up' }, lbl(b, 93.6, 'RSI : creux plus haut = divergence', 'up', { align: 'right' })];
      return s;
    },
    macd(o = {}) {
      const s = S([[0, 100], [12, 106], [40, 94], [44, 96], [70, 110]], { seed: o.seed || 67, noise: 0.6 }, { pane: 'macd' });
      const m = TA.IND.macd(s.candles); const x = findCross(m.m, m.s, 38);
      s.ans = { i: x };
      s.ov = x > 0 ? [arr(x, s.candles[x].l, 'up', 'MACD croise au-dessus', 'blue')] : [];
      return s;
    },
    volBreak(o = {}) {
      return S([[0, 100], [5, 103.6, { h: 104 }], [10, 97], [16, 103.7, { h: 104 }], [22, 97.5], [28, 103.5, { h: 104 }], [30, 102], [33, 107.5], [40, 111]], { seed: o.seed || 71, noise: 0.4, clamp: [[0, 31, null, 103.9]], vol: { 32: 3.4, 33: 2.6, 34: 1.8 } }, {
        pane: 'vol', ans: { p: 104 },
        ov: [hl(104, 'Résistance', 'down'), arr(32, 104, 'up', 'Cassure + gros volume')],
      });
    },
    breakoutRetest(o = {}) {
      return S([[0, 96], [6, 103.6, { h: 104 }], [10, 99], [16, 103.5, { h: 104 }], [20, 100], [25, 108.5], [30, 104.5, { l: 104 }], [40, 113]], { seed: o.seed || 73, noise: 0.4, clamp: [[0, 21, null, 103.9], [26, 40, 104.1, null]] }, {
        ans: { p: 104 },
        ov: [hl(104, 'Ancienne résistance', 'gold'), lbl(22, 107.6, 'Cassure', 'up'), arr(30, 104, 'up', 'Retest = entrée')],
      });
    },
    fakeout(o = {}) {
      return S([[0, 96], [6, 103.6, { h: 104 }], [10, 99], [16, 103.5, { h: 104 }], [21, 100.5], [24, 103.4], [25, 103.6], [36, 94]], { seed: o.seed || 75, noise: 0.4, clamp: [[0, 24, null, 103.9], [26, 36, null, 103.9]], custom: { 25: { o: 103.4, h: 106.4, l: 103.1, c: 103.6 } } }, {
        hl: [25], ans: { i: 25 },
        ov: [hl(104, 'Résistance', 'down'), arr(25, 106.4, 'down', 'Fausse cassure ❌')],
      });
    },
    doubleTop(o = {}) {
      return S([[0, 92], [10, 109.4, { h: 110 }], [16, 102.5, { l: 102 }], [23, 109.3, { h: 110 }], [29, 102.6], [31, 99], [40, 93]], { seed: o.seed || 81, noise: 0.4, clamp: [[11, 28, 102.1, 109.9]] }, {
        ans: { p: 102 },
        ov: [lbl(10, 111.2, 'Sommet 1', 'down'), lbl(23, 111.2, 'Sommet 2', 'down'), hl(102, 'Ligne de cou', 'gold'), arr(31, 102, 'down', 'Cassure → baisse')],
      });
    },
    doubleBottom(o = {}) {
      return S([[0, 108], [10, 90.6, { l: 90 }], [16, 97.5, { h: 98 }], [23, 90.7, { l: 90 }], [29, 97.4], [31, 101], [40, 107]], { seed: o.seed || 83, noise: 0.4, clamp: [[11, 28, 90.1, 97.9]] }, {
        ans: { p: 98 },
        ov: [lbl(10, 88.8, 'Creux 1', 'up'), lbl(23, 88.8, 'Creux 2', 'up'), hl(98, 'Ligne de cou', 'gold'), arr(31, 98, 'up', 'Cassure → hausse')],
      });
    },
    headShoulders(o = {}) {
      return S([[0, 95], [8, 107.4, { h: 108 }], [12, 102.4, { l: 102 }], [19, 113.4, { h: 114 }], [24, 102.4, { l: 102 }], [30, 107.3, { h: 108 }], [34, 102.6], [36, 99.5], [45, 93]], { seed: o.seed || 85, noise: 0.4, clamp: [[9, 33, 102.1, null]] }, {
        ans: { p: 102 },
        ov: [lbl(8, 109.2, 'Épaule G', 'pink'), lbl(19, 115.2, 'Tête', 'down'), lbl(30, 109.2, 'Épaule D', 'pink'), hl(102, 'Ligne de cou', 'gold'), arr(36, 102, 'down', 'Cassure')],
      });
    },
    triangle(o = {}) {
      return S([[0, 96], [6, 107.5, { h: 108 }], [10, 99.3, { l: 99 }], [16, 107.6, { h: 108 }], [20, 102.2, { l: 102 }], [26, 107.6, { h: 108 }], [29, 104.8, { l: 104.6 }], [33, 107.4], [35, 111], [42, 115]], { seed: o.seed || 87, noise: 0.35, clamp: [[0, 33, null, 107.9]] }, {
        ans: { p: 108 },
        ov: [hl(108, 'Résistance plate', 'down', { i2: 34 }), { t: 'line', i1: 10, p1: 99, i2: 29, p2: 104.6, ext: 33, color: 'up', label: 'Creux montants', below: true }, arr(35, 108, 'up', 'Cassure du triangle')],
      });
    },
    bullFlag(o = {}) {
      return S([[0, 92], [8, 108, { h: 108.6 }], [11, 105.4], [13, 106.6], [17, 103.6, { l: 103.3 }], [20, 104.8], [23, 109.5], [32, 116]], { seed: o.seed || 89, noise: 0.35 }, {
        ov: [{ t: 'line', i1: 0, p1: 92, i2: 8, p2: 108.6, color: 'up', label: 'Mât', below: true }, { t: 'box', i1: 8, i2: 20, p1: 103.3, p2: 108.6, color: 'gold', label: 'Drapeau' }, arr(22, 106.5, 'up', 'Cassure')],
      });
    },
    fib(o = {}) {
      return S([[0, 90.5, { l: 90 }], [14, 119.6, { h: 120 }], [19, 110], [22, 112], [27, 101.8, { l: 101.5 }], [31, 106], [42, 124]], { seed: o.seed || 91, noise: 0.45, clamp: [[15, 42, 101.6, null]] }, {
        ans: { p: 101.46 },
        ov: [{ t: 'fib', i1: 0, p1: 90, i2: 14, p2: 120 }, arr(27, 101.5, 'up', 'Rebond sur 61,8 %', 'gold')],
      });
    },
    bos(o = {}) {
      return S([[0, 92], [6, 100, { h: 100.5 }], [10, 96, { l: 95.6 }], [17, 104.4, { h: 105 }], [21, 100.5, { l: 100 }], [25, 107], [30, 110.5, { h: 111 }], [34, 106.5, { l: 106 }], [40, 114]], { seed: o.seed || 93, noise: 0.4 }, {
        ov: [hl(100.5, 'BOS', 'up', { i1: 6, i2: 15, dash: [3, 3] }), hl(105, 'BOS', 'up', { i1: 17, i2: 26, dash: [3, 3] }), hl(111, 'BOS', 'up', { i1: 30, i2: 39, dash: [3, 3] }), lbl(10, 94.4, 'HL', 'cyan'), lbl(21, 98.8, 'HL', 'cyan'), lbl(34, 104.8, 'HL', 'cyan')],
      });
    },
    choch(o = {}) {
      return S([[0, 92], [7, 101.4, { h: 102 }], [11, 97.5, { l: 97 }], [18, 106.4, { h: 107 }], [23, 101.5, { l: 101 }], [28, 105.4, { h: 106 }], [33, 99], [36, 102], [44, 92]], { seed: o.seed || 95, noise: 0.4, clamp: [[24, 30, 101.1, null]] }, {
        ans: { p: 101 },
        ov: [lbl(18, 108.2, 'HH', 'up'), lbl(23, 99.8, 'HL', 'cyan'), lbl(28, 107.2, 'LH', 'pink'), hl(101, 'CHoCH = changement de tendance', 'down', { i1: 23, i2: 37, dash: [3, 3], below: true }), arr(32, 101, 'down')],
      });
    },
    liquidity(o = {}) {
      return S([[0, 96], [6, 104.5, { h: 105 }], [10, 100], [15, 104.6, { h: 105 }], [19, 100.5], [24, 104.5, { h: 105 }], [26, 103.2], [27, 103.4], [38, 94]], { seed: o.seed || 97, noise: 0.4, clamp: [[0, 26, null, 105], [28, 38, null, 104.6]], custom: { 27: { o: 103.2, h: 107, l: 102.9, c: 103.4 } } }, {
        hl: [27], ans: { i: 27 },
        ov: [hl(105, 'Sommets égaux = liquidité', 'gold', { below: true }), { t: 'box', i1: 4, i2: 27, p1: 105, p2: 107, color: 'pink', label: 'Stops des vendeurs' }, arr(27, 107, 'down', 'Chasse aux stops')],
      });
    },
    orderBlock(o = {}) {
      return S([[0, 104], [10, 97.8], [13, 97.4], [14, 95.9], [15, 98.6], [20, 108], [24, 106], [30, 98.4, { l: 97.7 }], [38, 110]], { seed: o.seed || 99, noise: 0.4, clamp: [[16, 38, 97.65, null]], custom: { 14: { o: 97.4, h: 97.6, l: 95.6, c: 95.9 } } }, {
        hl: [14], ans: { p1: 95.6, p2: 97.6 },
        ov: [{ t: 'box', i1: 14, i2: 38, p1: 95.6, p2: 97.6, color: 'up', label: 'Order block' }, arr(30, 97.6, 'up', 'Retour = rebond')],
      });
    },
    fvg(o = {}) {
      return S([[0, 96], [13, 99.2], [16, 107.1], [22, 109], [28, 101.6, { l: 101.4 }], [38, 112]], { seed: o.seed || 101, noise: 0.4, clamp: [[17, 38, 101.3, null]], custom: { 14: { o: 99.2, h: 100, l: 98.8, c: 99.8 }, 15: { o: 99.8, h: 106.2, l: 99.6, c: 106 }, 16: { o: 106, h: 107.5, l: 103, c: 107.1 } } }, {
        hl: [14, 15, 16], ans: { p1: 100, p2: 103 },
        ov: [{ t: 'box', i1: 14, i2: 38, p1: 100, p2: 103, color: 'acc', label: 'FVG (déséquilibre)' }, arr(28, 101.4, 'up', 'Comblé puis rebond', 'acc')],
      });
    },
    mtfDaily(o = {}) {
      return S([[0, 80], [15, 92], [20, 89], [38, 104], [44, 100], [60, 118]], { seed: o.seed || 103, noise: 0.7 }, {
        ma: [{ p: 20, type: 'ema', color: 'gold', label: 'MM20' }],
        ov: [arr(58, 118, 'up', 'Daily : tendance haussière')],
      });
    },
    mtfH1(o = {}) {
      return S([[0, 112], [20, 104, { l: 103.5 }], [24, 106], [28, 104.5, { l: 104.2 }], [40, 113]], { seed: o.seed || 105, noise: 0.4, clamp: [[0, 40, 103.6, null]] }, {
        ov: [{ t: 'zone', p1: 103.5, p2: 104.6, color: 'up', label: 'Support du Daily' }, arr(28, 104.2, 'up', 'Entrée sur H1')],
      });
    },
    rrTrade(o = {}) {
      return S([[0, 106], [10, 100.4, { l: 100 }], [16, 104], [22, 100.5, { l: 100 }], [24, 101.5], [40, 110]], { seed: o.seed || 107, noise: 0.4, clamp: [[0, 40, 100.1, null]] }, {
        ans: { p: 100 },
        ov: [hl(100, 'Support', 'up'), { t: 'trade', i: 24, i2: 40, entry: 101.5, sl: 99.2, tp: 108.4, rr: true }],
      });
    },
    news(o = {}) {
      const a = TA.series([[0, 100], [25, 100.6]], { seed: 109, noise: 0.18, wick: 0.15 });
      const b = [{ o: 0, h: 6.5, l: -0.6, c: 5.8, v: 400 }, { o: 5.8, h: 6.3, l: 0.8, c: 1.6, v: 300 }];
      const c = TA.series([[0, 101.6], [14, 102.5]], { seed: 110, noise: 0.45 });
      const all = concat([a, b, c]);
      return { candles: all, hl: [26, 27], ov: [lbl(26, all[26].h + 1.2, 'Annonce CPI 14h30 💥', 'gold')] };
    },
    sessions() {
      const a = TA.series([[0, 100], [15, 100.8]], { seed: 111, noise: 0.15, wick: 0.12 });
      const b = TA.series([[0, 100], [8, 104], [15, 102]], { seed: 112, noise: 0.5 });
      const c = TA.series([[0, 100], [6, 96], [15, 99.5]], { seed: 113, noise: 0.75 });
      const all = concat([a, b, c]);
      return { candles: all, bands: [{ i1: 0, i2: 15, label: 'Asie 🌏', color: 'rgba(96,165,250,.07)' }, { i1: 16, i2: 31, label: 'Londres 🇬🇧', color: 'rgba(251,191,36,.07)' }, { i1: 32, i2: 47, label: 'New York 🇺🇸', color: 'rgba(244,114,182,.07)' }] };
    },
    fomo(o = {}) {
      return S([[0, 95], [20, 98.5], [27, 112.5, { h: 113.4 }], [28, 111.5], [40, 99]], { seed: o.seed || 115, noise: 0.45, vol: { 25: 2, 26: 2.6, 27: 3 } }, {
        hl: [27],
        ov: [arr(27, 113.4, 'down', 'Achat FOMO ici 😬'), lbl(38, 97.2, '-12 % en quelques bougies', 'down', { align: 'right' })],
      });
    },
    equityGood() { return { type: 'line', candles: TA.series([[0, 100], [15, 108], [20, 105], [35, 118], [40, 115], [55, 130]], { seed: 117, noise: 0.9 }), ov: [lbl(50, 132, 'Petites pertes, gros gains 📈', 'up', { align: 'right' })] }; },
    equityBad() { return { type: 'line', candles: TA.series([[0, 100], [18, 109], [22, 99], [26, 102], [30, 90], [34, 93], [40, 78]], { seed: 119, noise: 0.6 }), ov: [lbl(22, 111, 'Revenge trading → crash', 'down')] }; },
  };

  // Variante "à prédire" : masque la fin du graphique
  SC.predict = (key, from, o) => { const s = SC[key](o); s.hideFrom = from; return s; };
  TA.SC = SC;
  TA.concat = concat;
})();
