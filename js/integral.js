/* Integrálszámítás – grafikonrajzoló, laborok, gyakorlók */
(function () {
  var G = window.G = {}, PI = Math.PI;
  function r1(x) { return Math.round(x * 10) / 10; }
  G.fn = function (e) { return typeof e === 'function' ? e : new Function('x', 'with(Math){return ' + e + '}'); };
  /* Simpson-szabály */
  G.int = function (f, a, b) { if (a === b) return 0; var n = 400, h = (b - a) / n, s = f(a) + f(b), i; for (i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
  G.area = function (f, a, b) { var c = G.cuts(f, a, b), s = 0; for (var i = 0; i + 1 < c.length; i++) s += Math.abs(G.int(f, c[i], c[i + 1])); return s; };
  G.cuts = function (f, a, b) {
    var out = [a], n = 600, h = (b - a) / n, x0 = a, y0 = f(a + h * 1e-3);
    for (var i = 1; i <= n; i++) {
      var x1 = a + i * h, y1 = f(i === n ? b - h * 1e-3 : x1);
      if (y0 * y1 < 0) { var l = x0, r = x1, fl = y0; for (var k = 0; k < 50; k++) { var m = (l + r) / 2, fm = f(m); if (fl * fm <= 0) r = m; else { l = m; fl = fm; } } out.push((l + r) / 2); }
      if (y1 !== 0) { y0 = y1; } x0 = x1;
    }
    out.push(b); return out;
  };
  var uid = 0;
  /* o: {x:[a,b], y:[c,d], h, xt, yt, curves:[[f,cls,from,to]], fills:[{f,g,a,b,s}], bars:[[x0,x1,y0,y1,cls]], vl:[[x,y0,y1]], pts:[[x,y]], txt:[[x,y,szöveg,cls,anchor]], lines:[[x0,y0,x1,y1,cls]], alt} */
  G.plot = function (o) {
    var W = 420, H = o.h || 270, ml = 26, mr = 20, mt = 20, mb = 22, id = 'ig' + (++uid);
    var X0 = o.x[0], X1 = o.x[1], Y0 = o.y[0], Y1 = o.y[1];
    function X(x) { return r1(ml + (x - X0) / (X1 - X0) * (W - ml - mr)); }
    function Y(y) { return r1(H - mb - (y - Y0) / (Y1 - Y0) * (H - mt - mb)); }
    var s = '<defs><clipPath id="' + id + '"><rect x="' + (ml - 4) + '" y="' + (mt - 6) + '" width="' + (W - ml - mr + 8) + '" height="' + (H - mt - mb + 12) + '"/></clipPath></defs>';
    function ticks(t, a, b) { if (t && typeof t === 'object') return t.map(function (v) { return typeof v === 'object' ? v : [v, String(v).replace('-', '−').replace('.', ',')]; }); var st = t || 1, r = []; for (var v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) { v = Math.round(v * 1000) / 1000; r.push([v, String(v).replace('-', '−').replace('.', ',')]); } return r; }
    var xt = ticks(o.xt, X0, X1), yt = ticks(o.yt, Y0, Y1);
    xt.forEach(function (t) { s += '<line class="grid" x1="' + X(t[0]) + '" x2="' + X(t[0]) + '" y1="' + mt + '" y2="' + (H - mb) + '"/>'; });
    yt.forEach(function (t) { s += '<line class="grid" y1="' + Y(t[0]) + '" y2="' + Y(t[0]) + '" x1="' + ml + '" x2="' + (W - mr) + '"/>'; });
    s += '<g clip-path="url(#' + id + ')">';
    (o.bars || []).forEach(function (b) { var ya = Y(Math.max(b[2], b[3])), yb = Y(Math.min(b[2], b[3])); s += '<rect class="' + b[4] + '" x="' + X(b[0]) + '" y="' + ya + '" width="' + r1(X(b[1]) - X(b[0])) + '" height="' + r1(yb - ya) + '"/>'; });
    (o.fills || []).forEach(function (q) {
      var f = G.fn(q.f), g = G.fn(q.g === undefined ? '0' : String(q.g)); if (typeof q.g === 'function') g = q.g;
      var d = function (x) { return f(x) - g(x); }, c = q.s && q.s !== 'auto' ? [q.a, q.b] : G.cuts(d, q.a, q.b);
      for (var i = 0; i + 1 < c.length; i++) {
        var a = c[i], b = c[i + 1], N = 70, p = [], k; if (b - a < 1e-9) continue;
        for (k = 0; k <= N; k++) { var x = a + (b - a) * k / N; p.push(X(x) + ',' + Y(f(x))); }
        for (k = N; k >= 0; k--) { x = a + (b - a) * k / N; p.push(X(x) + ',' + Y(g(x))); }
        s += '<polygon class="fl f-' + (q.s && q.s !== 'auto' ? q.s : d((a + b) / 2) >= 0 ? 'pos' : 'neg') + '" points="' + p.join(' ') + '"/>';
      }
    });
    s += '</g>';
    /* tengelyek */
    var ay = Y(Math.max(Y0, Math.min(Y1, 0))), ax = X(Math.max(X0, Math.min(X1, 0)));
    s += '<line class="axis" x1="' + (ml - 8) + '" x2="' + (W - mr + 10) + '" y1="' + ay + '" y2="' + ay + '"/><path class="arr" d="M' + (W - 5) + ',' + ay + 'l-9,-4v8z"/>';
    s += '<line class="axis" y1="' + (H - mb + 8) + '" y2="' + (mt - 10) + '" x1="' + ax + '" x2="' + ax + '"/><path class="arr" d="M' + ax + ',5l-4,9h8z"/>';
    var sm = o.small ? '' : '';
    xt.forEach(function (t) { if (Math.abs(t[0]) < 1e-9 || t[1] === '') return; s += '<line class="axis" x1="' + X(t[0]) + '" x2="' + X(t[0]) + '" y1="' + (ay - 3) + '" y2="' + (ay + 3) + '"/><text class="halo" x="' + X(t[0]) + '" y="' + (ay + 16) + '" text-anchor="middle">' + t[1] + '</text>'; });
    yt.forEach(function (t) { if (Math.abs(t[0]) < 1e-9 || t[1] === '') return; s += '<line class="axis" y1="' + Y(t[0]) + '" y2="' + Y(t[0]) + '" x1="' + (ax - 3) + '" x2="' + (ax + 3) + '"/><text class="halo" x="' + (ax - 6) + '" y="' + (Y(t[0]) + 4) + '" text-anchor="end">' + t[1] + '</text>'; });
    s += '<text x="' + (W - 8) + '" y="' + (ay - 8) + '" text-anchor="middle" font-style="italic">' + (o.xn || 'x') + '</text><text x="' + (ax + 9) + '" y="14" font-style="italic">' + (o.yn || 'y') + '</text>';
    s += '<g clip-path="url(#' + id + ')">';
    (o.vl || []).forEach(function (v) { s += '<line class="vl" x1="' + X(v[0]) + '" x2="' + X(v[0]) + '" y1="' + Y(v[1]) + '" y2="' + Y(v[2]) + '"/>'; });
    (o.lines || []).forEach(function (l) { s += '<line class="' + (l[4] || 'vl') + '" x1="' + X(l[0]) + '" y1="' + Y(l[1]) + '" x2="' + X(l[2]) + '" y2="' + Y(l[3]) + '"/>'; });
    (o.curves || []).forEach(function (c) {
      var f = G.fn(c[0]), a = c[2] === undefined || c[2] === null ? X0 : c[2], b = c[3] === undefined || c[3] === null ? X1 : c[3], N = 240, p = '', on = false;
      for (var k = 0; k <= N; k++) { var x = a + (b - a) * k / N, y = f(x); if (!isFinite(y) || y > Y1 + (Y1 - Y0) || y < Y0 - (Y1 - Y0)) { on = false; continue; } p += (on ? 'L' : 'M') + X(x) + ',' + Y(y); on = true; }
      s += '<path class="cv c-' + (c[1] || 'f') + '" d="' + p + '"/>';
    });
    s += '</g>';
    (o.pts || []).forEach(function (p) { s += '<circle class="dt" cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="5"/>'; });
    (o.txt || []).forEach(function (t) { s += '<text class="halo ' + (t[3] || 'tb') + '" x="' + X(t[0]) + '" y="' + (Y(t[1]) + 5) + '" text-anchor="' + (t[4] || 'middle') + '">' + t[2] + '</text>'; });
    return '<svg class="ig" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + String(o.alt || 'Függvénygrafikon').replace(/"/g, '') + '">' + s + '</svg>';
  };
  /* telefonon a hosszú képletek több sorba törnek az egyenlőségjeleknél */
  function est(f) { return f.replace(/\\(sin|cos|ln|tg)(?![a-z])/g, '###').replace(/\\(left|right|bigl|bigr|Bigl|Bigr|displaystyle|tfrac|dfrac|text|mathbb|quad|qquad)\b/g, '').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, function (m, a, b) { return a.length > b.length ? a : b; }).replace(/\\frac/g, '').replace(/\\int(_(\{([^{}]|\{[^{}]*\})*\}|\\[a-z]+|.))?(\^(\{([^{}]|\{[^{}]*\})*\}|\\[a-z]+|.))?/g, '###').replace(/\\[a-zA-Z]+/g, '#').replace(/[\\{}_^\s&;,!]/g, '').length; }
  function split(f, seps) { var out = [], cur = '', d = 0, i = 0; while (i < f.length) { var r = f.slice(i), k = null; if (/^\\left(?![a-z])|^\\bigl/.test(r) || r[0] === '{' && f[i - 1] !== '\\') d++; if (/^\\right(?![a-z])|^\\bigr/.test(r) || r[0] === '}' && f[i - 1] !== '\\') d--; if (d === 0) for (var j = 0; j < seps.length; j++) { var m = seps[j].exec(r); if (m) { k = m[0]; break; } } if (k && cur.trim()) { out.push([cur, k]); cur = ''; i += k.length; continue; } cur += f[i]; i++; } out.push([cur, '']); return out; }
  G.brk = function (f, max) {
    if (/\\begin|\\\\/.test(f) || est(f) <= max) return f;
    var L = [], a = split(f, [/^,\s*\\q?quad/, /^\\ ?\\(Rightarrow|iff)\\ ?/, /^\\quad\\Rightarrow\\quad/, /^\\(Rightarrow|iff)(?![a-z])/, /^\\qquad/]);
    a.forEach(function (p, i) { var pre = i && /Rightarrow|iff/.test(a[i - 1][1]) ? (/iff/.test(a[i - 1][1]) ? '\\iff ' : '\\Rightarrow ') : '', t = pre + p[0].trim(); if (est(t) <= max) { L.push('&' + t); return; } var c = split(t, [/^=/, /^\\le(?![a-z])/]), cur = c[0][0], n = 0; for (var k = 1; k < c.length; k++) { var add = c[k - 1][1] + c[k][0]; if (est(cur + add) <= max) cur += add; else { L.push((n ? '&\\quad ' : '&') + cur); cur = add; n++; } } L.push((n ? '&\\quad ' : '&') + cur); });
    return L.length > 1 ? '\\begin{aligned}' + L.join('\\\\[4pt]') + '\\end{aligned}' : f;
  };
  var narrow = window.innerWidth < 560;
  G.breakAll = function () { if (!narrow) return; var w = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT, null), n; while ((n = w.nextNode())) if (n.nodeValue.indexOf('\\[') > -1) n.nodeValue = n.nodeValue.replace(/\\\[([\s\S]+?)\\\]/g, function (m, f) { return '\\[' + G.brk(f, innerWidth < 375 ? 17 : 20) + '\\]'; }); };
  G.static = function () { G.breakAll(); T.$$('.gp[data-p]').forEach(function (d) { var o = JSON.parse(d.dataset.p), c = d.parentNode.querySelector('figcaption'); o.alt = o.alt || (c ? c.textContent.replace(/\\[()]/g, '') : ''); d.innerHTML = G.plot(o); }); };

  /* ---------- beírható válasz a gyakorlófeladatokhoz ---------- */
  G.answers = function () {
    T.$$('.chkans[data-a]').forEach(function (el) {
      var L = JSON.parse(el.dataset.a), key = 'tk:' + document.body.dataset.mod + ':' + el.dataset.id + ':ok', art = el.closest('article'), row = T.el('div', 'row'), fb = T.el('div', 'fb'), ins = [];
      L.forEach(function (f) { var w = T.el('span', 'fld', '<span>' + f[0] + '</span>'), ai = T.answerInput(); w.appendChild(ai.input); w.appendChild(ai.root); row.appendChild(w); ins.push(ai.input); ai.input.onkeydown = function (e) { if (e.key === 'Enter') go(); }; });
      var b = T.el('button', null, 'Ellenőrzés'); b.type = 'button'; b.onclick = go; row.appendChild(b); el.appendChild(row); el.appendChild(fb);
      function mark() { if (art) art.classList.add('done'); }
      function go() {
        var v = ins.map(function (i) { return T.parse(i.value, ''); });
        if (v.some(isNaN)) { fb.className = 'fb info'; fb.textContent = 'Minden mezőbe számot írj! Jó a tört (14/3), a tizedesvessző (4,667), a √ és a π jel is.'; return; }
        var ok = v.map(function (x, k) { return Math.abs(x - L[k][1]) <= Math.max(0.0051, 0.0006 * Math.abs(L[k][1])); });
        ins.forEach(function (i, k) { i.className = ok[k] ? 'ok' : 'bad'; });
        if (ok.every(Boolean)) { fb.className = 'fb ok'; fb.textContent = '✓ Helyes! Hasonlítsd össze a leírt lépéseidet a megoldással.'; T.set(key, 1); mark(); }
        else { fb.className = 'fb no'; fb.textContent = '✗ Még nem jó' + (L.length > 1 ? ' (a pirossal jelölt mező)' : '') + '. Ellenőrizd az ábrát, az előjeleket és a behelyettesítést!'; if (T.get(key, 0) !== 1) T.set(key, 0); }
      }
      if (T.get(key, 0) === 1) mark();
    });
  };

  /* ---------- laborok ---------- */
  function lab(id, title) { var el = T.$('#' + id); if (!el) return null; el.className = 'lab'; el.innerHTML = '<div class="t">' + title + '</div><div class="seg"></div><div class="ctrl"></div><div class="fg"></div><div class="readout"></div><div class="note"></div>'; return { el: el, seg: T.$('.seg', el), c: T.$('.ctrl', el), f: T.$('.fg', el), r: T.$('.readout', el), n: T.$('.note', el) }; }
  function seg(L, items, cur, cb) { var bs = items.map(function (it) { var b = T.el('button', 'ghost' + (it[0] === cur ? ' on' : ''), it[1]); b.type = 'button'; b.onclick = function () { bs.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); cb(it[0]); }; L.seg.appendChild(b); return b; }); }
  function rd(a) { return a.map(function (p) { return '<div' + (p[2] ? ' class="wide"' : '') + '>' + p[0] + '<b>' + p[1] + '</b></div>'; }).join(''); }
  var F4 = function (x) { return T.fmt(Math.abs(x) < 5e-5 ? 0 : x, 4); }, F3 = function (x) { return T.fmt(Math.abs(x) < 5e-4 ? 0 : x, 3); }, F2 = function (x) { return T.fmt(Math.abs(x) < 5e-3 ? 0 : x, 2); };
  G.F3 = F3;
  function slid(L, label, a, b, st, v, cb) { var s = T.slider(label, a, b, st, v, '', cb); L.c.appendChild(s); return s; }

  G.labs = {
    /* alsó és felső összeg */
    sums: function (id) {
      var L = lab(id, 'Kétoldali közelítés'); if (!L) return;
      var FS = { sq: { t: 'x² a [0; 1]-on', f: function (x) { return x * x; }, a: 0, b: 1, y: [0, 1.1], xt: .25, yt: .25, v: '1/3 ≈ 0,3333' }, si: { t: 'sin x a [0; π]-n', f: Math.sin, a: 0, b: PI, y: [0, 1.15], xt: [[PI / 2, 'π/2'], [PI, 'π']], yt: .5, v: '2' }, pa: { t: '4x − x² a [0; 4]-en', f: function (x) { return 4 * x - x * x; }, a: 0, b: 4, y: [0, 4.5], xt: 1, yt: 1, v: '32/3 ≈ 10,6667' } }, k = 'sq', n = 4, on = 'both';
      function ext(f, u, w) { var lo = Infinity, hi = -Infinity; for (var i = 0; i <= 40; i++) { var y = f(u + (w - u) * i / 40); if (y < lo) lo = y; if (y > hi) hi = y; } if (k === 'si' && u < PI / 2 && w > PI / 2) hi = 1; if (k === 'pa' && u < 2 && w > 2) hi = 4; return [lo, hi]; }
      function draw() {
        var o = FS[k], h = (o.b - o.a) / n, s = 0, S = 0, bars = [];
        for (var i = 0; i < n; i++) { var u = o.a + i * h, e = ext(o.f, u, u + h); s += e[0] * h; S += e[1] * h; if (on !== 'lo') bars.push([u, u + h, on === 'both' ? e[0] : 0, e[1], 'b-up']); if (on !== 'up') bars.push([u, u + h, 0, e[0], 'b-lo']); }
        L.f.innerHTML = G.plot({ x: [o.a - (o.b - o.a) * .06, o.b + (o.b - o.a) * .06], y: o.y, xt: o.xt, yt: o.yt, bars: bars, curves: [[o.f, 'f', o.a, o.b]], alt: 'Alsó és felső téglalapok a grafikonnál' });
        L.r.innerHTML = rd([['alsó összeg, sₙ', F4(s)], ['felső összeg, Sₙ', F4(S)], ['különbség, Sₙ − sₙ', F4(S - s)], ['a terület pontos értéke', o.v]]);
        L.n.textContent = n === 1 ? 'Egyetlen téglalappal a közelítés nagyon durva. Növeld n-et!' : 'A terület mindig a két összeg közé esik. Figyeld, hogyan csökken a különbség, ha n nő!';
      }
      seg(L, [['sq', FS.sq.t], ['si', FS.si.t], ['pa', FS.pa.t]], k, function (v) { k = v; draw(); });
      slid(L, 'n (részek száma)', 1, 60, 1, n, function (v) { n = v; draw(); }).update();
      var s2 = T.el('div', 'seg'); L.c.appendChild(s2); var l2 = { seg: s2 }; seg(l2, [['both', 'mindkettő'], ['lo', 'csak alsó'], ['up', 'csak felső']], on, function (v) { on = v; draw(); });
    },
    /* előjeles terület */
    sign: function (id) {
      var L = lab(id, 'Integrál és terület: mi a különbség?'); if (!L) return;
      var FS = { c: { t: 'x³ − 4x', f: function (x) { return x * x * x - 4 * x; }, x: [-2.6, 2.6], y: [-5, 5], a: -2, b: 2 }, l: { t: 'x − 1', f: function (x) { return x - 1; }, x: [-2.6, 4.2], y: [-4, 4], a: -1, b: 3 }, s: { t: 'sin x', f: Math.sin, x: [-.4, 6.9], y: [-1.5, 1.5], a: 0, b: 6.3, xt: [[PI / 2, 'π/2'], [PI, 'π'], [1.5 * PI, '3π/2'], [2 * PI, '2π']] } }, k = 'c', a, b, sa, sb;
      function draw() { var o = FS[k], u = Math.min(a, b), w = Math.max(a, b), I = G.int(o.f, a, b), A = G.area(o.f, u, w); L.f.innerHTML = G.plot({ x: o.x, y: o.y, xt: o.xt, curves: [[o.f, 'f']], fills: u < w ? [{ f: o.f, a: u, b: w }] : [], vl: [[a, 0, o.f(a)], [b, 0, o.f(b)]], txt: [[a, o.y[1] * .92, 'a', 'tb'], [b, o.y[1] * (Math.abs(a - b) < .3 ? .75 : .92), 'b', 'tb']], alt: 'Előjeles terület' }); L.r.innerHTML = rd([['integrál a-tól b-ig', F3(I)], ['terület', F3(A)], ['tengely feletti rész', F3((A + (a <= b ? I : -I)) / 2)], ['tengely alatti rész', F3((A - (a <= b ? I : -I)) / 2)]]); L.n.innerHTML = a > b ? 'Most a &gt; b: a határok felcserélése miatt az integrál előjelet vált.' : 'Az integrál = a zöld rész területe − a piros rész területe. A terület = a kettő összege.'; }
      function mk() { var o = FS[k]; L.c.innerHTML = ''; a = o.a; b = o.b; sa = slid(L, 'a', Math.ceil(o.x[0] * 10) / 10, Math.floor(o.x[1] * 10) / 10, .1, a, function (v) { a = v; draw(); }); sb = slid(L, 'b', Math.ceil(o.x[0] * 10) / 10, Math.floor(o.x[1] * 10) / 10, .1, b, function (v) { b = v; draw(); }); sa.update(); sb.update(); }
      seg(L, [['c', FS.c.t], ['l', FS.l.t], ['s', FS.s.t]], k, function (v) { k = v; mk(); }); mk();
    },
    /* integrálfüggvény */
    accum: function (id) {
      var L = lab(id, 'Az integrálfüggvény születése'); if (!L) return;
      var FS = { l: { t: 'f(t) = t − 2', f: function (x) { return x - 2; }, T: function (x) { return x * x / 2 - 2 * x; }, x: [-.3, 5.3], y: [-2.6, 3.4], Y: [-2.6, 3.4] }, q: { t: 'f(t) = 4t − t²', f: function (x) { return 4 * x - x * x; }, T: function (x) { return 2 * x * x - x * x * x / 3; }, x: [-.3, 5.3], y: [-5, 5], Y: [-2, 12] }, c: { t: 'f(t) = cos t', f: Math.cos, T: Math.sin, x: [-.3, 6.7], y: [-1.4, 1.4], Y: [-1.4, 1.4], xt: [[PI / 2, 'π/2'], [PI, 'π'], [1.5 * PI, '3π/2'], [2 * PI, '2π']] } }, k = 'l', x = 1;
      function draw() { var o = FS[k], m = o.f(x), y = o.T(x), d = .9; L.f.innerHTML = '<div class="cmp"><figure class="figwrap">' + G.plot({ x: o.x, y: o.y, xt: o.xt, yt: k === 'q' ? 2 : 1, xn: 't', curves: [[o.f, 'f', 0, o.x[1]]], fills: x > 0 ? [{ f: o.f, a: 0, b: x }] : [], pts: [[x, m]], alt: 'f grafikonja' }) + '<figcaption>f(t), és az előjeles terület 0-tól x-ig</figcaption></figure><figure class="figwrap">' + G.plot({ x: o.x, y: o.Y, xt: o.xt, yt: k === 'q' ? 4 : 1, curves: [[o.T, 'd', 0, x], [o.T, 'n', 0, o.x[1]]], lines: [[x - d, y - m * d, x + d, y + m * d, 'cv c-t']], pts: [[x, y]], alt: 'T grafikonja és érintője' }) + '<figcaption>T(x) grafikonja és az érintője</figcaption></figure></div>'; L.r.innerHTML = rd([['x', F2(x)], ['T(x), az előjeles terület', F3(y)], ['f(x), a magasság', F3(m)], ['a T érintőjének meredeksége', F3(m)]]); L.n.textContent = Math.abs(m) < .06 ? 'Itt f(x) = 0: a T érintője vízszintes, itt lehet szélsőértéke.' : m > 0 ? 'f(x) pozitív: a terület nő, ezért T növekszik.' : 'f(x) negatív: negatív terület adódik hozzá, ezért T csökken.'; }
      function mk() { L.c.innerHTML = ''; x = 1; slid(L, 'x', 0, k === 'c' ? 6.2 : 5, .1, x, function (v) { x = v; draw(); }).update(); }
      seg(L, [['l', FS.l.t], ['q', FS.q.t], ['c', FS.c.t]], k, function (v) { k = v; mk(); }); mk();
    },
    /* primitív függvények serege */
    family: function (id) {
      var L = lab(id, 'Végtelen sok primitív függvény: F(x) = x² − 2x + C'); if (!L) return; var C = 0;
      slid(L, 'C', -3, 4, .5, C, function (v) { C = v; var cs = []; for (var c = -4; c <= 5; c++) cs.push([(function (c) { return function (x) { return x * x - 2 * x + c; }; })(c), 'n']); cs.push([function (x) { return x * x - 2 * x + C; }, 'd']); var m = 2, y = C, d = .8; L.f.innerHTML = G.plot({ x: [-2, 4], y: [-4, 6], h: 300, curves: cs, lines: [[2 - d, y - m * d, 2 + d, y + m * d, 'cv c-t']], pts: [[2, y]], alt: 'Eltolt parabolák' }); L.r.innerHTML = rd([['F(x)', 'x² − 2x' + (C ? (C > 0 ? ' + ' : ' − ') + String(Math.abs(C)).replace('.', ',') : '')], ['F(2)', F2(C)], ['az érintő meredeksége x = 2-nél', '2']]); L.n.textContent = 'Bármely C-re F′(x) = 2x − 2, ezért x = 2-nél minden görbe érintője ugyanolyan meredek. Egy adott pont, például F(2) = 3 kijelöli C-t.'; }).update();
    },
    /* Newton–Leibniz */
    nl: function (id) {
      var L = lab(id, 'Terület balra, magasságkülönbség jobbra'); if (!L) return; var a = 1, b = 3, ok = false, f = function (x) { return x * x / 2 - x + 1; }, P = function (x) { return x * x * x / 6 - x * x / 2 + x; };
      function draw() { if (!ok) return; L.f.innerHTML = '<div class="cmp"><figure class="figwrap">' + G.plot({ x: [-.3, 4.3], y: [-.5, 5.4], curves: [[f, 'f', 0, 4]], fills: a !== b ? [{ f: f, a: Math.min(a, b), b: Math.max(a, b), s: a < b ? 'pos' : 'neg' }] : [], alt: 'f grafikonja' }) + '<figcaption>f(x) = x²/2 − x + 1</figcaption></figure><figure class="figwrap">' + G.plot({ x: [-.3, 4.3], y: [-.5, 7], curves: [[P, 'd', 0, 4]], lines: [[a, P(a), 4.2, P(a), 'vl'], [b, P(b), 4.2, P(b), 'vl'], [4.1, P(a), 4.1, P(b), 'hl']], pts: [[a, P(a)], [b, P(b)]], alt: 'F grafikonja' }) + '<figcaption>F(x) = x³/6 − x²/2 + x</figcaption></figure></div>'; L.r.innerHTML = rd([['F(b)', F3(P(b))], ['F(a)', F3(P(a))], ['F(b) − F(a)', F3(P(b) - P(a))], ['a terület közelítő összeggel', F3(G.int(f, a, b))]]); L.n.textContent = 'A narancs szakasz hossza pontosan annyi, mint a satírozott terület.'; }
      slid(L, 'a', 0, 4, .1, a, function (v) { a = v; draw(); }); slid(L, 'b', 0, 4, .1, b, function (v) { b = v; draw(); }); ok = true; draw(); T.$$('label', L.c).forEach(function (x) { x.update(); });
    },
    /* szinuszos terület */
    sinus: function (id) {
      var L = lab(id, 'f(x) = A·sin x + d a [0; 2π] intervallumon'); if (!L) return; var A = 2, d = 0, ok = false;
      function draw() { if (!ok) return; var f = function (x) { return A * Math.sin(x) + d; }; L.f.innerHTML = G.plot({ x: [-.3, 6.8], y: [-4.4, 4.4], xt: [[PI / 2, 'π/2'], [PI, 'π'], [1.5 * PI, '3π/2'], [2 * PI, '2π']], curves: [[f, 'f', 0, 2 * PI]], fills: [{ f: f, a: 0, b: 2 * PI }], alt: 'Szinuszos terület' }); L.r.innerHTML = rd([['integrál', F3(G.int(f, 0, 2 * PI))], ['d · 2π', F3(d * 2 * PI)], ['terület', F3(G.area(f, 0, 2 * PI))]]); L.n.textContent = d === 0 ? 'Eltolás nélkül a két ív kioltja egymást: az integrál 0, a terület 4|A|.' : 'A szinuszos rész integrálja egy teljes perióduson 0, ezért az integrál csak d-től függ: d · 2π.'; }
      slid(L, 'A', -3, 3, .5, A, function (v) { A = v; draw(); }); slid(L, 'd', -1.5, 1.5, .5, d, function (v) { d = v; draw(); }); ok = true; T.$$('label', L.c).forEach(function (x) { x.update(); });
    },
    /* parabola és egyenes */
    chord: function (id) {
      var L = lab(id, 'Az y = x² parabola és az y = mx + b egyenes'); if (!L) return; var m = 1, b = 2, ok = false;
      function draw() { if (!ok) return; var D = m * m + 4 * b, f = function (x) { return x * x; }, g = function (x) { return m * x + b; }, o = { x: [-3.4, 3.4], y: [-3, 9], yt: 2, curves: [[f, 'f'], [g, 'g']], alt: 'Parabola és egyenes' }, r; if (D > 1e-9) { r = Math.sqrt(D); var u = (m - r) / 2, w = (m + r) / 2; o.fills = [{ f: g, g: f, a: u, b: w, s: 'mid' }]; o.pts = [[u, u * u], [w, w * w]]; L.r.innerHTML = rd([['metszéspontok, x₁ és x₂', F2(u) + '; ' + F2(w)], ['x₂ − x₁ = √D', F3(r)], ['bezárt terület', F3(r * r * r / 6)]]); L.n.textContent = 'Az egyenes van felül, ezért az (mx + b) − x² különbséget integráljuk.'; } else { L.r.innerHTML = rd([['D = m² + 4b', F2(D)], ['bezárt terület', 'nincs']]); L.n.textContent = D > -1e-9 ? 'D = 0: az egyenes érinti a parabolát, nem zárnak be síkidomot.' : 'D negatív: nincs közös pont.'; } L.f.innerHTML = G.plot(o); }
      slid(L, 'm', -3, 3, .5, m, function (v) { m = v; draw(); }); slid(L, 'b', -2, 6, .25, b, function (v) { b = v; draw(); }); ok = true; T.$$('label', L.c).forEach(function (x) { x.update(); });
    },
    /* szélsőérték */
    minarea: function (id) {
      var L = lab(id, 'Keresd meg a legkisebb összterületet!'); if (!L) return; var f = function (x) { return x * x; }, Tt = function (c) { return 4 * c * c * c / 3 - c * c + 1 / 3; };
      slid(L, 'c', 0, 1, .05, .8, function (c) { L.f.innerHTML = '<div class="cmp"><figure class="figwrap">' + G.plot({ x: [-.08, 1.1], y: [-.08, 1.12], xt: .25, yt: .25, curves: [[f, 'f', 0, 1], [function () { return c * c; }, 'g', 0, 1]], fills: [{ f: function () { return c * c; }, g: f, a: 0, b: c, s: 'mid' }, { f: f, g: function () { return c * c; }, a: c, b: 1, s: 'mid' }].filter(function (q) { return q.b - q.a > 1e-6; }), pts: [[c, c * c]], alt: 'Két terület' }) + '<figcaption>y = x² és y = c²</figcaption></figure><figure class="figwrap">' + G.plot({ x: [-.08, 1.1], y: [-.05, .75], xt: .25, yt: .25, xn: 'c', yn: 'T', curves: [[Tt, 'd', 0, 1]], pts: [[c, Tt(c)]], alt: 'A területfüggvény' }) + '<figcaption>T(c), az összterület</figcaption></figure></div>'; L.r.innerHTML = rd([['bal oldali rész, 2c³/3', F4(2 * c * c * c / 3)], ['jobb oldali rész', F4(1 / 3 - c * c + 2 * c * c * c / 3)], ['összterület, T(c)', F4(Tt(c))]]); L.n.textContent = Math.abs(c - .5) < .001 ? 'Ez a minimum: c = 1/2, T = 1/4. Most igazold deriválással!' : 'Mozgasd c-t, és figyeld a jobb oldali görbét!'; }).update();
    },
    /* mozgás */
    motion: function (id) {
      var L = lab(id, 'Egy test mozgása: v(t) = 3t² − 12t + 9 (m/s)'); if (!L) return; var v = function (t) { return 3 * t * t - 12 * t + 9; }, S = function (t) { return t * t * t - 6 * t * t + 9 * t; };
      slid(L, 't (s)', 0, 4, .1, 1, function (t) { var u = t <= 1 ? S(t) : t <= 3 ? 4 + 4 - S(t) : 8 + S(t); L.f.innerHTML = G.plot({ x: [-.2, 4.3], y: [-4, 10], yt: 3, xn: 't', yn: 'v', curves: [[v, 'f', 0, 4]], fills: t > 0 ? [{ f: v, a: 0, b: t }] : [], pts: [[t, v(t)]], alt: 'Sebesség–idő grafikon' }) + '<div class="gp"><svg class="ig" viewBox="0 0 420 60" role="img" aria-label="A test helye"><line class="axis" x1="30" x2="400" y1="34" y2="34"/>' + [0, 1, 2, 3, 4].map(function (k) { return '<line class="axis" x1="' + (50 + 80 * k) + '" x2="' + (50 + 80 * k) + '" y1="30" y2="38"/><text x="' + (50 + 80 * k) + '" y="54" text-anchor="middle">' + k + ' m</text>'; }).join('') + '<circle class="dt" cx="' + (50 + 80 * S(t)) + '" cy="34" r="8"/></svg></div>'; L.r.innerHTML = rd([['sebesség', F2(v(t)) + ' m/s'], ['elmozdulás (integrál)', F2(S(t)) + ' m'], ['megtett út (terület)', F2(u) + ' m']]); L.n.textContent = v(t) < -.01 ? 'A sebesség negatív: a test visszafelé megy, az elmozdulás csökken, a megtett út tovább nő.' : 'A sebesség nem negatív: a test előre halad.'; }).update();
    },
    /* forgástest */
    solid: function (id) {
      var L = lab(id, 'Forgástest korongokból'); if (!L) return;
      var FS = { k: { t: 'kúp: y = x/2', f: function (x) { return x / 2; }, a: 0, b: 4, v: 16 * PI / 3, V: '16π/3' }, g: { t: 'gömb: y = √(4 − x²)', f: function (x) { return Math.sqrt(Math.max(0, 4 - x * x)); }, a: -2, b: 2, v: 32 * PI / 3, V: '32π/3' }, r: { t: 'y = √x', f: function (x) { return Math.sqrt(Math.max(0, x)); }, a: 0, b: 4, v: 8 * PI, V: '8π' } }, k = 'k', n = 6;
      function draw() { var o = FS[k], sc = 72, x0 = 210 - (o.a + o.b) / 2 * sc, cy = 165, X = function (x) { return r1(x0 + x * sc); }, h = (o.b - o.a) / n, V = 0, s = '<line class="vl" x1="20" x2="400" y1="' + cy + '" y2="' + cy + '"/>'; for (var i = 0; i < n; i++) { var u = o.a + i * h, r = o.f(u + h / 2), R = r1(r * sc * .98), e = Math.max(1, r1(R * .22)), xa = X(u), xb = X(u + h); V += PI * r * r * h; s += '<path d="M' + xa + ',' + (cy - R) + 'L' + xb + ',' + (cy - R) + 'A' + e + ',' + R + ' 0 0 1 ' + xb + ',' + (cy + R) + 'L' + xa + ',' + (cy + R) + 'A' + e + ',' + R + ' 0 0 1 ' + xa + ',' + (cy - R) + 'Z" fill="#2a6fd0" fill-opacity=".22" stroke="#2a4bb0" stroke-width="1"/><ellipse cx="' + xb + '" cy="' + cy + '" rx="' + e + '" ry="' + R + '" fill="#cfe0fa" fill-opacity=".75" stroke="#2a4bb0" stroke-width="1"/>'; } var p = ''; for (i = 0; i <= 80; i++) { var x = o.a + (o.b - o.a) * i / 80; p += (i ? 'L' : 'M') + X(x) + ',' + r1(cy - o.f(x) * sc); } s += '<path class="cv c-t" d="' + p + '"/>'; L.f.innerHTML = '<div class="gp"><svg class="ig" viewBox="0 0 420 330" role="img" aria-label="Forgástest korongokra bontva">' + s + '</svg></div>'; L.r.innerHTML = rd([['korongok össztérfogata', F3(V)], ['pontos térfogat', o.V + ' ≈ ' + F3(o.v)], ['eltérés', F3(Math.abs(V - o.v))]]); L.n.textContent = 'Egy korong térfogata π · f(x)² · (vastagság). Ha n nő, az összeg a térfogathoz tart.'; }
      seg(L, [['k', FS.k.t], ['g', FS.g.t], ['r', FS.r.t]], k, function (v) { k = v; draw(); });
      slid(L, 'n (korongok)', 1, 40, 1, n, function (v) { n = v; draw(); }).update();
    }
  };

  /* ---------- törtek és TeX-segédek ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function Q(n, d) { d = d || 1; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function add(a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); } function sub(a, b) { return add(a, Q(-b.n, b.d)); } function mul(a, b) { return Q(a.n * b.n, a.d * b.d); } function val(a) { return a.n / a.d; }
  function tx(a) { return a.d === 1 ? String(a.n) : (a.n < 0 ? '-' : '') + '\\frac{' + Math.abs(a.n) + '}{' + a.d + '}'; }
  function par(a) { var s = tx(a); return a.n < 0 ? '\\left(' + s + '\\right)' : s; }
  /* polinom: együtthatók a konstanstól felfelé */
  function peval(p, x) { var s = Q(0), pw = Q(1); p.forEach(function (c) { s = add(s, mul(c, pw)); pw = mul(pw, x); }); return s; }
  function pint(p) { return [Q(0)].concat(p.map(function (c, i) { return Q(c.n, c.d * (i + 1)); })); }
  function ptx(p) { var s = ''; for (var i = p.length - 1; i >= 0; i--) { var c = p[i]; if (!c.n) continue; var a = Q(Math.abs(c.n), c.d), v = i === 0 ? '' : i === 1 ? 'x' : 'x^' + i, k = a.n === 1 && a.d === 1 && i ? '' : a.d !== 1 && i && a.n === 1 ? null : tx(a); var body = i && a.d !== 1 ? '\\frac{' + (a.n === 1 ? '' : a.n) + v + '}{' + a.d + '}' : k + v; s += (c.n < 0 ? (s ? '-' : '-') : (s ? '+' : '')) + body; } return s || '0'; }
  function pfn(p) { return function (x) { var s = 0; for (var i = p.length - 1; i >= 0; i--) s = s * x + val(p[i]); return s; }; }
  function I(a) { return a.map(function (n) { return Q(n); }); }
  var R = T.rnd, P = T.pick;
  function nz(a, b) { var v; do v = R(a, b); while (!v); return v; }
  function m(s) { return '\\(' + s + '\\)'; } function M(s) { s = s.replace(/([^,])dx/g, '$1\\,dx'); return '\\[' + (narrow ? G.brk(s, innerWidth < 375 ? 17 : 20) : s) + '\\]'; }
  function st(a) { return '<ol class="msteps">' + a.map(function (x) { return '<li><div class="st-t">' + x[0] + '</div><div class="st-b">' + x[1] + '</div></li>'; }).join('') + '</ol>'; }
  function ans(s) { return '<div class="answer"><span class="al">Válasz</span><p>' + s + '</p></div>'; }
  function fig(o) { return '<figure class="figwrap">' + G.plot(o) + '</figure>'; }
  function box(f, a, b) { var lo = 0, hi = 0; for (var i = 0; i <= 100; i++) { var y = f(a + (b - a) * i / 100); lo = Math.min(lo, y); hi = Math.max(hi, y); } var h = hi - lo || 1; return [lo - .12 * h, hi + .12 * h]; }
  function stepOf(h) { return h > 60 ? 20 : h > 30 ? 10 : h > 14 ? 5 : h > 7 ? 2 : 1; }
  function fplot(f, a, b, ex) { var pad = Math.max(.6, (b - a) * .15), x0 = Math.min(0, a) - pad, x1 = Math.max(0, b) + pad, y = box(f, a - pad * .5, b + pad * .5); return Object.assign({ x: [x0, x1], y: y, yt: stepOf(y[1] - y[0]), xt: stepOf(x1 - x0), curves: [[f, 'f']], fills: [{ f: f, a: a, b: b }] }, ex || {}); }
  function evalSteps(p, a, b) { var F0 = pint(p), Fb = peval(F0, Q(b)), Fa = peval(F0, Q(a)), r = sub(Fb, Fa); return { F: F0, Fa: Fa, Fb: Fb, r: r, tex: M('\\int_{' + a + '}^{' + b + '}\\left(' + ptx(p) + '\\right)dx=\\left[' + ptx(F0) + '\\right]_{' + a + '}^{' + b + '}') + M('F(' + b + ')=' + tx(Fb) + ',\\qquad F(' + a + ')=' + tx(Fa)) + M('F(' + b + ')-F(' + a + ')=' + tx(Fb) + '-' + par(Fa) + '=' + tx(r)) }; }
  G._ = { Q: Q, pint: pint, peval: peval, ptx: ptx, evalSteps: evalSteps };

  G.gens = {
    sum: function () {
      var c = R(1, 3), b = R(1, 3), n = P([2, 3, 4, 5]), k = P([1, 2]), h = Q(b, n), lo = Q(0), hi = Q(0), Ls = [], Us = [], bars = [], f = function (x) { return c * Math.pow(x, k); };
      for (var i = 0; i < n; i++) { var y0 = mul(Q(c), k === 1 ? mul(h, Q(i)) : mul(mul(h, Q(i)), mul(h, Q(i)))), y1 = mul(Q(c), k === 1 ? mul(h, Q(i + 1)) : mul(mul(h, Q(i + 1)), mul(h, Q(i + 1)))); lo = add(lo, y0); hi = add(hi, y1); Ls.push(tx(y0)); Us.push(tx(y1)); bars.push([i * b / n, (i + 1) * b / n, val(y0), val(y1), 'b-up'], [i * b / n, (i + 1) * b / n, 0, val(y0), 'b-lo']); }
      var s = mul(lo, h), S = mul(hi, h), ft = (c === 1 ? '' : c) + (k === 1 ? 'x' : 'x^2'), y = c * Math.pow(b, k);
      return { q: '<p>Számítsd ki az ' + m('f(x)=' + ft) + ' függvényhez tartozó alsó és felső összeget a ' + m('[0;' + b + ']') + ' intervallumon, ha azt ' + m('n=' + n) + ' egyenlő részre osztod!</p>', fields: [{ label: 'alsó összeg', a: val(s) }, { label: 'felső összeg', a: val(S) }], tips: ['Mekkora egy rész hossza?', 'A függvény növekvő: a legkisebb érték a rész bal, a legnagyobb a jobb végpontjában van.'], sol: fig({ x: [-.08 * b, b * 1.08], y: [-.05 * y, y * 1.1], xt: b > 1 ? 1 : .5, yt: y > 14 ? 5 : y > 5 ? 2 : y > 2 ? 1 : .5, bars: bars, curves: [[f, 'f', 0, b]] }) + st([['Egy rész hossza', M('h=\\frac{' + b + '}{' + n + '}=' + tx(h))], ['Alsó összeg: a bal végpontok értékei', M('s_' + n + '=' + tx(h) + '\\cdot\\left(' + Ls.join('+') + '\\right)=' + tx(h) + '\\cdot ' + tx(lo) + '=' + tx(s))], ['Felső összeg: a jobb végpontok értékei', M('S_' + n + '=' + tx(h) + '\\cdot\\left(' + Us.join('+') + '\\right)=' + tx(h) + '\\cdot ' + tx(hi) + '=' + tx(S))]]) + ans(m('s_' + n + '=' + tx(s)) + ' és ' + m('S_' + n + '=' + tx(S))) };
    },
    prop: function () {
      var b = R(1, 3), c = b + R(1, 4), u = nz(-6, 8), w = nz(-6, 8), k = R(2, 4), d = nz(-3, 3), t = u + w, r = k * w + d * (c - b);
      return { q: '<p>Tudjuk, hogy ' + m('\\int_0^{' + b + '}f(x)\\,dx=' + u) + ' és ' + m('\\int_0^{' + c + '}f(x)\\,dx=' + t) + '. Mennyi az alábbi integrál?</p>' + M('\\int_{' + b + '}^{' + c + '}\\left(' + k + 'f(x)' + (d < 0 ? '-' : '+') + Math.abs(d) + '\\right)dx'), fields: [{ label: 'az integrál', a: r }], tips: ['Előbb számítsd ki f integrálját a [' + b + '; ' + c + '] intervallumon!', 'A konstans függvény integrálja: konstans × az intervallum hossza.'], sol: st([['Az intervallum felbontása', M('\\int_{' + b + '}^{' + c + '}f=\\int_0^{' + c + '}f-\\int_0^{' + b + '}f=' + t + '-' + (u < 0 ? '(' + u + ')' : u) + '=' + w)], ['Összeg és konstansszoros', M('\\int_{' + b + '}^{' + c + '}\\left(' + k + 'f(x)' + (d < 0 ? '-' : '+') + Math.abs(d) + '\\right)dx=' + k + '\\cdot' + (w < 0 ? '(' + w + ')' : w) + (d < 0 ? '-' : '+') + Math.abs(d) + '\\cdot(' + c + '-' + b + ')')], ['Számolás', M(k * w + (d * (c - b) < 0 ? '' : '+') + d * (c - b) + '=' + r)]]) + ans(m(String(r))) };
    },
    prim: function () {
      var a = nz(-2, 2), b = nz(-3, 3), c = R(-4, 4), p = I([c, 2 * b, 3 * a]), x0 = P([-1, 1, 2]), y0 = R(-5, 5), x1 = P([-2, 0, 3]), F0 = I([0, c, b, a]), v0 = val(peval(F0, Q(x0))), C = y0 - v0, r = val(peval(F0, Q(x1))) + C, Fc = I([C, c, b, a]);
      return { q: '<p>Az ' + m('F') + ' függvényre ' + m("F'(x)=" + ptx(p)) + ' minden valós ' + m('x') + '-re, és ' + m('F(' + x0 + ')=' + y0) + '. Mennyi ' + m('F(' + x1 + ')') + '?</p>', fields: [{ label: 'F(' + String(x1).replace('-', '−') + ') =', a: r }], tips: ['Írd fel az összes primitív függvényt, a + C taggal együtt!', 'A megadott pontból számítsd ki C-t.'], sol: st([['Az összes primitív függvény', M('F(x)=' + ptx(F0) + '+C')], ['A konstans meghatározása', M('F(' + x0 + ')=' + v0 + '+C=' + y0 + '\\quad\\Rightarrow\\quad C=' + C)], ['Behelyettesítés', M('F(x)=' + ptx(Fc)) + M('F(' + x1 + ')=' + r)], ['Ellenőrzés deriválással', M("F'(x)=" + ptx(p) + '\\ ✓')]]) + ans(m('F(' + x1 + ')=' + r)) };
    },
    nl: function () {
      var deg = P([1, 2, 2, 3]), p, a = R(-2, 1), b = a + R(1, 3); p = deg === 1 ? I([R(-4, 5), nz(-4, 4)]) : deg === 2 ? I([R(-4, 5), R(-4, 4), nz(-3, 3)]) : I([R(-3, 3), R(-3, 3), 0, P([-1, 1, 2])]);
      var e = evalSteps(p, a, b);
      return { q: '<p>Számítsd ki a határozott integrált!</p>' + M('\\int_{' + a + '}^{' + b + '}\\left(' + ptx(p) + '\\right)dx'), fields: [{ label: 'az integrál', a: val(e.r) }], tips: ['Tagonként keresd a primitív függvényt!', 'F(b) és F(a) kerüljön külön sorba, és F(a)-t zárójelben vond ki.'], sol: fig(fplot(pfn(p), a, b)) + st([['Primitív függvény és behelyettesítés', e.tex], ['Az eredmény jelentése', '<p>Ez az <b>előjeles</b> terület: a zöld rész pluszban, a piros mínuszban számít.</p>']]) + ans(m(tx(e.r))) };
    },
    nltrig: function () {
      var A = nz(-4, 4), B = nz(-4, 4), Z = [['0', 0, 0, 1], ['\\frac{\\pi}{2}', PI / 2, 1, 0], ['\\pi', PI, 0, -1], ['\\frac{3\\pi}{2}', 1.5 * PI, -1, 0], ['2\\pi', 2 * PI, 0, 1]], i = R(0, 3), j = R(i + 1, 4), a = Z[i], b = Z[j], Fb = -A * b[3] + B * b[2], Fa = -A * a[3] + B * a[2], co = function (k, s, first) { return (k < 0 ? '-' : first ? '' : '+') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + s; }, f = function (x) { return A * Math.sin(x) + B * Math.cos(x); }, mx = Math.hypot(A, B) * 1.2;
      return { q: '<p>Számítsd ki a határozott integrált!</p>' + M('\\int_{' + a[0] + '}^{' + b[0] + '}\\left(' + co(A, '\\sin x', 1) + co(B, '\\cos x') + '\\right)dx'), fields: [{ label: 'az integrál', a: Fb - Fa }], tips: ['A sin x primitív függvénye −cos x, a cos x-é sin x.', 'A határok radiánban vannak.'], sol: fig({ x: [-.3, 6.8], y: [-mx, mx], xt: [[PI / 2, 'π/2'], [PI, 'π'], [1.5 * PI, '3π/2'], [2 * PI, '2π']], yt: stepOf(2 * mx), curves: [[f, 'f']], fills: [{ f: f, a: a[1], b: b[1] }] }) + st([['Primitív függvény', M('F(x)=' + co(-A, '\\cos x', 1) + co(B, '\\sin x'))], ['Behelyettesítés', M('F\\left(' + b[0] + '\\right)=' + Fb + ',\\qquad F\\left(' + a[0] + '\\right)=' + Fa)], ['Különbség', M(Fb + '-' + (Fa < 0 ? '(' + Fa + ')' : Fa) + '=' + (Fb - Fa))]]) + ans(m(String(Fb - Fa))) };
    },
    area: function () {
      var s = P([1, -1]), mode = P(['q', 'q', 'c']), p, a, b, z;
      if (mode === 'q') { var u = R(-2, 1), w = u + R(2, 3); p = I([s * u * w, -s * (u + w), s]); a = u + P([0, -1, 1]); b = w + P([0, 1]); if (b - a < 2) b = w + 1; z = [u, w]; }
      else { var q = P([1, 2]); p = I([0, -s * q * q, 0, s]); a = P([-q, 0, -q]); b = P([q, q + 1]); z = [-q, 0, q]; }
      var f = pfn(p), F0 = pint(p), c = [a].concat(z.filter(function (t) { return t > a && t < b; }), [b]), parts = [], I0 = Q(0), A0 = Q(0), i, h = '';
      for (i = 0; i + 1 < c.length; i++) { var r = sub(peval(F0, Q(c[i + 1])), peval(F0, Q(c[i]))); parts.push(r); I0 = add(I0, r); A0 = add(A0, Q(Math.abs(r.n), r.d)); h += M('\\int_{' + c[i] + '}^{' + c[i + 1] + '}f(x)\\,dx=' + tx(peval(F0, Q(c[i + 1]))) + '-' + par(peval(F0, Q(c[i]))) + '=' + tx(r)); }
      return { q: '<p>Legyen ' + m('f(x)=' + ptx(p)) + ', és tekintsük a ' + m('[' + a + ';' + b + ']') + ' intervallumot. Mennyi az <b>integrál</b>, és mekkora a grafikon és az x tengely közti <b>terület</b>?</p>', fields: [{ label: 'integrál', a: val(I0) }, { label: 'terület', a: val(A0) }], tips: ['Keresd meg a zérushelyeket, és nézd meg, melyik esik az intervallum belsejébe!', 'A zérushelyeknél bontsd fel az intervallumot.'], sol: fig(fplot(f, a, b)) + st([['Zérushelyek', M('f(x)=0\\iff x\\in\\{' + z.join(';\\ ') + '\\}') + '<p>Az intervallum belsejébe eső zérushelyek: ' + (c.length > 2 ? m(c.slice(1, -1).join(';\\ ')) : 'nincs, ezért nem kell felbontani') + '.</p>'], ['Primitív függvény', M('F(x)=' + ptx(F0))], ['Részintegrálok', h], ['Integrál és terület', M('\\int_{' + a + '}^{' + b + '}f(x)\\,dx=' + parts.map(function (r, k) { return k ? (r.n < 0 ? tx(r) : '+' + tx(r)) : tx(r); }).join('') + (parts.length > 1 ? '=' + tx(I0) : '')) + M('T=' + parts.map(function (r) { return '\\left|' + tx(r) + '\\right|'; }).join('+') + '=' + tx(A0))]]) + ans('Az integrál ' + m(tx(I0)) + ', a terület ' + m(tx(A0)) + '.') };
    },
    sinarea: function () {
      var A = P([1, 2, 3, 4, 5]), sg = P([1, -1]), co = P([0, 1]), n = P([1, 2, 3, 4]), a = 0, name = co ? '\\cos x' : '\\sin x', f = function (x) { return sg * A * (co ? Math.cos(x) : Math.sin(x)); }, br = co ? [0, .5, 1.5, 2.5, 3.5] : [0, 1, 2, 3, 4], lim = co ? [0, .5, 1, 1.5, 2][n] : [0, .5, 1, 1.5, 2][n], b = lim * PI, F0 = function (x) { return sg * A * (co ? Math.sin(x) : -Math.cos(x)); }, c = [0].concat(br.slice(1).filter(function (t) { return t < lim; }), [lim]), nm = function (t) { return t === 0 ? '0' : t === 1 ? '\\pi' : t === 2 ? '2\\pi' : '\\frac{' + (2 * t === 1 ? '' : 2 * t) + '\\pi}{2}'; }, h = '', tot = 0, I0 = 0, q = sg * A;
      for (var i = 0; i + 1 < c.length; i++) { var r = Math.round(F0(c[i + 1] * PI) - F0(c[i] * PI)); tot += Math.abs(r); I0 += r; h += M('\\int_{' + nm(c[i]) + '}^{' + nm(c[i + 1]) + '}f(x)\\,dx=' + r); }
      var ft = (q === 1 ? '' : q === -1 ? '-' : q) + name;
      return { q: '<p>Mekkora területet zár be az ' + m('f(x)=' + ft) + ' függvény grafikonja és az x tengely a ' + m('\\left[0;' + nm(lim) + '\\right]') + ' intervallumon? Mennyi ugyanitt az integrál?</p>', fields: [{ label: 'integrál', a: I0 }, { label: 'terület', a: tot }], tips: ['Hol vált előjelet a függvény?', 'Egy teljes ív és az x tengely közti terület |A| · 2, egy fél ívé |A|.'], sol: fig({ x: [-.3, 6.8], y: [-A * 1.25, A * 1.25], xt: [[PI / 2, 'π/2'], [PI, 'π'], [1.5 * PI, '3π/2'], [2 * PI, '2π']], curves: [[f, 'f']], fills: [{ f: f, a: 0, b: b }] }) + st([['Primitív függvény', M('F(x)=' + (co ? (q === 1 ? '' : q === -1 ? '-' : q) + '\\sin x' : (-q === 1 ? '' : -q === -1 ? '-' : -q) + '\\cos x'))], ['Részintegrálok az előjelváltásoknál bontva', h], ['Összegzés', M('\\int_0^{' + nm(lim) + '}f(x)\\,dx=' + I0 + ',\\qquad T=' + tot)]]) + ans('Az integrál ' + m(String(I0)) + ', a terület ' + m(String(tot)) + '.') };
    },
    between: function () {
      var u = R(-3, 1), w = u + R(1, 4), k = P([1, 1, -1]), B0 = R(-2, 2), C0 = R(-3, 3), p = I([C0, B0, k]), g = I([C0 - k * u * w, B0 + k * (u + w)]), f = pfn(p), gf = pfn(g), top = k > 0 ? g : p, bot = k > 0 ? p : g, d = [0, 1, 2].map(function (i) { return sub(top[i] || Q(0), bot[i] || Q(0)); }), e = evalSteps(d, u, w), y = box(f, u - .7, w + .7), y2 = box(gf, u - .7, w + .7), Y = [Math.min(y[0], y2[0]), Math.max(y[1], y2[1])], xx = [Math.min(0, u) - .9, Math.max(0, w) + .9];
      return { q: '<p>Mekkora területű síkidomot zár közre az ' + m('y=' + ptx(p)) + ' parabola és az ' + m('y=' + ptx(g)) + ' egyenes?</p>', fields: [{ label: 'x₁ (kisebb)', a: u }, { label: 'x₂ (nagyobb)', a: w }, { label: 'terület', a: val(e.r) }], tips: ['A metszéspontokhoz tedd egyenlővé a két kifejezést!', 'Melyik görbe van felül a két metszéspont között? Próbálj ki egy közbülső pontot.'], sol: fig({ x: xx, y: Y, yt: stepOf(Y[1] - Y[0]), curves: [[f, 'f'], [gf, 'g']], fills: [{ f: pfn(top), g: pfn(bot), a: u, b: w, s: 'mid' }], pts: [[u, f(u)], [w, f(w)]] }) + st([['Metszéspontok', M(ptx(p) + '=' + ptx(g)) + '<p>Rendezve ' + m(ptx(d.map(function (c) { return Q(-c.n * (k > 0 ? 1 : -1), c.d); })) + '=0') + ', innen ' + m('x_1=' + u + ',\\ x_2=' + w) + '.</p>'], ['Melyik van felül?', '<p>A két metszéspont között ' + (k > 0 ? 'az egyenes' : 'a parabola') + ' van felül, mert a parabola ' + (k > 0 ? 'felfelé' : 'lefelé') + ' nyílik.</p>'], ['A különbség integrálja', e.tex]]) + ans('A terület ' + m(tx(e.r)) + '.') };
    },
    lin: function () {
      var a = P([2, 3, 4]), b = R(-2, 3), n = P([1, 2, 3]), x0 = P([0, 1]), x1 = x0 + 1, u0 = a * x0 + b, u1 = a * x1 + b, r = Q(Math.pow(u1, n + 1) - Math.pow(u0, n + 1), a * (n + 1)), l = a + 'x' + (b ? (b < 0 ? '-' : '+') + Math.abs(b) : '');
      if (n === 1) n = 2, r = Q(Math.pow(u1, 3) - Math.pow(u0, 3), 3 * a);
      return { q: '<p>Számítsd ki kifejtés nélkül!</p>' + M('\\int_{' + x0 + '}^{' + x1 + '}(' + l + ')^{' + n + '}\\,dx'), fields: [{ label: 'az integrál', a: val(r) }], tips: ['Integráld úgy, mintha csak x volna a zárójelben, majd oszd el a belső függvény meredekségével!'], sol: st([['Primitív függvény', M('F(x)=\\frac{(' + l + ')^{' + (n + 1) + '}}{' + a + '\\cdot' + (n + 1) + '}')], ['Behelyettesítés', M('\\frac{' + (u1 < 0 ? '(' + u1 + ')' : u1) + '^{' + (n + 1) + '}-' + (u0 < 0 ? '(' + u0 + ')' : u0) + '^{' + (n + 1) + '}}{' + a * (n + 1) + '}=' + tx(r))]]) + ans(m(tx(r))) };
    },
    motion: function () {
      var u = R(1, 2), w = u + R(1, 2), e = P([0, 1]), c = 6, p = I([c * u * w, -c * (u + w), c]), F0 = I([0, c * u * w, -c * (u + w) / 2, c / 3]), S = function (t) { return val(peval(F0, Q(t))); }, b = w + e, c1 = S(u), c2 = S(w) - S(u), c3 = S(b) - S(w), d = S(b), l = Math.abs(c1) + Math.abs(c2) + Math.abs(c3), f = pfn(p), o = fplot(f, 0, b, { xn: 't', yn: 'v' });
      return { q: '<p>Egy test sebessége ' + m('v(t)=' + ptx(p).replace(/x/g, 't')) + ' (m/s), ahol ' + m('0\\le t\\le' + b) + ' másodperc. Mennyi az elmozdulása és a megtett útja?</p>', fields: [{ label: 'elmozdulás (m)', a: d }, { label: 'megtett út (m)', a: l }], tips: ['Mikor vált előjelet a sebesség?', 'Az elmozdulás az integrál, az út a grafikon és a t tengely közti terület.'], sol: fig(o) + st([['Előjelváltások', '<p>' + m('v(t)=6(t-' + u + ')(t-' + w + ')') + ', tehát ' + m('t=' + u) + ' és ' + m('t=' + w) + '.</p>'], ['Primitív függvény', M('s(t)=' + ptx(F0).replace(/x/g, 't'))], ['Részek', M('\\int_0^{' + u + '}v=' + c1 + ',\\quad\\int_{' + u + '}^{' + w + '}v=' + c2 + (e ? ',\\quad\\int_{' + w + '}^{' + b + '}v=' + c3 : ''))], ['Összegzés', M('\\text{elmozdulás}=' + d + ',\\qquad \\text{út}=' + l)]]) + ans('Az elmozdulás ' + m(d + '\\ \\text{m}') + ', a megtett út ' + m(l + '\\ \\text{m}') + '.') };
    }
  };
  G.end = function (sel, id, title, intro) { var el = T.$(sel); if (el) T.endless(el, { id: id, title: title, intro: intro, gen: G.gens[id] }); };
})();
