/* Hands the piece's program its token data, the way ABX does on chain. The page puts the data in this
   frame's address after the #, as base64 JSON. */
(function () {
    var td = {};
    try { td = JSON.parse(atob(location.hash.slice(1))) || {}; } catch (e) { td = {}; }
    window.abx = { tokenData: td };
})();
