/* Timbre project page. Reads everything from Base through public RPC endpoints; no server of its own.
   Each piece shown is the on-chain program (timbre.js, the same bytes the series stores) running in a frame,
   fed the token data the series' own hook returns. */
(function () {
    'use strict';
    var SERIES = '0xcd43e9ef0e138dac3ce786714ee341084a104f5d';
    var HOOK = '0x3710e227fa7552ac1a40dd7c792a1a2958c61c2a'; // the series' token-data hook
    var MULTICALL = '0xca11bde05977b3631167028862be2a173976ca11';
    var BASE = ['https://mainnet.base.org', 'https://base-rpc.publicnode.com', 'https://base.drpc.org'];
    var ETH = ['https://ethereum-rpc.publicnode.com', 'https://eth.drpc.org'];
    var MAX_FRAMES = 8;

    var $ = function (id) { return document.getElementById(id); };
    var pad64 = function (h) { return ('0'.repeat(64) + h).slice(-64); };
    var word = function (hex, at) { return hex.substr(at * 2, 64); };
    var num = function (hex, at) { return parseInt(word(hex, at).slice(-12), 16); };

    function rpc(urls, method, params) {
        function attempt(u) {
            return fetch(urls[u], {
                method: 'POST', headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: method, params: params }),
                signal: AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined,
            }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
                .then(function (j) {
                    if (j.error) {
                        var err = new Error(j.error.message); err.data = j.error.data;
                        err.reverted = typeof j.error.data === 'string' && /^0x[0-9a-fA-F]*$/.test(j.error.data);
                        throw err;
                    }
                    return j.result;
                })
                .catch(function (e) { if (e.reverted || u + 1 >= urls.length) throw e; return attempt(u + 1); });
        }
        return attempt(0);
    }
    var baseCall = function (to, data) { return rpc(BASE, 'eth_call', [{ to: to, data: data }, 'latest']); };
    var ethCall = function (to, data) { return rpc(ETH, 'eth_call', [{ to: to, data: data }, 'latest']); };

    // ---- chain reads
    function supply() { return baseCall(SERIES, '0x75794a3c').then(function (r) { return parseInt(r, 16); }); }

    // augmentTokenParams(series, id) returns (bytes32 key, string value)[]
    function tokenData(id) {
        return baseCall(HOOK, '0x2a612c84' + pad64(SERIES.slice(2)) + pad64(id.toString(16))).then(function (r) {
            var h = r.slice(2), arr = num(h, 0), n = num(h, arr), base = arr + 32, td = {};
            for (var i = 0; i < n; i++) {
                var t = base + num(h, base + i * 32), key = '', kb = word(h, t);
                for (var k = 0; k < 64; k += 2) { var c = parseInt(kb.substr(k, 2), 16); if (c) key += String.fromCharCode(c); }
                var s = t + num(h, t + 32), len = num(h, s), val = '';
                for (var b = 0; b < len; b++) val += String.fromCharCode(parseInt(h.substr((s + 32 + b) * 2, 2), 16));
                td[key] = val;
            }
            td.chainId = 8453; td.contractAddress = SERIES; td.tokenId = String(id);
            return td;
        });
    }

    // who holds every piece: ownerOf for all ids through Multicall3, a few hundred at a time
    var owners = null, ownersAt = 0;
    function allOwners(onProgress) {
        // a piece can change hands while the page is open, so the list is kept for a minute at most
        if (owners && Date.now() - ownersAt < 60000) return Promise.resolve(owners);
        return supply().then(function (n) {
            var out = new Array(n), CH = 600, starts = [];
            for (var s = 0; s < n; s += CH) starts.push(s);
            var done = 0;
            function chunk(s) {
                var m = Math.min(CH, n - s), data = '0x82ad56cb' + pad64('20') + pad64(m.toString(16)), heads = '', tails = '';
                for (var i = 0; i < m; i++) {
                    heads += pad64((m * 32 + i * 192).toString(16));
                    tails += pad64(SERIES.slice(2)) + pad64('1') + pad64('60') + pad64('24') + '6352211e' + pad64((s + i).toString(16)) + '0'.repeat(56);
                }
                return baseCall(MULTICALL, data + heads + tails).then(function (r) {
                    var h = r.slice(2), arr = num(h, 0), base = arr + 32;
                    for (var i = 0; i < m; i++) {
                        var t = base + num(h, base + i * 32), ok = num(h, t) === 1, bo = t + num(h, t + 32);
                        out[s + i] = ok && num(h, bo) >= 32 ? '0x' + word(h, bo + 32).slice(24) : null;
                    }
                    done += m; if (onProgress) onProgress(done, n);
                });
            }
            // three at a time, to stay polite to public endpoints
            var q = starts.slice(), run = function () { var s = q.shift(); return s === undefined ? Promise.resolve() : chunk(s).then(run); };
            return Promise.all([run(), run(), run()]).then(function () { owners = out; ownersAt = Date.now(); return out; });
        });
    }

    // ---- showing a piece
    function frame(td, small) {
        var f = document.createElement('iframe');
        f.setAttribute('title', 'Timbre No. ' + td.tokenId);
        f.className = small ? 'piece small' : 'piece';
        f.src = 'frame.html#' + btoa(JSON.stringify(td));
        return f;
    }
    var short = function (a) { return a.slice(0, 6) + '…' + a.slice(-4); };
    var no = function (id) { return ('0000' + id).slice(-Math.max(4, String(id).length)); };

    var current = null, walletIds = [], walletTd = {}, asked = 0;
    // outline the card in the wallet row that is the piece shown large
    function mark() {
        var figs = $('strip').querySelectorAll('figure'), cur = current ? String(current.tokenId) : '';
        for (var i = 0; i < figs.length; i++) { var on = figs[i].getAttribute('data-id') === cur; figs[i].classList.toggle('on', on); figs[i].querySelector('button').setAttribute('aria-pressed', on ? 'true' : 'false'); }
    }
    // `mine` is the request this call belongs to; if a newer one has started since, its answer is dropped
    function show(id, mine) {
        status('Reading No. ' + no(id) + ' from Base…');
        return tokenData(id).then(function (td) {
            if (mine !== asked) return;
            if (!/^0x[0-9a-fA-F]{40}$/.test(td.holder || '')) throw new Error('the series returned no holder for No. ' + no(id));
            current = td; walletTd[id] = td;
            var mount = $('mount'); mount.textContent = ''; mount.appendChild(frame(td, false));
            mount.classList.toggle('home', td.home === '1');
            $('c-no').textContent = no(id);
            var link = document.createElement('a'); link.href = 'https://basescan.org/address/' + td.holder; link.textContent = short(td.holder);
            $('c-holder').textContent = ''; $('c-holder').appendChild(link);
            $('c-ink').textContent = td.gray === '1' ? 'Tone' : 'Color';
            $('c-reunited').textContent = td.home === '1' ? 'Yes' : 'No';
            $('c-block').textContent = Number(td.block).toLocaleString('en-US');
            $('os').href = 'https://opensea.io/item/base/' + SERIES + '/' + id;
            bars(td.holder); status(''); mark();
            if (voices.length === 1) play([id]);
        });
    }

    // the wallet's 20 bytes as the bars they are
    function bars(holder) {
        var h = holder.slice(2), s = '';
        for (var i = 0; i < 20; i++) {
            var v = parseInt(h.substr(i * 2, 2), 16), ht = 6 + 74 * v / 255;
            s += '<rect x="' + (i * 30 + 3) + '" y="' + (84 - ht).toFixed(1) + '" width="24" height="' + ht.toFixed(1) + '" class="' + (i < 10 ? 'b1' : 'b2') + '"/>' +
                '<text x="' + (i * 30 + 15) + '" y="100" text-anchor="middle">' + h.substr(i * 2, 2) + '</text>';
        }
        $('bars').innerHTML = s;
    }

    function wallet(addr, label, mine) {
        status('Looking through every piece for ' + label + '…');
        return allOwners(function (d, n) { if (mine === asked) status('Looking through every piece for ' + label + '… ' + d.toLocaleString('en-US') + ' of ' + n.toLocaleString('en-US')); }).then(function (o) {
            if (mine !== asked) return;
            var ids = []; for (var i = 0; i < o.length; i++) if (o[i] === addr) ids.push(i);
            walletIds = ids;
            var row = $('row'), strip = $('strip'); strip.textContent = '';
            if (!ids.length) { row.hidden = true; status(label + ' holds no Timbre.'); return; }
            return show(ids[0], mine).then(function () {
                if (mine !== asked) return;
                row.hidden = ids.length < 2;
                $('row-title').textContent = 'In this wallet (' + ids.length + ')';
                $('together').hidden = ids.length < 2;
                var shown = ids.slice(0, MAX_FRAMES);
                return shown.reduce(function (p, id) {
                    return p.then(function () {
                        if (mine !== asked) return;
                        return (walletTd[id] ? Promise.resolve(walletTd[id]) : tokenData(id)).then(function (td) {
                            if (mine !== asked) return;
                            walletTd[id] = td;
                            // the whole card is one button: choosing it puts that piece in the large mount above
                            var fig = document.createElement('figure'), cap = document.createElement('figcaption'), btn = document.createElement('button');
                            fig.setAttribute('data-id', id); cap.textContent = 'No. ' + no(id);
                            btn.type = 'button'; btn.className = 'pick'; btn.setAttribute('aria-label', 'Show No. ' + no(id) + ' large');
                            btn.addEventListener('click', function () { show(id, ++asked).then(function () { $('mount').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' }); }); });
                            fig.appendChild(frame(td, true)); fig.appendChild(cap); fig.appendChild(btn); strip.appendChild(fig); mark();
                        });
                    });
                }, Promise.resolve()).then(function () {
                    if (mine !== asked) return;
                    if (ids.length > MAX_FRAMES) { var more = document.createElement('p'); more.className = 'more'; more.textContent = 'and ' + (ids.length - MAX_FRAMES) + ' more: ' + ids.slice(MAX_FRAMES).map(no).join(', '); strip.appendChild(more); }
                });
            });
        });
    }

    // ---- sound: each piece is ten oscillators at its own pitch; pieces in one wallet share their strengths
    var ac = null, master = null, voices = [], timer = 0, worker = null, set = 0;
    function stop() {
        if (!ac) return; clearInterval(timer);
        var old = voices; voices = [];
        master.gain.setTargetAtTime(0, ac.currentTime, 0.08);
        setTimeout(function () { old.forEach(function (v) { v.osc.forEach(function (o) { try { o.stop(); } catch (e) {} }); }); }, 600);
        $('sound').setAttribute('aria-pressed', 'false'); $('together').setAttribute('aria-pressed', 'false');
    }
    function play(ids) {
        var AC = window.AudioContext || window.webkitAudioContext; if (!AC) { status('This browser has no Web Audio.'); return; }
        if (!ac) { ac = new AC(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination); }
        if (ac.state !== 'running' && ac.resume) { var r = ac.resume(); if (r && r.catch) r.catch(function () {}); }
        stop();
        var list = ids.map(function (id) { return walletTd[id]; }).filter(Boolean), mine = ++set;
        voices = list.map(function (td, k) {
            var out = ac.createGain(); out.gain.value = 1 / Math.sqrt(list.length); out.connect(master);
            var base = 55 * Math.pow(2, parseInt(td.stamp_seed.slice(-2), 16) / 256), osc = [], gains = [];
            for (var n = 0; n < 10; n++) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = base * (n + 1); g.gain.value = 0; o.connect(g); g.connect(out); o.start(); osc.push(o); gains.push(g); }
            return { key: k, td: td, osc: osc, gains: gains };
        });
        // the strengths come from the piece's own program, running in a worker
        if (!worker) {
            worker = new Worker('voice.js');
            worker.onmessage = function (ev) { var v = ev.data.set === set ? voices[ev.data.key] : null; if (!v || !ac) return; for (var z = 0; z < 10; z++) v.gains[z].gain.setTargetAtTime(ev.data.gains[z], ac.currentTime, 0.6); };
        }
        var t0 = performance.now();
        var tune = function () {
            var tb = (performance.now() - t0) / 2000;
            voices.forEach(function (v) { worker.postMessage({ set: mine, key: v.key, seed: v.td.stamp_seed, holder: v.td.holder, hash: v.td.block_hash, block: Number(v.td.block) + tb }); });
        };
        tune(); timer = setInterval(tune, 500);
        master.gain.setTargetAtTime(0.06, ac.currentTime, 0.15);
        (ids.length > 1 ? $('together') : $('sound')).setAttribute('aria-pressed', 'true');
    }

    // ---- lookup: a number, an address, or an ENS name
    function status(t) { $('status').textContent = t; }
    function find(q) {
        q = String(q || '').trim().replace(/^#/, '').replace(/^no\.?\s*(?=\d+$)/i, '');
        if (!q) return Promise.resolve();
        stop();
        var mine = ++asked;
        if (/^\d{1,7}$/.test(q)) {
            return supply().then(function (n) {
                var id = Number(q); if (id >= n) { status('There is no No. ' + no(id) + ' yet. The highest is No. ' + no(n - 1) + '.'); return; }
                if (mine !== asked) return; $('row').hidden = true; walletIds = [id]; return show(id, mine);
            });
        }
        if (/^0x[0-9a-fA-F]{40}$/.test(q)) return wallet(q.toLowerCase(), short(q), mine);
        if (/\./.test(q)) {
            status('Resolving ' + q + '…');
            return window.makeEnsResolver(ethCall, window.keccak256).resolve(q).then(function (a) {
                if (mine !== asked) return;
                if (!a) { status(q + ' has no address set.'); return; }
                return wallet(a.toLowerCase(), q, mine);
            });
        }
        status('Enter a piece number, a wallet address or an ENS name.');
        return Promise.resolve();
    }
    function asTyped() { try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return location.hash.slice(1); } }
    function go() { return find(asTyped()).catch(function (e) { status('Could not read from Base: ' + (e && e.message ? e.message : e)); }); }

    // ---- theme, for the copy of this page that stands alone (it has a #theme control; on thebenmeadows.com
    //      the site's own switch does this and no #theme element exists)
    function theme(t) {
        if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme');
        var dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
        $('theme').textContent = dark ? 'Light' : 'Dark';
    }
    var saved = null; try { saved = localStorage.getItem('timbre-theme'); } catch (e) {}
    if ($('theme')) theme(saved);
    if ($('theme')) $('theme').addEventListener('click', function () {
        var dark = (document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
        var next = dark ? 'light' : 'dark'; theme(next); try { localStorage.setItem('timbre-theme', next); } catch (e) {}
    });

    $('find').addEventListener('submit', function (ev) { ev.preventDefault(); var v = $('q').value.trim(); if (v) { if (asTyped() === v) go(); else location.hash = '#' + v; } });
    $('sound').addEventListener('click', function () { if (this.getAttribute('aria-pressed') === 'true') stop(); else if (current) play([Number(current.tokenId)]); });
    $('together').addEventListener('click', function () { if (this.getAttribute('aria-pressed') === 'true') stop(); else play(walletIds.slice(0, MAX_FRAMES)); });
    window.addEventListener('hashchange', go);

    supply().then(function (n) {
        $('count').textContent = n.toLocaleString('en-US');
        if (location.hash.length > 1) return go();
        return show(Math.floor(Math.random() * n), asked);
    }).catch(function (e) { status('Could not read from Base: ' + (e && e.message ? e.message : e)); });
})();
