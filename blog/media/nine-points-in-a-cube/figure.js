// Nine points in a cube: a stepped figure for the blog post of the same name.
// Builds a line drawing of a cube into the post's <figure data-post-figure>, replacing the
// still image the page carries for readers without scripts. No dependencies.
// The search on step 1 is the one the post describes (and check.mjs re-runs):
// Riesz-energy repulsion, exponent 12, 600 iterations, starts seeded 12, 13, 14, ...
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const H = 0.5;
  const R3 = Math.sqrt(3) / 2;

  // ---- the search ---------------------------------------------------------
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clamp = (v) => Math.min(1, Math.max(0, v));
  function start(seed) {
    const r = rng(seed);
    return Array.from({ length: 9 }, () => [r(), r(), r()]);
  }
  function step(P, t) {
    const lr = 0.05 * Math.pow(0.992, t) + 0.0005;
    const F = P.map(() => [0, 0, 0]);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 9; j++) {
        if (i === j) continue;
        const d = [0, 1, 2].map((k) => P[i][k] - P[j][k]);
        const r = Math.hypot(...d) + 1e-9;
        const f = 1 / Math.pow(r, 14);
        for (let k = 0; k < 3; k++) F[i][k] += f * d[k];
      }
    for (let i = 0; i < 9; i++) {
      const n = Math.hypot(...F[i]) + 1e-12;
      for (let k = 0; k < 3; k++) P[i][k] = clamp(P[i][k] + (lr * F[i][k]) / n);
    }
  }
  function closest(P) {
    let m = 9, a = 0, b = 1;
    for (let i = 0; i < 9; i++)
      for (let j = i + 1; j < 9; j++) {
        const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]);
        if (d < m) { m = d; a = i; b = j; }
      }
    return { m, a, b };
  }
  const ITERS = 600;
  const FIRST_SEED = 12;
  function finish(seed) {
    const P = start(seed);
    for (let t = 0; t < ITERS; t++) step(P, t);
    return P;
  }

  // ---- geometry -----------------------------------------------------------
  const CORNERS = [];
  for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) CORNERS.push([x, y, z]);
  const EDGES = [];
  CORNERS.forEach((p, i) => CORNERS.forEach((q, j) => {
    if (j > i && p.filter((v, k) => v !== q[k]).length === 1) EDGES.push([p, q]);
  }));
  const CENTRE = [H, H, H];
  const FACE_CENTRES = [];
  for (let k = 0; k < 3; k++) for (const v of [0, 1]) { const p = [H, H, H]; p[k] = v; FACE_CENTRES.push(p); }
  const EDGE_MIDS = EDGES.map(([p, q]) => p.map((v, k) => (v + q[k]) / 2));
  // A stalled search (seed 12, closest pair 0.720), used to show the pigeonhole step.
  const STALLED = finish(FIRST_SEED);

  // Turned 38 degrees and tilted 26, not true isometric: an isometric view looks down the
  // long diagonal, which puts the centre on top of two corners. In this view the corners,
  // centre, face centres and edge midpoints all stay at least 25 units apart on screen.
  const S = 200, OX = 160, OY = 166;
  const TH = (38 * Math.PI) / 180, PH = (26 * Math.PI) / 180;
  function proj([x, y, z]) {
    const a = x - H, b = y - H, c = z - H;
    const sx = a * Math.cos(TH) - b * Math.sin(TH);
    const depth = a * Math.sin(TH) + b * Math.cos(TH);
    return [OX + sx * S, OY - (c * Math.cos(PH) - depth * Math.sin(PH)) * S];
  }

  // ---- drawing --------------------------------------------------------------
  function el(name, attrs, parent) {
    const e = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (parent) parent.appendChild(e);
    return e;
  }
  function line(g, p, q, cls) {
    const [x1, y1] = proj(p), [x2, y2] = proj(q);
    el("line", { x1, y1, x2, y2, class: cls }, g);
  }
  function dot(g, p, cls, r = 4.2) {
    const [cx, cy] = proj(p);
    el("circle", { cx, cy, r, class: cls }, g);
  }
  // The corner farthest from the viewer: its three edges are drawn dashed (hidden), and
  // the corner nearest the viewer is where the half-cube steps are drawn.
  const near = ([x, y, z]) => {
    const depth = (x - H) * Math.sin(TH) + (y - H) * Math.cos(TH);
    return depth * Math.cos(PH) + (z - H) * Math.sin(PH);
  };
  const BACK = CORNERS.reduce((m, c) => (near(c) < near(m) ? c : m));
  const FRONT = CORNERS.reduce((m, c) => (near(c) > near(m) ? c : m));
  const atFront = (p) => p.map((v, k) => (FRONT[k] ? 1 - v : v));
  const same = (p, q) => p.every((v, k) => v === q[k]);
  function cube(g) {
    EDGES.forEach(([p, q]) => line(g, p, q, same(p, BACK) || same(q, BACK) ? "c9-hidden" : "c9-edge"));
  }
  function halfCube(g, o, cls = "c9-box") {
    const s = o.map((v) => (v === 0 ? 1 : -1));
    const map = (c) => c.map((v, k) => o[k] + v * s[k] * H);
    EDGES.forEach(([p, q]) => line(g, map(p), map(q), cls));
  }
  const sameHalf = (p, q) => p.every((v, k) => (v > H) === (q[k] > H));
  function pigeonPair(P) {
    for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) if (sameHalf(P[i], P[j])) return [i, j];
    return null;
  }

  // ---- steps ----------------------------------------------------------------
  const fmt = (v) => v.toFixed(3);
  const STEPS = [
    {
      key: "search",
      text: "Nine points start at random and push each other apart. Run shows a search; the number under the drawing is the distance between the closest two points, in blue.",
      draw(g, ctx) {
        cube(g);
        const P = ctx.points || start(FIRST_SEED);
        const c = closest(P);
        P.forEach((p, i) => { if (i !== c.a && i !== c.b) dot(g, p, "c9-ink", 3.4); });
        line(g, P[c.a], P[c.b], "c9-accent-line");
        dot(g, P[c.a], "c9-accent"); dot(g, P[c.b], "c9-accent");
      },
    },
    {
      key: "halves",
      text: "Cut the cube into eight half-cubes; a point on a cut counts for the low side. With nine points and eight half-cubes, two points share one. Here is where the first search stopped, with that half-cube outlined.",
      draw(g) {
        cube(g);
        const [i, j] = pigeonPair(STALLED);
        halfCube(g, STALLED[i].map((v) => (v > H ? 1 : 0)), "c9-box");
        STALLED.forEach((p, k) => { if (k !== i && k !== j) dot(g, p, "c9-ink", 3.4); });
        dot(g, STALLED[i], "c9-accent"); dot(g, STALLED[j], "c9-accent");
      },
    },
    {
      key: "diagonal",
      text: `Two points in a half-cube are at most its diagonal apart, √3/2 (about ${fmt(R3)}). If every pair is at least √3/2 apart, the two that share one differ by 1/2 in every direction. Only the half-cube at one corner allows that, and they sit on its opposite corners.`,
      draw(g) {
        cube(g);
        halfCube(g, FRONT);
        const p = atFront([H, 0, 0]), q = atFront([0, H, H]);
        line(g, p, q, "c9-accent-line");
        dot(g, p, "c9-accent"); dot(g, q, "c9-accent");
      },
    },
    {
      key: "four",
      text: "A half-cube has four diagonals. One, in blue, runs from the cube's corner to its centre. Each of the other three joins the middle of an edge to the centre of a face.",
      draw(g) {
        cube(g);
        halfCube(g, FRONT);
        [[[H, 0, 0], [0, H, H]], [[0, H, 0], [H, 0, H]], [[0, 0, H], [H, H, 0]]].forEach(([p, q]) => {
          line(g, atFront(p), atFront(q), "c9-thin");
          dot(g, atFront(p), "c9-ink", 3.4); dot(g, atFront(q), "c9-ink", 3.4);
        });
        line(g, FRONT, CENTRE, "c9-accent-line");
        dot(g, FRONT, "c9-accent"); dot(g, CENTRE, "c9-accent");
      },
    },
    {
      key: "faces",
      text: "Mirroring the nine points in one, two or all three middle planes moves any other corner to that one, so the same holds at all eight corners. If the centre is not one of the points, then at each corner one point is the centre of a face through it. One face centre serves four corners, so at least two are points.",
      draw(g) {
        cube(g);
        FACE_CENTRES.forEach((p) => dot(g, p, "c9-ink", 3.6));
      },
    },
    {
      key: "two-faces",
      text: `Two neighbouring face centres are √2/2 apart (about ${fmt(Math.SQRT1_2)}), too close. Two opposite ones, in blue, leave any other point only the middles of the four edges between them: four places for seven points.`,
      draw(g) {
        cube(g);
        const k = 0;
        const f1 = [H, H, H], f2 = [H, H, H];
        f1[k] = 0; f2[k] = 1;
        EDGE_MIDS.filter((m) => m[k] === H).forEach((m) => dot(g, m, "c9-ink", 3.6));
        line(g, f1, f2, "c9-thin");
        dot(g, f1, "c9-accent"); dot(g, f2, "c9-accent");
      },
    },
    {
      key: "centre",
      text: "So the centre is one of the nine. Every point of the cube is at most √3/2 from the centre, and only the corners are exactly that far. The other eight points are the corners.",
      draw(g) {
        cube(g);
        CORNERS.forEach((p) => line(g, CENTRE, p, "c9-thin"));
        CORNERS.forEach((p) => dot(g, p, "c9-ink"));
        dot(g, CENTRE, "c9-accent");
      },
    },
    {
      key: "lean",
      text: "The only nine points all at least √3/2 apart are the centre and the eight corners. Lean checks a proof of that statement; the theorem is isUniqueMaxMinDist_nine.",
      draw(g) {
        cube(g);
        CORNERS.forEach((p) => dot(g, p, "c9-ink"));
        dot(g, CENTRE, "c9-ink");
      },
    },
  ];

  // ---- one figure -------------------------------------------------------------
  function mount(fig) {
    fig.replaceChildren();
    const svg = el("svg", { viewBox: "0 0 320 332", role: "img", class: "c9-svg" });
    fig.appendChild(svg);
    const g = el("g", {}, svg);
    const live = document.createElement("div");
    live.className = "c9-live";
    fig.appendChild(live);
    const mk = (tag, cls, parent, label) => {
      const e = document.createElement(tag);
      e.className = cls; if (label) { e.type = "button"; e.textContent = label; }
      parent.appendChild(e); return e;
    };
    const run = mk("button", "c9-run", live, "Run");
    const read = mk("span", "c9-read", live);
    const text = mk("p", "c9-text", fig);
    text.setAttribute("aria-live", "polite");
    const bar = mk("div", "c9-bar", fig);
    const back = mk("button", "c9-nav", bar, "Back");
    const count = mk("span", "c9-count", bar);
    const next = mk("button", "c9-nav", bar, "Next");

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = { points: null, seed: FIRST_SEED, runs: [], timer: 0 };
    let at = 0;

    function render() {
      while (g.firstChild) g.removeChild(g.firstChild);
      const s = STEPS[at];
      s.draw(g, ctx);
      text.textContent = s.text;
      svg.setAttribute("aria-label", s.text);
      count.textContent = `${at + 1} / ${STEPS.length}`;
      back.style.visibility = at === 0 ? "hidden" : "";
      next.style.visibility = at === STEPS.length - 1 ? "hidden" : "";
      live.style.visibility = s.key === "search" ? "" : "hidden";
      if (s.key === "search") {
        const now = closest(ctx.points || start(FIRST_SEED)).m;
        const done = ctx.runs.map((m, i) => `start ${i + 1}: ${fmt(m)}`);
        if (ctx.timer || !ctx.runs.length) done.push(`${ctx.runs.length ? `start ${ctx.runs.length + 1}` : "closest pair"}: ${fmt(now)}`);
        read.textContent = done.join(" · ");
      }
    }
    function stop() { cancelAnimationFrame(ctx.timer); ctx.timer = 0; }
    function oneStart() {
      const P = start(ctx.seed);
      ctx.points = P;
      if (reduce) {
        for (let t = 0; t < ITERS; t++) step(P, t);
        ctx.runs.push(closest(P).m); ctx.seed += 1; render(); return;
      }
      let t = 0;
      const tick = () => {
        for (let k = 0; k < 6 && t < ITERS; k++, t++) step(P, t);
        render();
        if (t < ITERS) ctx.timer = requestAnimationFrame(tick);
        else { ctx.timer = 0; ctx.runs.push(closest(P).m); ctx.seed += 1; render(); }
      };
      ctx.timer = requestAnimationFrame(tick);
    }
    run.addEventListener("click", () => {
      if (ctx.timer) return;
      if (ctx.runs.length && ctx.runs.at(-1) > 0.866) { ctx.runs = []; ctx.seed = FIRST_SEED; }
      oneStart();
    });
    back.addEventListener("click", () => { stop(); at = Math.max(0, at - 1); render(); });
    next.addEventListener("click", () => { stop(); at = Math.min(STEPS.length - 1, at + 1); render(); });
    render();
  }

  // scripts/check-cube9.mjs loads this file and re-runs the same search through this handle.
  window.cube9Search = { start, step, closest, finish, ITERS, FIRST_SEED };
  document.querySelectorAll("figure[data-post-figure]").forEach(mount);
})();
