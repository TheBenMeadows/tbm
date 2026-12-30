// Stamp every built page with the commit it was built from.
//
// The point is to make mirror drift visible to a person. Open the same page on
// two surfaces, compare the two stamps, and a stale mirror is obvious without
// hashing anything.
//
// The stamp deliberately uses the COMMIT date and sha, never the build clock.
// Every surface builds at a different moment -- Cloudflare and Netlify on push,
// vps1 on a ten minute timer -- so a build timestamp would make identical
// content look different everywhere and report drift that does not exist.
// Commit metadata is a property of the content, so the same commit produces
// byte identical output on every host, which also keeps the IPFS CID stable.

import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DIST = "dist";
const PAGES = [
    // Generated blog pages come from the list scripts/build-blog.mjs emits, so a
    // new post is stamped without an edit here. Reading it from the source tree
    // rather than dist keeps this the same one list every builder consumes.
    ...JSON.parse(readFileSync(join("blog", "pages.json"), "utf8")).pages.map((p) => p.file),
    ...JSON.parse(readFileSync(join("speaking", "pages.json"), "utf8")).pages.map((p) => p.file),
    "speaking/index.html",
    "marfa/index.html",
    "marfa/available/index.html",
    "index.html",
    "mirrors/index.html",
    "tech/index.html",
    "experiments/index.html",
    "projects/index.html",
    "infra/index.html",
    "ai/index.html",
    "news/index.html",
    "papers/index.html",
    "papers/essentialism/index.html",
    "papers/rrf-score-ceiling/index.html",
    "papers/auditor-calibration/index.html",
    "papers/auditor-calibration/study-plan/index.html",
    "art/index.html",
    "art/essentialism/index.html",
    "search/index.html",
    "profiles/index.html",
    "support/index.html",
    "archive/index.html",
];

function gitOut(args, fallback, extraEnv = {}) {
    try {
        return execSync(`git ${args}`, { stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, ...extraEnv } })
            .toString()
            .trim();
    } catch {
        return fallback;
    }
}

// CI checkouts are often shallow or detached, so prefer the host's own commit
// variable and fall back to git. Cloudflare Pages sets CF_PAGES_COMMIT_SHA and
// Netlify sets COMMIT_REF.
const sha = (
    process.env.CF_PAGES_COMMIT_SHA ||
    process.env.COMMIT_REF ||
    gitOut("rev-parse HEAD", "")
).trim();

const short = sha ? sha.slice(0, 7) : "unknown";

// Committer date, UTC, date only. If git is unavailable and the host supplied
// only a sha, show the sha alone rather than inventing a date.
// TZ=UTC is essential: git's format-local renders in the *builder's* timezone, so a
// machine west of UTC stamps the previous day and the build stops being
// reproducible. Cloudflare and Netlify build in UTC; a laptop in MST does not.
const date = gitOut('log -1 --format=%cd --date=format-local:%Y-%m-%d', "", { TZ: "UTC" });

const label = date ? `${short} &middot; ${date}` : short;
const marker = 'class="mt-3 text-xs text-neutral-600">Build ';
// Status sits between the build stamp and the RSS sign-off: build -> date -> is it up.
const stamp = `            <p ${marker}${label} &middot; <a class="hover:text-neutral-400" href="https://status.thebenmeadows.com/" target="_blank" rel="noopener">Status</a> &middot; <a class="hover:text-neutral-400" href="https://iheartrss.com/" target="_blank" rel="noopener">I &hearts;&#xFE0E; RSS</a></p>\n`;

let stamped = 0;
let alreadyStamped = 0;
for (const page of PAGES) {
    const path = join(DIST, page);
    let html;
    try {
        html = readFileSync(path, "utf8");
    } catch {
        throw new Error(`build-stamp: ${page} is missing from dist/`);
    }

    if (html.includes(marker)) {
        alreadyStamped += 1;
        continue; // already stamped; keep the run idempotent
    }

    const replaced = html.replace(
        /(<\/nav>\s*)(<\/footer>)/,
        (_m, navClose, footerClose) => `${navClose}${stamp}        ${footerClose}`,
    );

    if (replaced === html) {
        throw new Error(`build-stamp: no footer anchor in ${page}`);
    }

    writeFileSync(path, replaced);
    stamped += 1;
}

// The stamp is what lets a human diff two mirrors and see drift at a glance.
// A page that silently loses it loses that, so the count has to close: every
// page is either stamped by this run or was stamped by an earlier one.
if (stamped + alreadyStamped !== PAGES.length) {
    throw new Error(
        `build-stamp: ${stamped + alreadyStamped}/${PAGES.length} pages accounted for`,
    );
}

console.log(
    `build-stamp        ${stamped}/${PAGES.length} pages -> ${short}${date ? ` (${date})` : ""}`,
);
