/* Runs the piece's own program where there is no page (a worker), so it only hands back its maths, and
   answers with the ten harmonic strengths of a piece at a moment. */
self.module = { exports: {} };
importScripts('timbre.js');
var T = self.module.exports;
self.onmessage = function (ev) {
    var m = ev.data, h = T.harmonics(T.bytes(m.seed), T.bytes(m.holder), T.bytes(m.hash), m.block), top = Math.max.apply(null, h.amp) || 1, g = [];
    for (var z = 0; z < 10; z++) g.push(h.amp[z] / top / (z + 1) * (0.65 + 0.35 * T.sin16(h.ph[z]) / 32768));
    self.postMessage({ set: m.set, key: m.key, gains: g });
};
