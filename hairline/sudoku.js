/* Drawn on the Hairline kernel (MIT, Lucas Marques, https://github.com/lucasmarkes/hairline). */
/**
 * Sudoku: a nine by nine board lying on the desk as a slab. Its box lines run
 * edge to edge; its cell lines are dim and stop short of them, so the nine
 * boxes read before the cells do. The given digits are small, each drawn
 * on its tile in strokes. They are
 * square tiles standing on their cells. One more tile hangs above an empty
 * cell, dashed lines dropping to an outline of its place: it is the bright mark at
 * rest. Pointing at the board settles that tile into its cell, and the givens
 * that decide it (its row, its column and its box) rise a little, spreading
 * out from the cell on the 700ms curve. Leaving lifts the tile back and lowers
 * them. The read-out names the cell. The slider is the stagger, in ms.
 *
 * The pattern: one choice, then a spread. 700ms tweens, one for the tile and
 * one per given, each given's delay its distance from the cell. The hit test
 * is the board's rest outline, read once.
 */
const {
  Cam, extremes, facing, fit, hull, prism, proj, ringAt, rings, rrect, seg, poly,
  tdone, tset, tval, tween, disposer, mk, pointer, put, register, solid,
} = HL;

const N = 9, CELL = 12, SIDE = N * CELL, SLAB = 8, BR = 5, BB = 1.6; // the board: cells, cell size, side, thickness, corner, crease inset
const GAP = 2, TR = 0.7, TB = 0.45, TH = 3.6; // a tile: inset from its cell, corner, crease inset, height
const HOV = 18, LIFT = 5; // the open tile's height above the board at rest; how far a deciding given rises
const TICK = 2.2; // how far a cell line stops short of the box lines it runs between
const GIVEN = [
  [0, 2], [2, 0], [1, 3], [4, 0], [0, 6], [6, 1], [2, 5], [5, 2], [3, 4], [0, 3], [5, 5],
  [8, 1], [1, 7], [7, 3], [4, 7], [6, 6], [3, 8], [8, 5], [7, 8],
];
const OPEN = [4, 3]; // the empty cell the hint fills, as [x, y]

