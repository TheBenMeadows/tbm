/* Timbre. One drawing, six lenses.
   The front is drawn with the same integer arithmetic as the on-chain renderer, so the frame at a given block
   is the contract's image at that block. Between blocks the waves keep moving at the chain's pace. */
(function () {
  'use strict';
  var W = 1620, H = 1080, SP = 18, PERIOD = 1800, INK = '#121212', WHITE = '#ffffff';
  var KDIV = [1000, 1537, 1976, 2362, 2712, 3037, 3342, 3630, 3905, 4169, 4422, 4668, 4905, 5136, 5360, 5579, 5793, 6002, 6206, 6407];
  var KDIV1 = [1000, 1464, 1830, 2144, 2423, 2679, 2916, 3138, 3348, 3548];

  function bytes(hex) { var h = hex.replace(/^0x/, ''), o = [], i; for (i = 0; i < h.length; i += 2) o.push(parseInt(h.substr(i, 2), 16)); return o; }
  // sin of an angle in 1/65536 turns, result in [-32768, 32768]; the contract's own approximation
  function sin16(a) {
    var t = a & 0xffff; if (t > 32767) t -= 65536;
    var y = (t * (32768 - Math.abs(t))) >> 13;
    return y + Math.trunc(225 * (((y * Math.abs(y)) >> 15) - y) / 1000);
  }
  // 20 travelling waves: strength from the wallet, direction and start from the stamp seed, phase from block time
  function waves(seed, addr, bh, tb) {
    var raw = [], sum = 0, t = [], i;
    tb = tb % PERIOD; // whole turns add nothing, and this keeps the products exact
    for (i = 0; i < 20; i++) {
      var wgt = 64 + Math.floor(addr[i] * 191 / 255), lean = 217 + Math.floor(bh[i] * 77 / 255);
      raw[i] = Math.floor(wgt * wgt * lean * 1000 / (256 * KDIV[i])); sum += raw[i] * raw[i];
    }
    var norm = Math.floor(Math.sqrt(sum)) || 1;
    for (i = 0; i < 20; i++) {
      var dir = seed[i] << 8, fm = 500 + 420 * (i + 1);
      t.push([Math.trunc(fm * sin16(dir + 16384) * 512 / 1620000), Math.trunc(fm * sin16(dir) * 512 / 1620000),
        seed[30 - i] * 65536 + Math.floor((i + 1) * tb * 16777216 / PERIOD), Math.floor(raw[i] * 4096 / norm)]);
    }
    return t;
  }
  function field(t, x, y) {
    var f = 0, i, w, a, s;
    for (i = 0; i < 20; i++) {
      w = t[i]; a = Math.floor((w[0] * x + w[1] * y + w[2]) / 256) & 0xffff; if (a > 32767) a -= 65536;
      s = (a * (32768 - Math.abs(a))) >> 13; s += Math.trunc(225 * (((s * Math.abs(s)) >> 15) - s) / 1000);
      f += w[3] * s;
    }
    return Math.floor(f / 32768);
  }
  // even coordinates make every midpoint exact, so the smooth-curve reflections cannot drift
  function even(v) { return v - (v & 1); }
  // a run of points as one smooth curve: the points are controls, the curve passes through their midpoints
  function curve(pts) {
    var d = 'M' + pts[0][0] + ' ' + pts[0][1], i, n = pts.length;
    for (i = 2; i < n; i++) d += (i === 2 ? 'Q' + pts[1][0] + ' ' + pts[1][1] + ' ' : 'T') + (pts[i - 1][0] + pts[i][0]) / 2 + ' ' + (pts[i - 1][1] + pts[i][1]) / 2;
    return d + 'L' + pts[n - 1][0] + ' ' + pts[n - 1][1];
  }
  function flow(t) {
    var d = '', j, i, x, y0, pts;
    for (j = -3; j < 64; j++) {
      y0 = j * SP; pts = [];
      for (i = 0; i < 36; i++) { x = even(Math.floor(1700 * i / 35) - 40); pts.push([x, even(y0 + Math.floor(34 * field(t, x, y0) / 4096))]); }
      d += 'M' + pts[0][0] + ' ' + pts[0][1];
      var mx = 0, my = 0, ax, ay, dy;
      for (i = 2; i < 36; i++) {
        ax = (pts[i - 1][0] + pts[i][0]) / 2; ay = (pts[i - 1][1] + pts[i][1]) / 2;
        if (i === 2) d += 'Q' + pts[1][0] + ' ' + pts[1][1] + ' ' + ax + ' ' + ay;
        else { dy = ay - my; d += 't' + (ax - mx) + (dy < 0 ? '' : ' ') + dy; }
        mx = ax; my = ay;
      }
      d += 'L' + pts[35][0] + ' ' + pts[35][1];
    }
    return d;
  }
  // the wallet as one waveform: ten harmonics, scaled so the tallest peak always fills the same height
  function harmonics(seed, addr, bh, tb) {
    var turn = Math.floor((tb % PERIOD) * 65536 / PERIOD), amp = [], ph = [], k;
    for (k = 0; k < 10; k++) {
      amp[k] = Math.floor((addr[k] * addr[k] + 600) * (217 + Math.floor(bh[k] * 77 / 255)) * 1000 / (256 * KDIV1[k]));
      ph[k] = (seed[k] << 8) + (k + 1) * turn;
    }
    return { amp: amp, ph: ph };
  }
  function trace(seed, addr, bh, tb) {
    var h = harmonics(seed, addr, bh, tb), ys = [], peak = 1, i, k, s;
    for (i = 0; i <= 150; i++) {
      s = 0; for (k = 0; k < 10; k++) s += h.amp[k] * sin16(Math.floor((k + 1) * i * 65536 / 150) + h.ph[k]);
      ys[i] = s; if (Math.abs(s) > peak) peak = Math.abs(s);
    }
    var pts = []; for (i = 0; i <= 150; i++) pts.push([even(Math.floor(W * i / 150)), even(H / 2 + Math.trunc(ys[i] * 356 / peak))]);
    return curve(pts);
  }

  var api = { waves: waves, flow: flow, trace: trace, harmonics: harmonics, sin16: sin16, bytes: bytes };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  // ---- token data: from ABX, or ?dev=<base64 json> on the bench
  var abx = window.abx || {}, td = abx.tokenData || {};
  try { var q = new URLSearchParams(location.search).get('dev'); if (q && !abx.tokenData && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) td = JSON.parse(atob(q)) || {}; } catch (e) {}
  if (!/^0x[0-9a-fA-F]{40}$/.test(td.holder || '')) td.holder = '';
  if (!/^0x[0-9a-fA-F]{64}$/.test(td.stamp_seed || '')) td.stamp_seed = '';
  if (!/^0x[0-9a-fA-F]{64}$/.test(td.block_hash || '')) td.block_hash = '';
  if (!/^\d{1,15}$/.test(String(td.tokenId == null ? '' : td.tokenId))) td.tokenId = 0;
  var id = Number(td.tokenId || 0), seed = bytes(td.stamp_seed || '0x' + Array(65).join('0')), holder = (td.holder || '0x' + Array(41).join('0')).toLowerCase();
  var addr = bytes(holder), bh = bytes(td.block_hash || '0x' + Array(65).join('0')), block0 = Number(td.block || 0), born = performance.now();
  var blocks = (td.layout || '').split(';').filter(Boolean).map(function (b) { var v = b.split(',').map(Number); return { x: v[0], y: v[1], w: v[2], h: v[3], kind: v[4] }; });
  var pal = [], pm = /(#[0-9a-f]{6})([01])/gi, m; while ((m = pm.exec(td.palette || ''))) pal.push({ hue: m[1], ink: m[2] === '1' });
  while (pal.length < 3) pal.push({ hue: '#e2e2e2', ink: true });
  var light = pal.filter(function (p) { return p.ink; }), deep = pal.filter(function (p) { return !p.ink; });
  var light0 = light.length ? light[0].hue : WHITE, lightN = light.length ? light[light.length - 1].hue : WHITE, deep0 = deep.length ? deep[0].hue : pal[0].hue;
  var on = function (i) { return pal[i].ink ? INK : WHITE; };

  var NS = 'http://www.w3.org/2000/svg';
  function use(id2, stroke, width, extra) { return '<use href="#' + id2 + '" stroke="' + stroke + '" stroke-width="' + width + '"' + (extra || '') + '/>'; }
  function lens(b, i, solidNo, aligned) {
    var g, mk, r = 'x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '"';
    if (aligned) { g = pal[0].hue; mk = use('L', on(0), '3.4') + use('T', on(0), '30'); }
    else if (b.kind === 5) { g = INK; mk = use('L', light0, '2.6') + use('T', WHITE, '30'); }
    else if (b.kind === 0) { g = pal[1 + solidNo].hue; mk = use('T', on(1 + solidNo), '30'); }
    else if (b.kind === 1) { g = pal[0].hue; mk = use('L', on(0), '5') + use('L', on(0), '5', ' transform="translate(0 9)"') + use('T', on(0), '30'); }
    else if (b.kind === 2) { g = lightN; mk = use('L', INK, '10', ' stroke-dasharray="0 19"') + use('T', INK, '30'); }
    else if (b.kind === 3) { g = WHITE; mk = use('L', deep0, '6') + use('T', INK, '30'); }
    else { g = WHITE; mk = use('L', INK, '2') + use('L', deep0, '2', ' transform="rotate(64 ' + Math.floor(b.x + b.w / 2) + ' ' + Math.floor(b.y + b.h / 2) + ')"') + use('T', INK, '30'); }
    return '<g clip-path="url(#c' + i + ')"><rect ' + r + ' fill="' + g + '" stroke="none"/>' + mk + '</g>';
  }
  function lenses(aligned) { var s = '', n = 0, i; for (i = 0; i < blocks.length; i++) { s += lens(blocks[i], i, n, aligned); if (blocks[i].kind === 0) n++; } return s; }
  var mono = ' font-family="ui-monospace,Menlo,Consolas,monospace" fill="' + INK + '"', pad = ('0000' + id).slice(-4), clips = '', frames = '', i;
  for (i = 0; i < blocks.length; i++) {
    var b = blocks[i], r = 'x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '"';
    clips += '<clipPath id="c' + i + '"><rect ' + r + '/></clipPath>'; frames += '<rect ' + r + ' stroke="' + INK + '" stroke-width="5"/>';
  }
  // the paper: a perforated edge on a black card when the holder also holds the stamp this piece came from
  var page = '<rect width="2000" height="2000" fill="#fff"/><rect x="78" y="78" width="1844" height="1844" fill="none" stroke="' + INK + '" stroke-width="9"/>';
  if (td.home === '1') {
    page = '<rect width="2000" height="2000" fill="' + INK + '"/><rect x="70" y="70" width="1860" height="1860" fill="#fff"/><g fill="' + INK + '">';
    for (i = 0; i < 19; i++) { var pc = Math.floor((70 * 19 + 1860 * i + 930) / 19); page += '<circle cx="' + pc + '" cy="70" r="32"/><circle cx="' + pc + '" cy="1930" r="32"/><circle cx="70" cy="' + pc + '" r="32"/><circle cx="1930" cy="' + pc + '" r="32"/>'; }
    page += '</g><rect x="147" y="147" width="1706" height="1706" fill="none" stroke="' + INK + '" stroke-width="9"/>';
  }
  var front = '<svg xmlns="' + NS + '" viewBox="0 0 2000 2000"><defs><path id="L"/><path id="T"/><clipPath id="f"><rect width="1620" height="1080"/></clipPath>' + clips + '</defs>' + page +
    '<g transform="translate(190 400)" fill="none" stroke-linejoin="round" stroke-linecap="round"><g clip-path="url(#f)">' + use('L', INK, '1.6') + use('T', INK, '30') + '</g>' +
    '<g id="n">' + lenses(false) + '</g><g id="a" opacity="0" style="transition:opacity 2.4s ease">' + lenses(true) + '</g>' + frames + '</g>' +
    '<text x="190" y="300" font-size="50" textLength="1620" lengthAdjust="spacing"' + mono + '>' + holder + '</text>' +
    '<line x1="190" y1="1570" x2="1810" y2="1570" stroke="' + INK + '" stroke-width="5"/><text x="190" y="1770" font-weight="700" font-size="150"' + mono + '>VI</text>' +
    '<text x="1810" y="1700" font-size="50" text-anchor="end"' + mono + '>No. ' + pad + '</text><text id="bk" x="1810" y="1770" font-size="50" text-anchor="end"' + mono + '></text></svg>';

  // the back: how to read the front, and the wallet's twenty numbers as the bars they are
  var bars = '', bw = 1620 / 20;
  for (i = 0; i < 20; i++) {
    var bhgt = 20 + 240 * addr[i] / 255;
    bars += '<rect x="' + (190 + i * bw + 12) + '" y="' + (1450 - bhgt).toFixed(0) + '" width="' + (bw - 24) + '" height="' + bhgt.toFixed(0) + '" fill="' + (i < 10 ? INK : '#9a9a9a') + '"/>' +
      '<text x="' + (190 + i * bw + bw / 2) + '" y="1500" font-size="30" text-anchor="middle"' + mono + '>' + ('0' + addr[i].toString(16)).slice(-2) + '</text>';
  }
  var lines = [
    'The long code on the front, starting 0x, is the owner\'s',
    'wallet address. It is made of 20 numbers: the bars below.',
    'Each number sets the strength of one harmonic, one layer of',
    'a wave. Mixed together they draw the thick line, the way',
    'overtones give an instrument its tone: its timbre.',
    '',
    'The six colored panels repeat the layout of ABX Stamp',
    'No. ' + id + ', which Art Blocks gave out for its sixth birthday.',
    '',
    'The picture keeps moving. The blockchain adds a new block',
    '(one page of its public record) several times a second,',
    'and the waves drift with it. Very rarely, all six panels',
    'turn the same color. Send the piece to someone else and',
    'it redraws from their address.'];
  var txt = '<text x="190" y="236" font-size="54" font-weight="700"' + mono + '>TIMBRE No. ' + pad + '</text>';
  for (i = 0; i < lines.length; i++) if (lines[i]) txt += '<text x="190" y="' + (330 + i * 52) + '" font-size="38"' + mono + '>' + lines[i] + '</text>';
  var key = '<text x="190" y="1090" font-size="30"' + mono + '>The 20 numbers, in order, each pair of characters from the address.</text>' +
    '<text x="190" y="1130" font-size="30"' + mono + '>Taller is stronger. Black: these shape the thick line. Grey: fine lines only.</text>';
  var back = '<svg xmlns="' + NS + '" viewBox="0 0 2000 2000">' + page + txt + key + bars +
    '<line x1="190" y1="1570" x2="1810" y2="1570" stroke="' + INK + '" stroke-width="5"/>' +
    '<text x="190" y="1700" font-size="34"' + mono + '>Click or S: sound.   Double click, F or ?: turn over.</text><text x="190" y="1770" font-size="34"' + mono + '>V: save SVG.   P: save PNG.</text></svg>';

  function boot() {
    var doc = document, body = doc.body; body.style.cssText = 'margin:0;height:100vh;overflow:hidden;background:#fff';
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var stage = doc.createElement('div'); stage.style.cssText = 'position:absolute;top:0;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;perspective:2600px';
    var card = doc.createElement('div'); card.style.cssText = 'position:relative;width:100vmin;height:100vmin;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;transition:transform ' + (calm ? '0s' : '1.6s') + ' cubic-bezier(.45,0,.55,1)';
    var f = doc.createElement('div'), k = doc.createElement('div'), face = 'position:absolute;top:0;left:0;right:0;bottom:0;backface-visibility:hidden;-webkit-backface-visibility:hidden';
    f.style.cssText = face; k.style.cssText = face + ';transform:rotateY(180deg)'; f.innerHTML = front; k.innerHTML = back; card.appendChild(f); card.appendChild(k); stage.appendChild(card); body.appendChild(stage);
    var turned = false, flip = function () { turned = !turned; card.style.transform = turned ? 'rotateY(180deg)' : 'none'; };
    // V saves the front as an SVG, P as a 4096 px PNG, both at the block on screen
    function save(png) {
      draw(now()); var svg = f.querySelector('svg'), name = 'timbre-' + pad + '-block-' + head;
      var url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
      function put(href, ext) { var a = doc.createElement('a'); a.href = href; a.download = name + ext; body.appendChild(a); a.click(); a.remove(); }
      if (!png) { put(url, '.svg'); return; }
      var im = new Image(); im.onload = function () {
        var c = doc.createElement('canvas'); c.width = c.height = 4096; c.getContext('2d').drawImage(im, 0, 0, 4096, 4096);
        try { put(c.toDataURL('image/png'), '.png'); } catch (e) {}
      }; im.src = url;
    }
    var L = f.querySelector('#L'), T = f.querySelector('#T'), bk = f.querySelector('#bk'), al = f.querySelector('#a'), last = -1;
    // the waves drift at one block every two seconds whatever pace the chain keeps, so they never jump;
    // a new block hash is eased in over three seconds, and the label shows the latest block the chain reported
    var start = performance.now(), phase0 = block0, head = block0, bhFrom = bh, bhTo = bh, bhAt = 0;
    function now() { return phase0 + (performance.now() - start) / 2000; }
    function hashNow() {
      var k = Math.min(1, (performance.now() - bhAt) / 3000); if (k >= 1) return bhTo;
      k = k * k * (3 - 2 * k); var m = []; for (var z = 0; z < 32; z++) m[z] = bhFrom[z] + (bhTo[z] - bhFrom[z]) * k; return m;
    }
    function draw(tb) {
      var h = hashNow(); L.setAttribute('d', flow(waves(seed, addr, h, tb))); T.setAttribute('d', trace(seed, addr, h, tb));
      if (head !== last) { last = head; bk.textContent = 'block ' + head; al.setAttribute('opacity', bhTo[31] === 0 ? '1' : '0'); }
    }
    draw(block0);
    var done = false, ready = function () { if (done) return; done = true; if (abx.traits) abx.traits({ Stamp: id, Ink: td.gray === '1' ? 'Tone' : 'Color', Reunited: td.home === '1' ? 'Yes' : 'No' }); if (abx.done) abx.done(); };
    ready();
    if (!calm) { var prev = 0; (function tick(ts) { if (ts - prev > 40 && !turned) { prev = ts; draw(now()); } requestAnimationFrame(tick); })(0); }
    // follow the chain when a public endpoint answers; keep the local clock when it does not
    var rpc = td.chainId == 84532 ? 'https://sepolia.base.org' : 'https://mainnet.base.org';
    function sync() {
      fetch(rpc, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"jsonrpc":"2.0","id":1,"method":"eth_getBlockByNumber","params":["latest",false]}' })
        .then(function (r2) { return r2.json(); }).then(function (j) { var n = parseInt(j.result.number, 16); if (n > head) { head = n; bhFrom = hashNow(); bhTo = bytes(j.result.parentHash); bhAt = performance.now(); if (calm) draw(now()); } })
        .catch(function () {});
    }
    if (block0) setInterval(sync, 8000);
    // sound: the same ten harmonics, quietly
    var ac = null, gains = [];
    // sound starts silent inside the click or key press that asks for it (browsers allow audio only then) and fades in
    var master, loud = false;
    function unlock() {
      if (ac) { if (ac.state !== 'running' && ac.resume) { var r = ac.resume(); if (r && r.catch) r.catch(function () {}); } return; }
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { ac = new AC(); } catch (e) { ac = null; return; }
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      var base = 55 * Math.pow(2, seed[31] / 256), h = harmonics(seed, addr, bh, block0), top = Math.max.apply(null, h.amp) || 1, n;
      for (n = 0; n < 10; n++) { var o = ac.createOscillator(), g2 = ac.createGain(); o.frequency.value = base * (n + 1); g2.gain.value = h.amp[n] / top / (n + 1); o.connect(g2); g2.connect(master); o.start(); gains.push(g2); }
      setInterval(function () { var hh = harmonics(seed, addr, hashNow(), now()), tp = Math.max.apply(null, hh.amp) || 1; for (var z = 0; z < 10; z++) gains[z].gain.setTargetAtTime(hh.amp[z] / tp / (z + 1) * (0.65 + 0.35 * sin16(hh.ph[z]) / 32768), ac.currentTime, 0.8); }, 500);
    }
    function sound() { unlock(); if (!ac) return; loud = !loud; master.gain.setTargetAtTime(loud ? 0.05 : 0, ac.currentTime, 0.08); }
    // one click or tap: sound on or off. Two: turn the stamp over (the single click waits a moment to see which it is)
    var clickTimer = 0;
    stage.addEventListener('click', function () { unlock(); clearTimeout(clickTimer); clickTimer = setTimeout(sound, 300); });
    stage.addEventListener('dblclick', function () { clearTimeout(clickTimer); flip(); });
    doc.addEventListener('keydown', function (ev) { if (ev.key === '?' || ev.key === '/' || ev.key === 'f' || ev.key === 'F' || ev.key === 'Escape') flip(); if (ev.key === 's' || ev.key === 'S') sound(); if (ev.key === 'v' || ev.key === 'V') save(false); if (ev.key === 'p' || ev.key === 'P') save(true); });
  }
  if (document.body) boot(); else window.addEventListener('DOMContentLoaded', boot);
})();
