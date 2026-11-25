// Checks every number the "Nine points in a cube" post states against a computation.
// The search is not re-implemented here: blog/media/nine-points-in-a-cube/figure.js is
// loaded with a stub document and its own search functions are run. Exits 1 on a mismatch.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const FIG = "blog/media/nine-points-in-a-cube/figure.js";
const POST = "blog/posts/nine-points-in-a-cube.md";
const fails = [];
const expect = (ok, what) => { if (!ok) fails.push(what); };

const sandbox = { window: {}, document: { querySelectorAll: () => [] }, matchMedia: () => ({ matches: false }), Math };
vm.runInNewContext(readFileSync(FIG, "utf8"), sandbox);
const { finish, closest, FIRST_SEED } = sandbox.window.cube9Search;

// Exact geometry, in squared distances (rationals, so no rounding).
const sq = (p, q) => p.reduce((s, v, k) => s + (v - q[k]) ** 2, 0);
expect(sq([0, 0, 0], [0.5, 0.5, 0.5]) === 0.75, "corner to centre squared is 3/4");
expect(sq([0, 0.5, 0.5], [0.5, 0, 0.5]) === 0.5, "neighbouring face centres squared is 1/2");
expect(sq([0.5, 0, 0], [0, 0.5, 0.5]) === 0.75, "edge midpoint to opposite face centre (half-cube diagonal) squared is 3/4");
expect((Math.sqrt(3) / 2).toFixed(3) === "0.866", "sqrt(3)/2 rounds to 0.866");
expect(Math.SQRT1_2.toFixed(3) === "0.707", "sqrt(2)/2 rounds to 0.707");

// The search statistics.
const isOptimal = (P) => {
  const centres = P.filter((p) => p.every((v) => Math.abs(v - 0.5) < 0.01)).length;
  const corners = P.filter((p) => p.every((v) => v < 0.01 || v > 0.99)).length;
  return centres === 1 && corners === 8;
};
let reached = 0, optimal = 0;
const mins = [];
for (let s = 1; s <= 300; s++) {
  const P = finish(s);
  const m = closest(P).m;
  mins.push(m);
  if (m > 0.86) { reached += 1; if (isOptimal(P)) optimal += 1; if (m < 0.865 || m > Math.sqrt(3) / 2 + 1e-9) fails.push(`start ${s} reached ${m}, outside 0.865 to sqrt(3)/2`); }
}
mins.sort((a, b) => a - b);
const median = (mins[149] + mins[150]) / 2;
expect(reached === 72, `72 of 300 starts reach 0.866 (got ${reached})`);
expect(optimal === 72, `all 72 end at corners + centre (got ${optimal})`);
expect(Math.abs(median - 0.72) < 0.005, `typical stalled run about 0.72 (median ${median.toFixed(4)})`);
const demo = [0, 1, 2].map((i) => closest(finish(FIRST_SEED + i)).m.toFixed(3));
expect(FIRST_SEED === 12, "figure starts at seed 12");
expect(demo.join() === "0.720,0.707,0.866", `starts 12-14 give 0.720, 0.707, 0.866 (got ${demo})`);

// The post states exactly these figures.
const post = readFileSync(POST, "utf8");
for (const s of ["300 random starts", "In 72 of them", "within 0.01 of the corners and the centre", "between 0.865 and 0.866 apart", "other 228", "0.720, 0.707 and 0.866", "starts 12, 13 and 14", "about 0.866", "about 0.707", "about 0.72 apart", "each of 600 steps", "13th power"]) {
  expect(post.includes(s), `post says "${s}"`);
}
expect(300 - 72 === 228, "228 = 300 - 72");

// Figures about the packing-records repository. They are a snapshot, read from its
// cells.csv and README at commit 46ff715 (2026-11-21, version 1.6); this build cannot
// reach that repository, so it checks the post against the snapshot and the snapshot's
// own arithmetic. Update both together when the post is updated to a later version.
const PR = { files: 7620, tables: 9, accepted: 6377, pending: 457, notListed: 786, certified: 2489, replaced: 1387, current: 1102 };
expect(PR.accepted + PR.pending + PR.notListed === PR.files, "accepted + pending + not listed = files");
expect(PR.certified - PR.replaced === PR.current, "certificates for current files = certified - replaced");
const n = (v) => v.toLocaleString("en-US");
for (const s of [`holds ${n(PR.files)} arrangement files`, "nine public record tables", `${n(PR.accepted)} files are accepted`, `${PR.pending} are pending`, `${PR.notListed} are not listed`,
                 `certificates for ${n(PR.certified)} [[cells`, `${n(PR.current)} of them`, `other ${n(PR.replaced)} files`, "As of version 1.6", "Version 1.6 of",
                 "2, 3, 4, 5, 6, 8, 9 and 10 points", "best distance, 3/4"]) {
  expect(post.includes(s), `post says "${s}"`);
}
expect(/1 \/ Math\.pow\(r, 14\)/.test(readFileSync(FIG, "utf8")), "force is d / r^14, magnitude 1/r^13");
expect(sandbox.window.cube9Search.ITERS === 600, "600 iterations");

if (fails.length) { console.error("check-cube9 FAILED:\n - " + fails.join("\n - ")); process.exit(1); }
console.log(`check-cube9: ok (72/300 reached, all optimal, median ${median.toFixed(4)}, demo ${demo})`);