// Digits as strokes on a grid two wide and two tall (x right, y down), the way a seven-segment display draws them.
const DIGIT = {
  1: [[[1, 0], [1, 2]]],
  2: [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 2], [1, 2]]],
  3: [[[0, 0], [1, 0], [1, 2], [0, 2]], [[0, 1], [1, 1]]],
  4: [[[0, 0], [0, 1], [1, 1]], [[1, 0], [1, 2]]],
  5: [[[1, 0], [0, 0], [0, 1], [1, 1], [1, 2], [0, 2]]],
  6: [[[1, 0], [0, 0], [0, 2], [1, 2], [1, 1], [0, 1]]],
  7: [[[0, 0], [1, 0], [1, 2]]],
  8: [[[0, 0], [1, 0], [1, 2], [0, 2], [0, 0]], [[0, 1], [1, 1]]],
  9: [[[1, 1], [0, 1], [0, 0], [1, 0], [1, 2], [0, 2]]],
};
const DW = 3.4, DH = 3.7; // a digit's width, and the height of each of its two storeys, measured along the tile's diagonals
// The digit a solved board holds at [x, y]: a shifted-rows solution, so no row, column or box repeats one.
const digitAt = ([x, y]) => ((y * 3 + ((y / 3) | 0) + x) % 9) + 1;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let step = value;
  const C = Cam(45, 0.5, 1.86), pts = [];
  for (const x of [0, SIDE]) for (const y of [0, SIDE]) pts.push([x, y, -SLAB], [x, y, 0]);
  const ox = OPEN[0] * CELL, oy = OPEN[1] * CELL;
  pts.push([ox, oy, HOV + TH], [ox + CELL, oy + CELL, HOV + TH]);
  fit(C, pts, 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // The board: a slab, then its grid on the top face. Box lines cross the whole board; cell lines are dim and broken at every box line.
  const [board, crease] = rings(0, 0, SIDE, SIDE, BR, BB);
  put(solid(g), prism(P, front, board, crease, -SLAB, 0));
  let cells = "", boxes = "";
  for (let k = 1; k < N; k++) {
    if (k % 3 === 0) {
      boxes += seg(P(k * CELL, BB, 0), P(k * CELL, SIDE - BB, 0)) + seg(P(BB, k * CELL, 0), P(SIDE - BB, k * CELL, 0));
      continue;
    }
    for (let b = 0; b < 3; b++) {
      const a = b * 3 * CELL + TICK, z = (b + 1) * 3 * CELL - TICK;
      cells += seg(P(k * CELL, a, 0), P(k * CELL, z, 0)) + seg(P(a, k * CELL, 0), P(z, k * CELL, 0));
    }
  }
  mk("path", { d: cells, class: "nf lo" }, g);
  mk("path", { d: boxes, class: "nf sil" }, g);

  // The open cell's place, a dashed guide, before any tile.
  mk("path", { d: poly(ringAt(P, rrect(ox + GAP, oy + GAP, ox + CELL - GAP, oy + CELL - GAP, TR), 0)), class: "nf dash" }, g);

  // The tiles, back to front by x + y: the givens, and the open one after the givens level with it, since it hangs above them.
  const peer = ([x, y]) => x === OPEN[0] || y === OPEN[1] || (((x / 3) | 0) === ((OPEN[0] / 3) | 0) && ((y / 3) | 0) === ((OPEN[1] / 3) | 0));
  const tiles = GIVEN.map((c) => ({ c, open: false, peer: peer(c) })).concat([{ c: OPEN, open: true, peer: false }])
    .sort((a, b) => a.c[0] + a.c[1] + a.open / 2 - (b.c[0] + b.c[1] + b.open / 2) || a.c[0] - b.c[0]);
  for (const t of tiles) {
    const x = t.c[0] * CELL, y = t.c[1] * CELL;
    [t.ring, t.inner] = rings(x + GAP, y + GAP, x + CELL - GAP, y + CELL - GAP, TR, TB);
    if (t.open) t.drop = mk("path", { class: "nf dash" }, g);
    t.el = solid(g);
    t.num = mk("path", { class: t.open ? "nf hi" : "nf sil" }, g);
    t.strokes = DIGIT[digitAt(t.c)];
    t.z = tween(t.open ? HOV : 0);
    t.d = NaN;
    t.far = Math.max(Math.abs(t.c[0] - OPEN[0]), Math.abs(t.c[1] - OPEN[1]));
  }
  // Only the open tile is bright. The givens' outlines drop to the dim weight, so the box lines and the digits carry the board.
  for (const t of tiles) {
    if (t.open) t.el.sil.classList.add("hi");
    else t.el.sil.classList.replace("sil", "lo");
  }

  function draw(now) {
    let moving = false;
    for (const t of tiles) {
      if (!tdone(t.z, now)) moving = true;
      const z = tval(t.z, now);
      if (z === t.d) continue;
      t.d = z;
      put(t.el, prism(P, front, t.ring, t.inner, z, z + TH));
      // The digit lies on the tile's top face along its diagonals, so it stands upright on screen.
      const cx = (t.c[0] + 0.5) * CELL, cy = (t.c[1] + 0.5) * CELL, top = z + TH, r = Math.SQRT1_2;
      const at = ([gx, gy]) => {
        const a = (gx - 0.5) * DW * r, b = (gy - 1) * DH * r;
        return P(cx + a + b, cy - a + b, top);
      };
      let d = "";
      for (const stroke of t.strokes) for (let k = 1; k < stroke.length; k++) d += seg(at(stroke[k - 1]), at(stroke[k]));
      t.num.setAttribute("d", d);
      if (t.drop) t.drop.setAttribute("d", z < 0.05 ? "" : extremes(P, t.ring).slice(0, 2).map((q) => seg(P(q.u, q.v, 0), P(q.u, q.v, z))).join(""));
    }
    return moving;
  }
  const loop = register(stage, (_dt, now) => draw(now));
  bag.add(loop.unregister);

  // Hit area: the board's rest outline, read once.
  const outline = hull([...ringAt(P, board, 0), ...ringAt(P, board, -SLAB)]);
  const inside = ([x, y]) => {
    let ok = false;
    for (let a = 0, b = outline.length - 1; a < outline.length; b = a++) {
      const [xa, ya] = outline[a], [xb, yb] = outline[b];
      if ((ya > y) !== (yb > y) && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) ok = !ok;
    }
    return ok;
  };
  const reach = Math.max(...tiles.filter((t) => t.peer).map((t) => t.far));
  let on = false;
  function aim(pt) {
    const now = pt !== null && inside(pt);
    if (now === on) return;
    on = now;
    const t0 = performance.now();
    for (const t of tiles) {
      if (t.open) tset(t.z, on ? 0 : HOV, t0, 0);
      else if (t.peer) tset(t.z, on ? LIFT : 0, t0, (on ? t.far : reach - t.far) * step);
    }
    read.textContent = on ? `cell ${OPEN[1] + 1}·${OPEN[0] + 1}` : "rest";
    loop.wake();
  }

  read.textContent = "rest";
  draw(performance.now());
  bag.add(pointer(stage, { move: (pt) => aim(pt), leave: () => aim(null) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { step = v; }, destroy: bag.dispose };
}

hairline({
  name: "sudoku",
  means: "A Sudoku board with one tile held over an empty cell: point at it and the tile settles in as its row, column and box rise.",
  rules: [1, 2, 4, 5, 6],
  range: [30, 45, 60],
  mount,
});
