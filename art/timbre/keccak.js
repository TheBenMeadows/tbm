/* Keccak-256 (the original padding, as Ethereum uses), BigInt lanes. Shared with the ENS resolver. */
(function () {
    var RC = [
        '0x0000000000000001', '0x0000000000008082', '0x800000000000808A',
        '0x8000000080008000', '0x000000000000808B', '0x0000000080000001',
        '0x8000000080008081', '0x8000000000008009', '0x000000000000008A',
        '0x0000000000000088', '0x0000000080008009', '0x000000008000000A',
        '0x000000008000808B', '0x800000000000008B', '0x8000000000008089',
        '0x8000000000008003', '0x8000000000008002', '0x8000000000000080',
        '0x000000000000800A', '0x800000008000000A', '0x8000000080008081',
        '0x8000000000008080', '0x0000000080000001', '0x8000000080008008',
    ].map(BigInt);
    var ROT = [
        [0n, 36n, 3n, 41n, 18n], [1n, 44n, 10n, 45n, 2n], [62n, 6n, 43n, 15n, 61n],
        [28n, 55n, 25n, 21n, 56n], [27n, 20n, 39n, 8n, 14n],
    ];
    var M64 = (1n << 64n) - 1n;

    function rotl(x, n) {
        if (n === 0n) return x;
        return ((x << n) | (x >> (64n - n))) & M64;
    }

    function keccak256(bytes) {
        var rate = 136;
        var st = [];
        for (var x = 0; x < 5; x++) { st.push([0n, 0n, 0n, 0n, 0n]); }
        var padLen = rate - (bytes.length % rate);
        var padded = new Uint8Array(bytes.length + padLen);
        padded.set(bytes);
        padded[bytes.length] = 0x01;
        padded[padded.length - 1] |= 0x80;
        for (var off = 0; off < padded.length; off += rate) {
            for (var i = 0; i < rate / 8; i++) {
                var lane = 0n;
                for (var b = 7; b >= 0; b--) {
                    lane = (lane << 8n) | BigInt(padded[off + i * 8 + b]);
                }
                st[i % 5][(i / 5) | 0] ^= lane;
            }
            for (var rnd = 0; rnd < 24; rnd++) {
                var c = [], d = [];
                for (x = 0; x < 5; x++) {
                    c[x] = st[x][0] ^ st[x][1] ^ st[x][2] ^ st[x][3] ^ st[x][4];
                }
                for (x = 0; x < 5; x++) {
                    d[x] = c[(x + 4) % 5] ^ rotl(c[(x + 1) % 5], 1n);
                }
                var bb = [];
                for (x = 0; x < 5; x++) { bb.push([0n, 0n, 0n, 0n, 0n]); }
                for (x = 0; x < 5; x++) {
                    for (var y = 0; y < 5; y++) {
                        var v = st[x][y] ^ d[x];
                        bb[y][(2 * x + 3 * y) % 5] = rotl(v, ROT[x][y]);
                    }
                }
                for (x = 0; x < 5; x++) {
                    for (y = 0; y < 5; y++) {
                        st[x][y] = bb[x][y] ^ ((~bb[(x + 1) % 5][y] & M64) & bb[(x + 2) % 5][y]);
                    }
                }
                st[0][0] ^= RC[rnd];
            }
        }
        var out = new Uint8Array(32);
        for (i = 0; i < 4; i++) {
            var l = st[i % 5][(i / 5) | 0];
            for (b = 0; b < 8; b++) {
                out[i * 8 + b] = Number((l >> BigInt(8 * b)) & 0xffn);
            }
        }
        return out;
    }
    window.keccak256 = keccak256;
})();
