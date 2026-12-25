/* Emelt szintű trigonometria tananyag – közös motor */
(function () {
  'use strict';
  var T = (window.T = {});
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------- tárolás ---------- */
  T.get = function (k, d) {
    try { var v = localStorage.getItem('integ:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  };
  T.set = function (k, v) {
    try { localStorage.setItem('integ:' + k, JSON.stringify(v)); } catch (e) {}
  };
  T.keys = function (prefix) {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('integ:' + prefix) === 0) out.push(k.slice(6));
      }
    } catch (e) {}
    return out;
  };
  T.resetAll = function () {
    try {
      var del = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('integ:') === 0) del.push(k);
      }
      del.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  };

  /* ---------- segédek ---------- */
  T.rad = function (d) { return d * Math.PI / 180; };
  T.deg = function (r) { return r * 180 / Math.PI; };
  T.rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  T.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  T.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  T.fmt = function (x, d) {
    if (d == null) d = 2;
    var s = (Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d);
    return s.replace('.', ',').replace('-', '−');
  };
  T.sin = function (d) { return Math.sin(T.rad(d)); };
  T.cos = function (d) { return Math.cos(T.rad(d)); };
  T.tan = function (d) { return Math.tan(T.rad(d)); };
  T.asin = function (x) { return T.deg(Math.asin(x)); };
  T.acos = function (x) { return T.deg(Math.acos(x)); };
  T.atan = function (x) { return T.deg(Math.atan(x)); };
  T.el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  T.$ = function (s, r) { return (r || document).querySelector(s); };
  T.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* képletek (MathJax) – sorba állítva, hogy ne ütközzenek */
  var mq = null;
  T.math = function (el) {
    var M = window.MathJax;
    if (!M || !M.startup || !M.startup.promise) return;
    mq = (mq || M.startup.promise).then(function () { return M.typesetPromise([el || document.body]); }).then(function () { T.fit(el || document.body); }).catch(function (e) { if (window.console) console.error(e); });
    return mq;
  };

  /* a képernyőnél szélesebb képletek arányos kicsinyítése (legfeljebb 68%-ig, azon túl oldalra görgethető) */
  T.fit = function (root) {
    if (!root || !root.querySelectorAll) return;
    var list = Array.prototype.slice.call(root.querySelectorAll('mjx-container > svg'));
    list.forEach(function (s) { if (s.dataset.fit) { s.style.width = ''; s.style.height = ''; delete s.dataset.fit; } });
    var todo = [];
    list.forEach(function (s) {
      var c = s.parentNode, p = c.parentNode;
      while (p && p.nodeType === 1 && getComputedStyle(p).display === 'inline') p = p.parentNode;
      if (!p || p.nodeType !== 1 || !p.clientWidth) return;
      var cs = getComputedStyle(p), av = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), w = s.getBoundingClientRect().width;
      if (av > 40 && w > av + 1) todo.push([s, c, w, av]);
    });
    todo.forEach(function (t) {
      var k = t[3] / t[2];
      t[0].style.width = (t[2] * Math.max(k, 0.68)) + 'px'; t[0].style.height = 'auto'; t[0].dataset.fit = 1;
      if (k < 0.68 && t[1].getAttribute('display') !== 'true') { t[1].style.display = 'inline-block'; t[1].style.overflowX = 'auto'; t[1].style.overflowY = 'hidden'; t[1].style.maxWidth = '100%'; }
    });
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('toggle', function (e) { if (e.target.open) setTimeout(function () { T.fit(e.target); }, 30); }, true);
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.steps, .cards'); if (b) setTimeout(function () { T.fit(b); }, 30); });
    var rt = null, lw = window.innerWidth;
    window.addEventListener('resize', function () { if (window.innerWidth === lw) return; lw = window.innerWidth; clearTimeout(rt); rt = setTimeout(function () { T.fit(document.body); }, 200); });
    if (window.MathJax && window.MathJax.startup && window.MathJax.startup.promise) window.MathJax.startup.promise.then(function () { setTimeout(function () { T.fit(document.body); }, 50); });
    window.addEventListener('load', function () { setTimeout(function () { T.math(document.body); }, 100); });
  }

  /* tört jelölés: [[számláló|nevező]] */
  var FR = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;
  T.frac = function (s) {
    return String(s).replace(FR, '<span class="frac"><span class="n">$1</span><span class="d">$2</span></span>');
  };
  T.fx = function (root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) {
      var p = n.parentNode && n.parentNode.nodeName;
      if (p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA') continue;
      if (n.nodeValue.indexOf('[[') > -1) nodes.push(n);
    }
    nodes = nodes.filter(function (tn) { return tn.nodeValue.indexOf('\\(') < 0 && tn.nodeValue.indexOf('\\[') < 0; });
    nodes.forEach(function (tn) {
      var span = document.createElement('span');
      span.innerHTML = T.frac(tn.nodeValue.replace(/&/g, '&amp;').replace(/</g, '&lt;'));
      tn.parentNode.replaceChild(span, tn);
    });
  };
  T.h = function (s) { return T.frac(s); };

  /* beírt válasz értelmezése: 0,5  1/2  √3/2  2√3  −0,7  √(16+9)  (3/5)/(4/5)  17 cm
     Ha a unit paraméter meg van adva, a beírt mértékegységnek egyeznie kell vele. */
  function normUnit(u) { return String(u || '').toLowerCase().replace(/\s+/g, '').replace(/\^?2$/, '²').replace(/^fok$/, '°'); }
  T.parse = function (str, unit) {
    if (str == null) return NaN;
    var s = String(str).toLowerCase().replace(/\s+/g, '').replace(/,/g, '.').replace(/[−–]/g, '-').replace(/[×·:]/g, '*').replace(/pi/g, 'π');
    var um = /(°|fok|%|(?:mm|cm|km|m)(?:²|\^2|2)?)$/.exec(s);
    if (um) {
      if (unit !== undefined && normUnit(um[1]) !== normUnit(unit)) return NaN;
      s = s.slice(0, um.index);
    }
    if (!s) return NaN;
    var i = 0;
    function number() {
      var m = /^(\d+(\.\d*)?|\.\d+)/.exec(s.slice(i));
      if (!m) throw 0;
      i += m[0].length;
      return parseFloat(m[0]);
    }
    function atom() {
      if (s[i] === '(') { i++; var v = expr(); if (s[i++] !== ')') throw 0; return v; }
      if (s[i] === '√') { i++; return Math.sqrt(atom()); }
      if (s[i] === 'π') { i++; return Math.PI; }
      return number();
    }
    function factor() {
      if (s[i] === '-') { i++; return -factor(); }
      if (s[i] === '+') { i++; return factor(); }
      var v = atom();
      while (s[i] === '√' || s[i] === '(' || s[i] === '²' || s[i] === 'π') v = s[i] === '²' ? (i++, v * v) : v * atom();
      return v;
    }
    function term() {
      var v = factor();
      while (s[i] === '*' || s[i] === '/') { var o = s[i++]; var r = factor(); v = o === '*' ? v * r : v / r; }
      return v;
    }
    function expr() {
      var v = term();
      while (s[i] === '+' || s[i] === '-') { var o = s[i++]; var r = term(); v = o === '+' ? v + r : v - r; }
      return v;
    }
    try {
      var v = expr();
      return i === s.length && isFinite(v) ? v : NaN;
    } catch (e) { return NaN; }
  };
  /* miért nem olvasható be a válasz? */
  T.parseMsg = function (str, unit) {
    if (!isNaN(T.parse(str))) return 'Ellenőrizd a mértékegységet! ' + (unit ? 'Itt „' + unit + '” a várt egység (el is hagyhatod).' : 'Itt nem kell mértékegység.');
    return 'Írj be egy számot (tizedesvessző, tört vagy gyök is jó, pl. 0,5 vagy 1/2 vagy √3/2).';
  };
  /* beviteli mező telefonbarát beállítása + gyökjel gomb */
  T.answerInput = function () {
    var inp = T.el('input'); inp.type = 'text'; inp.autocomplete = 'off';
    inp.setAttribute('inputmode', 'text'); inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocorrect', 'off');
    inp.setAttribute('spellcheck', 'false'); inp.setAttribute('enterkeyhint', 'done'); inp.setAttribute('aria-label', 'válasz');
    var root = T.el('button', 'ghost rootbtn', '√'); root.type = 'button'; root.setAttribute('aria-label', 'gyökjel beszúrása');
    root.addEventListener('mousedown', function (e) { e.preventDefault(); });
    root.onclick = function () {
      if (inp.disabled) return;
      var a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, b = inp.selectionEnd == null ? a : inp.selectionEnd;
      inp.value = inp.value.slice(0, a) + '√' + inp.value.slice(b);
      inp.focus(); try { inp.setSelectionRange(a + 1, a + 1); } catch (e) {}
    };
    var pib = T.el('button', 'ghost rootbtn', 'π'); pib.type = 'button'; pib.setAttribute('aria-label', 'pí beszúrása');
    pib.addEventListener('mousedown', function (e) { e.preventDefault(); });
    pib.onclick = function () {
      if (inp.disabled) return;
      var a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, b = inp.selectionEnd == null ? a : inp.selectionEnd;
      inp.value = inp.value.slice(0, a) + 'π' + inp.value.slice(b);
      inp.focus(); try { inp.setSelectionRange(a + 1, a + 1); } catch (e) {}
    };
    var wrap = T.el('span', 'symb'); wrap.appendChild(root); wrap.appendChild(pib);
    return { input: inp, root: wrap };
  };
  T.tolFor = function (a) { return Math.max(0.02, 0.004 * Math.abs(a)); };

  /* ---------- SVG segédek ---------- */
  T.svg = function (w, h, inner, cls) {
    return '<svg xmlns="' + NS + '" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '"' + (cls ? ' class="' + cls + '"' : '') + ' role="img">' + inner + '</svg>';
  };
  function ff(x) { return Math.round(x * 100) / 100; }

  /* háromszög rajzolása. P={A:[x,y],B:[..],C:[..]} (y felfelé).
     o: w,h, vn:{A:'A',..}, sides:{a:'…',b:'…',c:'…'}, ang:{A:'α',..}, arcs:['A'], right:'C', hl:{a:'hl',b:'hl2'} */
  T.tri = function (P, o) {
    o = o || {};
    var W = o.w || 290, H = o.h || 200, pad = o.pad || 40;
    var names = ['A', 'B', 'C'];
    var xs = names.map(function (k) { return P[k][0]; }), ys = names.map(function (k) { return P[k][1]; });
    var minx = Math.min.apply(null, xs), maxx = Math.max.apply(null, xs), miny = Math.min.apply(null, ys), maxy = Math.max.apply(null, ys);
    var sc = Math.min((W - 2 * pad) / ((maxx - minx) || 1), (H - 2 * pad) / ((maxy - miny) || 1));
    var ox = (W - (maxx - minx) * sc) / 2 - minx * sc, oy = (H + (maxy - miny) * sc) / 2 + miny * sc;
    var Q = {};
    names.forEach(function (k) { Q[k] = [ox + P[k][0] * sc, oy - P[k][1] * sc]; });
    var cx = (Q.A[0] + Q.B[0] + Q.C[0]) / 3, cy = (Q.A[1] + Q.B[1] + Q.C[1]) / 3;
    function unit(dx, dy) { var l = Math.sqrt(dx * dx + dy * dy) || 1; return [dx / l, dy / l]; }
    function len(p, q) { return Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1])); }
    var s = '';
    s += '<polygon class="fill" points="' + names.map(function (k) { return ff(Q[k][0]) + ',' + ff(Q[k][1]); }).join(' ') + '"/>';
    var sideDef = { a: ['B', 'C'], b: ['C', 'A'], c: ['A', 'B'] };
    Object.keys(sideDef).forEach(function (sd) {
      var u = Q[sideDef[sd][0]], v = Q[sideDef[sd][1]];
      var cl = (o.hl && o.hl[sd]) || 'ln';
      s += '<line class="' + cl + '" x1="' + ff(u[0]) + '" y1="' + ff(u[1]) + '" x2="' + ff(v[0]) + '" y2="' + ff(v[1]) + '"/>';
    });
    // derékszög
    if (o.right) {
      var V = Q[o.right], others = names.filter(function (k) { return k !== o.right; });
      var u1 = unit(Q[others[0]][0] - V[0], Q[others[0]][1] - V[1]), u2 = unit(Q[others[1]][0] - V[0], Q[others[1]][1] - V[1]);
      var r = 13;
      s += '<path class="thin" d="M' + ff(V[0] + u1[0] * r) + ',' + ff(V[1] + u1[1] * r) + ' L' + ff(V[0] + (u1[0] + u2[0]) * r) + ',' + ff(V[1] + (u1[1] + u2[1]) * r) + ' L' + ff(V[0] + u2[0] * r) + ',' + ff(V[1] + u2[1] * r) + '"/>';
    }
    // szögívek
    (o.arcs || []).forEach(function (k) {
      var V = Q[k], oth = names.filter(function (z) { return z !== k; });
      var u = unit(Q[oth[0]][0] - V[0], Q[oth[0]][1] - V[1]), w = unit(Q[oth[1]][0] - V[0], Q[oth[1]][1] - V[1]);
      var r = 22, cr = u[0] * w[1] - u[1] * w[0];
      s += '<path class="ang" d="M' + ff(V[0]) + ',' + ff(V[1]) + ' L' + ff(V[0] + u[0] * r) + ',' + ff(V[1] + u[1] * r) + ' A' + r + ',' + r + ' 0 0 ' + (cr > 0 ? 1 : 0) + ' ' + ff(V[0] + w[0] * r) + ',' + ff(V[1] + w[1] * r) + ' Z"/>';
    });
    /* feliratok elhelyezése úgy, hogy ne fedjék egymást és az oldalakat */
    var fs = T.svgFont(), boxes = [], texts = '';
    var segs = [[Q.A, Q.B], [Q.B, Q.C], [Q.C, Q.A]];
    function boxAt(x, y, w) { var h = fs * 1.15; return { x: x - w / 2, y: y - h / 2, w: w, h: h }; }
    function hits(bx) {
      var n = 0;
      boxes.forEach(function (o2) {
        var ix = Math.min(bx.x + bx.w, o2.x + o2.w) - Math.max(bx.x, o2.x) + 3, iy = Math.min(bx.y + bx.h, o2.y + o2.h) - Math.max(bx.y, o2.y) + 1;
        if (ix > 0 && iy > 0) n += 100 + ix * iy;
      });
      segs.forEach(function (g) { if (cuts(g[0], g[1], bx)) n += 80; });
      return n;
    }
    function cuts(p, q, bx) {
      var t0 = 0, t1 = 1, d = [q[0] - p[0], q[1] - p[1]], lo = [bx.x, bx.y + 2], hi = [bx.x + bx.w, bx.y + bx.h - 2];
      for (var k = 0; k < 2; k++) {
        if (Math.abs(d[k]) < 1e-9) { if (p[k] < lo[k] || p[k] > hi[k]) return false; continue; }
        var a = (lo[k] - p[k]) / d[k], b = (hi[k] - p[k]) / d[k];
        t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
        if (t0 > t1) return false;
      }
      return true;
    }
    function inside(x, y) {
      var sg = segs.map(function (g) { return (g[1][0] - g[0][0]) * (y - g[0][1]) - (g[1][1] - g[0][1]) * (x - g[0][0]) > 0; });
      return sg[0] === sg[1] && sg[1] === sg[2];
    }
    function place(label, cands, attrs) {
      var w = T.textWidth(label, fs), best = null;
      for (var i = 0; i < cands.length; i++) {
        var c = cands[i](w), bx = boxAt(c.x, c.y, w), score = hits(bx) + c.cost + (c.inside && !(inside(bx.x, c.y) && inside(bx.x + w, c.y)) ? 500 : 0);
        if (!best || score < best.score) best = { score: score, bx: bx, c: c };
      }
      boxes.push(best.bx);
      texts += '<text x="' + ff(best.c.x) + '" y="' + ff(best.c.y + fs * 0.35) + '" text-anchor="middle" ' + attrs + '>' + label + '</text>';
    }
    function away(P0, dir, dist, cost) {
      return function (w) { var h = fs * 1.15; return { x: P0[0] + dir[0] * (dist + Math.abs(dir[0]) * w / 2), y: P0[1] + dir[1] * (dist + Math.abs(dir[1]) * h / 2), cost: cost }; };
    }
    function turn(u, deg) { var c = Math.cos(deg * Math.PI / 180), s2 = Math.sin(deg * Math.PI / 180); return [u[0] * c - u[1] * s2, u[0] * s2 + u[1] * c]; }
    // csúcsnevek
    var vn = o.vn || { A: 'A', B: 'B', C: 'C' };
    names.forEach(function (k) {
      if (!vn[k]) return;
      var u = unit(Q[k][0] - cx, Q[k][1] - cy), c = [];
      [0, 35, -35, 70, -70, 105, -105].forEach(function (r) { [5, 11].forEach(function (d) { c.push(away(Q[k], turn(u, r), d, Math.abs(r) / 10 + d / 3)); }); });
      place(vn[k], c, 'style="font-weight:800"');
    });
    // szögfeliratok: belül a szögfelezőn, ha nem fér el, akkor a csúcs mellett kívül
    if (o.ang) names.forEach(function (k) {
      if (!o.ang[k]) return;
      var V = Q[k], oth = names.filter(function (z) { return z !== k; });
      var u1 = unit(Q[oth[0]][0] - V[0], Q[oth[0]][1] - V[1]), u2 = unit(Q[oth[1]][0] - V[0], Q[oth[1]][1] - V[1]);
      var bis = unit(u1[0] + u2[0], u1[1] + u2[1]), c = [];
      var reach = 0.6 * Math.min(len(V, Q[oth[0]]), len(V, Q[oth[1]]));
      for (var r = 32; r <= Math.min(92, reach); r += 4) (function (r) { c.push(function () { return { x: V[0] + bis[0] * r, y: V[1] + bis[1] * r, cost: (r - 32) / 4, inside: true }; }); })(r);
      for (var a = 0; a < 360; a += 15) [8, 18, 30].forEach(function (d) { c.push(away(V, turn(bis, a), d + 4, 40 + d + Math.min(a, 360 - a) / 20)); });
      place(o.ang[k], c, 'class="angl" style="fill:#b8500f;font-weight:800"');
    });
    // oldalfeliratok
    if (o.sides) Object.keys(sideDef).forEach(function (sd) {
      if (!o.sides[sd]) return;
      var u = Q[sideDef[sd][0]], v = Q[sideDef[sd][1]];
      var n = unit(v[1] - u[1], u[0] - v[0]);
      if (n[0] * ((u[0] + v[0]) / 2 - cx) + n[1] * ((u[1] + v[1]) / 2 - cy) < 0) n = [-n[0], -n[1]];
      var c = [];
      [0.5, 0.64, 0.36, 0.78, 0.22].forEach(function (t) {
        [6, 14, 24, 36].forEach(function (d) { c.push(away([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t], n, d, Math.abs(t - 0.5) * 30 + d)); });
      });
      place(o.sides[sd], c, 'style="font-weight:700"');
    });
    s += texts;
    if (o.extra) s += o.extra(Q, sc);
    // a nézet bővítése, hogy semmi ne lógjon ki
    var x0 = 0, y0 = 0, x1 = W, y1 = H;
    boxes.forEach(function (bx) { x0 = Math.min(x0, bx.x - 5); y0 = Math.min(y0, bx.y - 5); x1 = Math.max(x1, bx.x + bx.w + 5); y1 = Math.max(y1, bx.y + bx.h + 5); });
    return '<svg xmlns="' + NS + '" viewBox="' + [ff(x0), ff(y0), ff(x1 - x0), ff(y1 - y0)].join(' ') + '" width="' + ff(x1 - x0) + '" role="img">' + s + '</svg>';
  };

  /* a CSS-ben beállított SVG betűméret (telefonon nagyobb) */
  T.svgFont = function () { return window.matchMedia && window.matchMedia('(max-width:560px)').matches ? 16 : 14; };
  var ctx2d = null;
  T.textWidth = function (str, fs) {
    ctx2d = ctx2d || document.createElement('canvas').getContext('2d');
    ctx2d.font = '800 ' + fs + 'px Nunito,"Segoe UI",system-ui,sans-serif';
    return ctx2d.measureText(str).width * 1.04;
  };
  /* kézzel rajzolt ábráknál: ha egy felirat kilógna, a nézet bővül */
  T.fitSvg = function (svg) {
    if (!svg.getClientRects().length) return;
    var vb = svg.viewBox.baseVal, x0 = vb.x, y0 = vb.y, x1 = vb.x + vb.width, y1 = vb.y + vb.height, ch = false;
    T.$$('text', svg).forEach(function (t) {
      var b = t.getBBox();
      if (b.x < x0 + 1) { x0 = b.x - 4; ch = true; }
      if (b.y < y0) { y0 = b.y - 3; ch = true; }
      if (b.x + b.width > x1 - 1) { x1 = b.x + b.width + 4; ch = true; }
      if (b.y + b.height > y1) { y1 = b.y + b.height + 3; ch = true; }
    });
    if (ch) { svg.setAttribute('viewBox', [x0, y0, x1 - x0, y1 - y0].join(' ')); svg.setAttribute('width', x1 - x0); }
  };
  T.watchFigures = function () {
    function fit() { T.$$('.fig svg').forEach(T.fitSvg); }
    if (window.MutationObserver) new MutationObserver(function (list) {
      list.forEach(function (m) { if (m.target.closest && m.target.closest('.fig')) T.$$('svg', m.target).forEach(T.fitSvg); });
    }).observe(document.body, { childList: true, subtree: true });
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  };

  /* ---------- lépésenként felfedő blokkok ---------- */
  T.initSteps = function (root) {
    T.$$('.steps', root).forEach(function (box) {
      if (box.dataset.init) return;
      box.dataset.init = 1;
      var st = T.$$(':scope>.step', box);
      var i = 0;
      var row = T.el('div', 'row');
      var next = T.el('button', null, 'Mutasd az első lépést');
      var all = T.el('button', 'ghost', 'Mind');
      var reset = T.el('button', 'ghost', 'Újra');
      row.appendChild(next); row.appendChild(all); row.appendChild(reset);
      box.appendChild(row);
      function upd() {
        st.forEach(function (s, k) { s.classList.toggle('on', k < i); });
        next.disabled = i >= st.length;
        next.textContent = i === 0 ? 'Mutasd az első lépést' : (i >= st.length ? 'Kész ✓' : 'Következő lépés (' + (i + 1) + '/' + st.length + ')');
      }
      next.onclick = function () { if (i < st.length) i++; upd(); };
      all.onclick = function () { i = st.length; upd(); };
      reset.onclick = function () { i = 0; upd(); };
      upd();
    });
  };

  /* ---------- kvíz ---------- */
  T.quiz = function (el, items, o) {
    o = o || {};
    var test = !!o.test;
    el.classList.add('qz');
    el.innerHTML = '';
    if (o.title) el.appendChild(T.el('div', 'qt', o.title));
    var state = items.map(function () { return { done: false, ok: null, sel: null, val: '', tries: 0 }; });
    var cards = [];
    items.forEach(function (it, idx) {
      var q = T.el('div', 'q');
      q.innerHTML = '<div class="qq"><span class="qn">' + (idx + 1) + '</span>' + T.frac(it.q) + '</div>' + (it.svg ? '<div class="fig">' + it.svg + '</div>' : '');
      var fb = T.el('div', 'fb');
      var body = T.el('div');
      q.appendChild(body); q.appendChild(fb);
      var st = state[idx];
      var type = it.type || 'mc';
      if (type === 'tf') { type = 'mc'; it = Object.assign({}, it, { opts: ['Igaz', 'Hamis'], a: it.a ? 0 : 1, _fixed: true }); }
      if (type === 'mc') {
        var order = it._fixed ? it.opts.map(function (_, k) { return k; }) : T.shuffle(it.opts.map(function (_, k) { return k; }));
        var wrap = T.el('div', 'opts');
        var btns = [];
        order.forEach(function (oi) {
          var b = T.el('button', 'opt', '<span>' + T.frac(it.opts[oi]) + '</span>');
          b.type = 'button';
          b.onclick = function () {
            if (test) {
              if (st.locked) return;
              st.sel = oi;
              btns.forEach(function (x) { x.classList.remove('sel'); });
              b.classList.add('sel');
            } else {
              if (st.done) return;
              st.tries++;
              if (oi === it.a) {
                st.done = true; st.ok = true; b.classList.add('right');
                fb.className = 'fb ok'; fb.innerHTML = '✓ Helyes! ' + (it.why ? T.frac(it.why) : ''); T.math(fb);
              } else {
                b.classList.add('wrong');
                fb.className = 'fb no'; fb.innerHTML = '✗ Ez most nem jó, próbáld újra!' + (st.tries >= 2 && it.why ? '<br><i>Segítség:</i> ' + T.frac(it.why) : ''); T.math(fb);
              }
            }
          };
          btns.push(b); wrap.appendChild(b);
          b._oi = oi;
        });
        body.appendChild(wrap);
        st.reveal = function () {
          st.locked = true;
          btns.forEach(function (b) {
            b.classList.remove('sel');
            if (b._oi === it.a) b.classList.add('right');
            else if (b._oi === st.sel) b.classList.add('wrong');
          });
        };
        st.check = function () { return st.sel === it.a; };
        st.answered = function () { return st.sel != null; };
      } else if (type === 'num') {
        var ai = T.answerInput(), inp = ai.input;
        var row = T.el('div', 'row');
        row.appendChild(inp); row.appendChild(ai.root);
        if (it.unit) row.appendChild(T.el('span', null, it.unit));
        var tol = it.tol != null ? it.tol : T.tolFor(it.a);
        function evalNum() {
          var v = T.parse(inp.value, it.unit || '');
          return !isNaN(v) && Math.abs(v - it.a) <= tol;
        }
        if (!test) {
          var cb = T.el('button', null, 'Ellenőrzés'); cb.type = 'button';
          var sb = T.el('button', 'ghost', 'Megoldás'); sb.type = 'button';
          row.appendChild(cb); row.appendChild(sb);
          function go() {
            if (isNaN(T.parse(inp.value, it.unit || ''))) { fb.className = 'fb info'; fb.innerHTML = T.parseMsg(inp.value, it.unit); return; }
            st.tries++;
            if (evalNum()) { inp.className = 'ok'; fb.className = 'fb ok'; fb.innerHTML = '✓ Helyes! ' + (it.why ? T.frac(it.why) : ''); st.done = true; st.ok = true; T.math(fb); }
            else { inp.className = 'bad'; fb.className = 'fb no'; fb.innerHTML = '✗ Nem egyezik. ' + (it.hint ? '<i>Tipp:</i> ' + T.frac(it.hint) : 'Ellenőrizd a számolást, az előjeleket és a kerekítést!'); T.math(fb); }
          }
          cb.onclick = go;
          inp.onkeydown = function (e) { if (e.key === 'Enter') go(); };
          sb.onclick = function () { fb.className = 'fb info'; fb.innerHTML = '<b>Megoldás:</b> ' + T.frac(it.sol || (T.fmt(it.a, 2) + (it.unit ? ' ' + it.unit : ''))) + (it.why ? '<br>' + T.frac(it.why) : ''); T.math(fb); };
        }
        body.appendChild(row);
        st.reveal = function () { st.locked = true; inp.disabled = true; inp.className = evalNum() ? 'ok' : 'bad'; };
        st.check = evalNum;
        st.answered = function () { return inp.value.trim() !== ''; };
        st.problem = function () { return st.answered() && isNaN(T.parse(inp.value, it.unit || '')) ? T.parseMsg(inp.value, it.unit) : ''; };
      }
      st.item = it;
      st.fb = fb;
      cards.push(q);
      el.appendChild(q);
    });
    if (test) {
      var out = T.el('div');
      var row = T.el('div', 'row');
      var go = T.el('button', null, 'Kiértékelés'); go.type = 'button';
      var again = T.el('button', 'ghost', 'Új próbálkozás'); again.type = 'button'; again.style.display = 'none';
      row.appendChild(go); row.appendChild(again);
      el.appendChild(row); el.appendChild(out);
      go.onclick = function () {
        var bad = false;
        state.forEach(function (s) {
          if (!s.problem) return;
          var msg = s.problem();
          if (msg && msg !== s.warned) { s.warned = msg; bad = true; s.fb.className = 'fb info'; s.fb.innerHTML = msg; }
          else if (!msg) { s.fb.className = 'fb'; s.fb.innerHTML = ''; }
        });
        if (bad) { out.innerHTML = '<div class="fb info" style="display:block">Van olyan válasz, amelyet nem tudok értelmezni (lásd a kérdés alatt). Javítsd, vagy kattints újra a „Kiértékelés” gombra!</div>'; return; }
        var un = state.filter(function (s) { return !s.answered(); }).length;
        if (un && !go._warned) { go._warned = true; out.innerHTML = '<div class="fb info" style="display:block">Még ' + un + ' kérdésre nem válaszoltál. Ha így is kiértékeled, a válasz nélküli kérdések hibásnak számítanak. Kattints újra a „Kiértékelés” gombra!</div>'; return; }
        var score = 0, topics = {};
        state.forEach(function (s, i) {
          var ok = s.answered() && s.check();
          s.ok = ok; if (ok) score++;
          var tp = s.item.topic || 'Vegyes';
          if (!topics[tp]) topics[tp] = [0, 0];
          topics[tp][1]++; if (ok) topics[tp][0]++;
          s.reveal();
          s.fb.className = 'fb ' + (ok ? 'ok' : 'no');
          s.fb.innerHTML = (ok ? '✓ Helyes. ' : '✗ Hibás. A jó válasz: <b>' + (s.item.type === 'num' || s.item.sol ? T.frac(s.item.sol || (T.fmt(s.item.a, 2) + (s.item.unit ? ' ' + s.item.unit : ''))) : T.frac(s.item.opts[s.item.a])) + '</b>. ') + (s.item.why ? T.frac(s.item.why) : '');
        });
        var pct = Math.round(100 * score / items.length);
        var html = '<div class="box ex" style="margin-top:14px"><span class="lbl">Eredmény</span><div class="score">' + score + ' / ' + items.length + ' pont (' + pct + '%)</div>';
        html += '<p>' + (pct >= 85 ? 'Nagyon jó! Ezt a részt érettségi szinten tudod.' : pct >= 60 ? 'Jó alap, de nézd át azokat a témákat, ahol hibáztál.' : 'Érdemes újra átolvasni a tananyagot, és több gyakorlófeladatot megoldani.') + '</p>';
        Object.keys(topics).forEach(function (tp) {
          var a = topics[tp][0], b = topics[tp][1], p = Math.round(100 * a / b);
          html += '<div class="topicrow"><span>' + tp + '</span><div class="bar ' + (p >= 85 ? 'good' : p >= 60 ? 'mid' : 'low') + '"><i style="width:' + p + '%"></i></div><b>' + a + '/' + b + '</b></div>';
        });
        html += '</div>';
        out.innerHTML = html;
        T.math(el);
        if (o.id) T.set('test:' + o.id, { s: score, m: items.length, t: topics, ts: Date.now() });
        go.style.display = 'none'; again.style.display = '';
        out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        if (o.onDone) o.onDone(score, items.length, topics);
      };
      again.onclick = function () { T.quiz(el, items, o); el.scrollIntoView({ behavior: 'smooth' }); };
    }
    T.fx(el); T.math(el);
  };

  /* ---------- paraméteres gyakorló ---------- */
  T.practice = function (el, o) {
    el.classList.add('prac');
    var stats = T.get('pr:' + o.id, { ok: 0, n: 0 });
    var cur, hi = 0, solved = false;
    el.innerHTML = '';
    el.appendChild(T.el('div', 't', '✎ ' + o.title));
    var q = T.el('div', 'pq'), fig = T.el('div', 'fig'), row = T.el('div', 'row'), fb = T.el('div', 'fb'), hints = T.el('div', 'hintbox'), sol = T.el('div', 'solbox'), meta = T.el('div', 'meta');
    var ai = T.answerInput(), inp = ai.input;
    var unit = T.el('span');
    var bCheck = T.el('button', null, 'Ellenőrzés'), bHint = T.el('button', 'ghost', 'Tipp'), bSol = T.el('button', 'ghost', 'Megoldás'), bNew = T.el('button', 'ghost', 'Új feladat ↻');
    [bCheck, bHint, bSol, bNew].forEach(function (b) { b.type = 'button'; });
    row.appendChild(inp); row.appendChild(ai.root); row.appendChild(unit); row.appendChild(bCheck); row.appendChild(bHint); row.appendChild(bSol); row.appendChild(bNew);
    [q, fig, row, fb, hints, sol, meta].forEach(function (x) { el.appendChild(x); });
    sol.style.display = 'none';
    function showMeta() { meta.textContent = 'Eddig megoldott feladatok ebben a gyakorlóban: ' + stats.ok + ' (próbálkozás: ' + stats.n + ')'; }
    function load() {
      cur = o.gen(); hi = 0; solved = false;
      q.innerHTML = T.frac(cur.q);
      fig.innerHTML = cur.svg || ''; fig.style.display = cur.svg ? '' : 'none';
      inp.value = ''; inp.className = ''; inp.disabled = false;
      unit.innerHTML = cur.unit || '';
      fb.className = 'fb'; fb.innerHTML = '';
      hints.innerHTML = ''; sol.style.display = 'none'; sol.innerHTML = '';
      bHint.disabled = !(cur.hints && cur.hints.length);
      showMeta(); T.fx(el); T.math(el);
    }
    function check() {
      var v = T.parse(inp.value, cur.unit || '');
      if (isNaN(v)) { fb.className = 'fb info'; fb.innerHTML = T.parseMsg(inp.value, cur.unit); return; }
      var tol = cur.tol != null ? cur.tol : T.tolFor(cur.a);
      stats.n++;
      if (Math.abs(v - cur.a) <= tol) {
        inp.className = 'ok'; fb.className = 'fb ok';
        fb.innerHTML = '✓ Helyes! A pontos érték: <b>' + T.fmt(cur.a, cur.dec != null ? cur.dec : 2) + (cur.unitText ? ' ' + cur.unitText : '') + '</b>. Kattints az „Új feladat” gombra a folytatáshoz.';
        if (!solved) { stats.ok++; solved = true; }
      } else {
        inp.className = 'bad'; fb.className = 'fb no';
        fb.innerHTML = '✗ Ez nem egyezik. Nézd át a lépéseket, vagy kérj tippet!';
      }
      T.set('pr:' + o.id, stats); showMeta();
      T.fx(fb); T.math(fb);
    }
    bCheck.onclick = check;
    inp.onkeydown = function (e) { if (e.key === 'Enter') check(); };
    bHint.onclick = function () {
      if (cur.hints && hi < cur.hints.length) {
        var d = T.el('div', null, '<b>Tipp ' + (hi + 1) + ':</b> ' + T.frac(cur.hints[hi]));
        hints.appendChild(d); hi++; T.fx(d); T.math(d);
      }
      if (hi >= cur.hints.length) bHint.disabled = true;
    };
    bSol.onclick = function () { sol.style.display = ''; sol.innerHTML = '<b>Megoldás:</b><br>' + T.frac(cur.sol); T.fx(sol); T.math(sol); };
    bNew.onclick = load;
    load();
  };

  /* ---------- végtelen gyakorló teljes, rajzos levezetéssel ----------
     gen() -> {q, opts:[..] + ans  VAGY  fields:[{label, a}], tips:[..], sol:html} */
  T.endless = function (el, o) {
    el.classList.add('prac');
    var stats = T.get('pr:' + o.id, { ok: 0, n: 0 });
    var cur, solved;
    el.innerHTML = '';
    el.appendChild(T.el('div', 't', '✎ ' + o.title));
    if (o.intro) el.appendChild(T.el('p', 'note', o.intro));
    var q = T.el('div', 'pq'), row = T.el('div', 'row'), fb = T.el('div', 'fb'), tip = T.el('details', 'tip'), sol = T.el('div', 'psol'), meta = T.el('div', 'meta');
    var btns = T.el('div', 'row');
    var bCheck = T.el('button', null, 'Ellenőrzés'), bSol = T.el('button', 'ghost', 'Teljes megoldás'), bNew = T.el('button', 'ghost', 'Új feladat ↻');
    [bCheck, bSol, bNew].forEach(function (b) { b.type = 'button'; btns.appendChild(b); });
    [q, row, btns, fb, tip, sol, meta].forEach(function (x) { el.appendChild(x); });
    var controls = [];
    function showMeta() { meta.textContent = 'Eddig helyesen megoldott feladatok ebben a gyakorlóban: ' + stats.ok + ' (próbálkozás: ' + stats.n + ')'; }
    function load() {
      cur = o.gen(); solved = false; controls = [];
      q.innerHTML = cur.q; row.innerHTML = ''; fb.className = 'fb'; fb.innerHTML = '';
      sol.innerHTML = ''; sol.style.display = 'none'; bSol.textContent = 'Teljes megoldás';
      tip.open = false; tip.style.display = cur.tips ? '' : 'none';
      tip.innerHTML = cur.tips ? '<summary>Tipp</summary><div class="dbody"><ol>' + cur.tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol></div>' : '';
      if (cur.opts) {
        var s = T.el('select', 'sel'); s.setAttribute('aria-label', 'Az eredmény');
        s.innerHTML = '<option value="">válassz…</option>' + cur.opts.map(function (v) { return '<option value="' + v + '">' + v + '</option>'; }).join('');
        row.appendChild(s); controls.push(s);
      } else {
        cur.fields.forEach(function (f) {
          var lab = T.el('span', 'fld', '<span>' + f.label + '</span>');
          var ai = T.answerInput(); lab.appendChild(ai.input); lab.appendChild(ai.root); row.appendChild(lab); controls.push(ai.input);
          ai.input.onkeydown = function (e) { if (e.key === 'Enter') check(); };
        });
      }
      showMeta(); T.math(el);
    }
    function check() {
      var ok;
      if (cur.opts) {
        if (!controls[0].value) { fb.className = 'fb info'; fb.textContent = 'Előbb válassz egy eredményt!'; return; }
        ok = controls[0].value === cur.ans;
      } else {
        var vals = controls.map(function (c) { return T.parse(c.value, ''); });
        if (vals.some(isNaN)) { fb.className = 'fb info'; fb.textContent = 'Minden mezőbe írj számot! Használható a π és a √ jel, a tizedesvessző és a tört is (pl. 14/3 vagy 4,6667).'; return; }
        var left = cur.fields.map(function (f) { return f.a; });
        ok = vals.every(function (v, i) {
          var want = cur.anyOrder ? left : [cur.fields[i].a];
          for (var j = 0; j < want.length; j++) if (Math.abs(v - want[j]) <= (cur.tol || 0.002)) { if (cur.anyOrder) left.splice(j, 1); return true; }
          return false;
        });
        controls.forEach(function (c) { c.className = ok ? 'ok' : 'bad'; });
      }
      stats.n++;
      if (ok) { fb.className = 'fb ok'; fb.textContent = '✓ Helyes! Nézd meg a teljes megoldást is, majd kérj új feladatot.'; if (!solved) { stats.ok++; solved = true; } }
      else { fb.className = 'fb no'; fb.textContent = '✗ Ez nem egyezik. Nézd meg a tippet, vagy próbáld újra!'; }
      T.set('pr:' + o.id, stats); showMeta();
    }
    bCheck.onclick = check;
    bSol.onclick = function () {
      if (sol.style.display === 'none') { sol.style.display = ''; if (!sol.innerHTML) { sol.innerHTML = cur.sol; T.math(sol); } bSol.textContent = 'Megoldás elrejtése'; }
      else { sol.style.display = 'none'; bSol.textContent = 'Teljes megoldás'; }
    };
    bNew.onclick = load;
    load();
  };

  /* ---------- feladatkártyák: legördülős válasz, nyitás-zárás ---------- */
  function lazy(d) {
    var l = T.$$('.tex2jax_ignore', d).filter(function (x) { return x.closest('details') === d; });
    if (!l.length || !d.open) return;
    l.forEach(function (x) { x.classList.remove('tex2jax_ignore'); T.math(x); });
  }
  T.initTasks = function () {
    T.$$('details').forEach(function (d) {
      if (d.open) { T.$$(':scope>.tex2jax_ignore', d).forEach(function (x) { x.classList.remove('tex2jax_ignore'); }); }
      d.addEventListener('toggle', function () { lazy(d); });
    });
    var tasks = T.$$('article.task[data-ans]');
    var groups = T.$$('.taskgroup');
    function score(g) {
      var all = T.$$('article.task[data-ans]', g), n = all.filter(function (a) { return a.classList.contains('done'); }).length;
      var s = T.$('.tscore', g); if (s) s.textContent = 'Helyes válaszok: ' + n + ' / ' + all.length;
    }
    tasks.forEach(function (a) {
      var sel = T.$('.sel', a), res = T.$('.res', a); if (!sel) return;
      var key = 'tk:' + (document.body.dataset.mod || '') + ':' + a.id;
      function upd() {
        var v = sel.value, ok = v === a.dataset.ans;
        a.classList.toggle('done', ok);
        if (v) T.set(key + ':ok', ok ? 1 : 0);
        res.textContent = !v ? '' : ok ? 'Helyes.' : 'Nem ez. Nézd meg a tippet, vagy próbáld újra.';
        res.className = 'res' + (!v ? '' : ok ? ' ok' : ' bad');
      }
      sel.value = T.get(key, '');
      sel.onchange = function () { T.set(key, sel.value); upd(); var g = a.closest('.taskgroup'); if (g) score(g); };
      upd();
    });
    groups.forEach(score);
    T.$$('[data-openall]').forEach(function (b) {
      b.onclick = function () {
        var scope = b.closest('.card') || document, open = b.dataset.openall === '1';
        T.$$('details.sol', scope).forEach(function (d) { d.open = open; lazy(d); });
      };
    });
  };

  /* ---------- önértékelés a vázlatpontokhoz ---------- */
  T.selfcheck = function (ul, mod) {
    var items = T.$$(':scope>li', ul);
    var sum = T.el('div', 'note');
    ul.parentNode.insertBefore(sum, ul.nextSibling);
    function upd() {
      var g = 0, y = 0, r = 0;
      items.forEach(function (li) { var v = T.get('sr:' + mod + ':' + li.dataset.id); if (v === 'g') g++; else if (v === 'y') y++; else if (v === 'r') r++; });
      sum.innerHTML = '<div class="bar" style="margin:6px 0"><i style="width:' + Math.round(100 * g / items.length) + '%"></i></div><b>' + g + ' / ' + items.length + '</b> pontot jelöltél „Tudom” állapotúra' + (y + r ? ' · ' + y + ' bizonytalan, ' + r + ' még nem megy.' : '.');
    }
    items.forEach(function (li) {
      var txt = li.innerHTML;
      li.innerHTML = '<span>' + txt + '</span>';
      var rb = T.el('div', 'rb');
      [['g', 'Tudom'], ['y', 'Bizonytalan'], ['r', 'Még nem']].forEach(function (p) {
        var b = T.el('button', null, p[1]); b.type = 'button';
        if (T.get('sr:' + mod + ':' + li.dataset.id) === p[0]) b.classList.add('on', p[0]);
        b.onclick = function () {
          T.set('sr:' + mod + ':' + li.dataset.id, p[0]);
          T.$$('button', rb).forEach(function (x) { x.className = ''; });
          b.classList.add('on', p[0]);
          upd();
        };
        rb.appendChild(b);
      });
      li.appendChild(rb);
    });
    upd(); T.fx(ul);
  };

  /* ---------- kártyák ---------- */
  T.cards = function (el, arr) {
    el.classList.add('cards');
    el.innerHTML = '';
    arr.forEach(function (c) {
      var d = T.el('div', 'fc', '<div><div class="f">' + T.frac(c[0]) + '<small>kattints a megfordításhoz</small></div><div class="b">' + T.frac(c[1]) + '</div></div>');
      d.tabIndex = 0;
      d.onclick = function () { d.classList.toggle('flip'); };
      d.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); d.classList.toggle('flip'); } };
      el.appendChild(d);
    });
    T.fx(el); T.math(el);
  };

  /* ---------- sorba rendezős feladat ---------- */
  T.sorter = function (el, o) {
    el.innerHTML = '';
    var order = T.shuffle(o.steps.map(function (_, i) { return i; }));
    if (order.every(function (v, i) { return v === i; })) order.reverse();
    var ul = T.el('ul', 'srt');
    var fb = T.el('div', 'fb');
    function draw() {
      ul.innerHTML = '';
      order.forEach(function (oi, pos) {
        var li = T.el('li');
        li.innerHTML = '<b>' + (pos + 1) + '.</b><span>' + T.frac(o.steps[oi]) + '</span>';
        var up = T.el('button', null, '↑'), dn = T.el('button', null, '↓');
        up.type = dn.type = 'button';
        up.setAttribute('aria-label', 'feljebb'); dn.setAttribute('aria-label', 'lejjebb');
        up.disabled = pos === 0; dn.disabled = pos === order.length - 1;
        up.onclick = function () { var t = order[pos - 1]; order[pos - 1] = order[pos]; order[pos] = t; fb.className = 'fb'; draw(); };
        dn.onclick = function () { var t = order[pos + 1]; order[pos + 1] = order[pos]; order[pos] = t; fb.className = 'fb'; draw(); };
        li.appendChild(up); li.appendChild(dn);
        ul.appendChild(li);
      });
      T.fx(ul); T.math(ul);
    }
    var row = T.el('div', 'row');
    var chk = T.el('button', null, 'Ellenőrzés'); chk.type = 'button';
    var shuf = T.el('button', 'ghost', 'Összekeverés'); shuf.type = 'button';
    row.appendChild(chk); row.appendChild(shuf);
    chk.onclick = function () {
      var good = 0;
      T.$$('li', ul).forEach(function (li, pos) {
        var ok = order[pos] === pos; if (ok) good++;
        li.className = ok ? 'right' : 'wrong';
      });
      if (good === order.length) { fb.className = 'fb ok'; fb.innerHTML = '✓ Tökéletes sorrend! ' + (o.done || ''); }
      else { fb.className = 'fb no'; fb.innerHTML = good + ' / ' + order.length + ' lépés van a helyén. Mozgasd a hibás (piros) lépéseket!'; }
      T.fx(fb); T.math(fb);
    };
    shuf.onclick = function () { order = T.shuffle(order); fb.className = 'fb'; draw(); };
    el.appendChild(ul); el.appendChild(row); el.appendChild(fb);
    draw();
  };

  /* ---------- csúszkás labor segéd ---------- */
  T.slider = function (label, min, max, step, val, unit, cb) {
    var wrap = T.el('label');
    var span = T.el('span', null, label);
    var r = T.el('input'); r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = val;
    var out = T.el('output');
    function u() { out.textContent = String(r.value).replace('.', ',').replace('-', '−') + (unit || ''); cb(parseFloat(r.value)); }
    r.oninput = u;
    wrap.appendChild(span); wrap.appendChild(r); wrap.appendChild(out);
    wrap.update = u; wrap.input = r;
    return wrap;
  };

  /* ---------- oldalváz: felső sáv, tartalomjegyzék, felfelé gomb ---------- */
  var MODS = [
    ['1', 'modul1.html', 'A területtől a határozott integrálig'],
    ['2', 'modul2.html', 'Integrálfüggvény és primitív függvény'],
    ['3', 'modul3.html', 'Newton–Leibniz-tétel'],
    ['4', 'modul4.html', 'Területszámítás: polinom, szinusz, koszinusz'],
    ['5', 'modul5.html', 'Két görbe közötti terület, érintő, paraméter'],
    ['6', 'modul6.html', 'Integrálási módszerek (kiegészítő)'],
    ['7', 'modul7.html', 'Alkalmazások, érettségi feladatok, szóbeli, záró teszt']
  ];
  T.MODS = MODS;
  T.boot = function (fn) {
    function run() {
      var cur = document.body.dataset.mod || '';
      var bar = T.el('div', 'topbar');
      var nav = '<a href="index.html" class="' + (cur === '0' ? 'cur' : '') + '" title="Kezdőlap">⌂</a>';
      MODS.forEach(function (m) { nav += '<a href="' + m[1] + '" title="' + m[2] + '" class="' + (cur === m[0] ? 'cur' : '') + '">' + m[0] + '</a>'; });
      bar.innerHTML = '<div class="wrap"><a class="brand" href="index.html">Integrálszámítás<span class="lvl"> emelt</span></a><nav aria-label="Modulok">' + nav + '</nav></div>';
      document.body.insertBefore(bar, document.body.firstChild);
      var toc = T.$('#toc');
      if (toc) {
        T.$$('.card[id]').forEach(function (c) {
          var h = T.$('h2', c); if (!h) return;
          var num = T.$('.num', h);
          var a = T.el('a'); a.href = '#' + c.id;
          a.innerHTML = '<b>' + (num ? num.textContent : '•') + '</b><span>' + h.textContent.replace(num ? num.textContent : '', '').trim() + '</span>';
          toc.appendChild(a);
        });
      }
      T.fx(document.body);
      T.initSteps(document);
      T.initTasks();
      var up = T.el('button', 'totop', '↑'); up.type = 'button'; up.setAttribute('aria-label', 'Vissza a tetejére');
      up.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); };
      document.body.appendChild(up);
      var lastY = window.pageYOffset;
      function showUp() {
        // csak visszafelé görgetéskor látszik, hogy ne takarja a beviteli mezőket
        var y = window.pageYOffset;
        if (Math.abs(y - lastY) < 4 && y > 600) return;
        up.classList.toggle('show', y > 600 && y < lastY);
        lastY = y;
      }
      window.addEventListener('scroll', showUp, { passive: true }); showUp();
      fn && fn();
      T.watchFigures();
      T.math(document.body);
      var cl = T.$('.topbar nav a.cur'); if (cl && cl.scrollIntoView && cl.parentNode.scrollWidth > cl.parentNode.clientWidth) cl.parentNode.scrollLeft = cl.offsetLeft - 40;
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  };
})();
