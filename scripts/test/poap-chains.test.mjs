/* One chain's outage never costs the other chain's badges. Almost all POAPs
 * live on Gnosis; when every Ethereum endpoint fails, the Gnosis badges are
 * still saved and the Ethereum failure is reported. Only when both chains
 * fail does the save stop. */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "projects", "poap-saver");
const TPL = readFileSync(join(DIR, "gallery-template.html"), "utf8");
const poapGallery = createRequire(import.meta.url)(join(DIR, "gallery.js"));
const ADDR = "0x0000000000000000000000000000000000000001";

test("a saved archive with a chain missing says so on its page, as text", () => {
    const { html } = poapGallery(TPL, ADDR, [], ["Ethereum lookup failed: <b>rate limit</b>"]);
    assert.match(html, /Ethereum lookup failed: &lt;b&gt;rate limit&lt;\/b&gt;/);
    assert.ok(!html.includes("<b>rate limit"), "the error text reached the page as markup");
    assert.ok(!html.includes("__MISSING__"), "placeholder left in the page");
});

test("a complete archive carries no missing-chain notice", () => {
    const { html } = poapGallery(TPL, ADDR, []);
    assert.ok(!/lookup failed|not included/i.test(html), "notice shown with nothing missing");
    assert.ok(!html.includes("__MISSING__"), "placeholder left in the page");
});

const APP =readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "projects", "poap-saver", "app.js"), "utf8");

function load(enumerate) {
    const m = /function lookupChains\([\s\S]*?\n    \}\n/.exec(APP);
    assert.ok(m, "projects/poap-saver/app.js has no lookupChains()");
    return new Function("enumerate", `${m[0]}; return lookupChains;`)(enumerate);
}

const down = () => Promise.reject(new Error("all RPC endpoints failed for eth"));

test("Ethereum down: Gnosis badges are kept and the Ethereum failure is reported", async () => {
    const lookupChains = load((chain) => chain === "gnosis"
        ? Promise.resolve([{ id: 7, uri: "ipfs://a" }]) : down());
    const got = await lookupChains("0xabc");
    assert.deepEqual(got.toks, [{ id: 7, uri: "ipfs://a", chain: "gnosis" }]);
    assert.equal(got.failed.length, 1);
    assert.equal(got.failed[0].chain, "eth");
    assert.match(got.failed[0].error, /all RPC endpoints failed for eth/);
});

test("Gnosis down: Ethereum badges are kept and the Gnosis failure is reported", async () => {
    const lookupChains = load((chain) => chain === "eth"
        ? Promise.resolve([{ id: 9, uri: "ipfs://b" }]) : Promise.reject(new Error("all RPC endpoints failed for gnosis")));
    const got = await lookupChains("0xabc");
    assert.deepEqual(got.toks, [{ id: 9, uri: "ipfs://b", chain: "eth" }]);
    assert.deepEqual(got.failed.map((f) => f.chain), ["gnosis"]);
});

test("both chains down: the lookup fails instead of reporting no badges", async () => {
    const lookupChains = load((chain) => Promise.reject(new Error("all RPC endpoints failed for " + chain)));
    await assert.rejects(lookupChains("0xabc"), /all RPC endpoints failed/);
});

test("both chains up: badges from both, tagged by chain, tokens without a URI dropped", async () => {
    const lookupChains = load((chain) => Promise.resolve(chain === "gnosis"
        ? [{ id: 1, uri: "ipfs://g" }, { id: 2, uri: null }] : [{ id: 3, uri: "ipfs://e" }]));
    const got = await lookupChains("0xabc");
    assert.deepEqual(got.toks.map((t) => [t.id, t.chain]), [[1, "gnosis"], [3, "eth"]]);
    assert.deepEqual(got.failed, []);
});
