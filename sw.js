/* Makes the site open without internet. The network always comes first, so nobody can get stuck on an old version;
   the saved copies are used only when a download fails. Files from jsDelivr are pinned to a version, so a saved copy is always right.
   To switch this off for everyone: replace this file with one that only calls self.registration.unregister(). */
'use strict';
var CACHE = 'trainer-1', CDN = 'https://cdn.jsdelivr.net/';
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return fetch('./', { cache: 'no-cache' }).then(function (r) {
      return r.text().then(function (html) {
        var files = ['a', 'b', 'c', 'd', 'e'].map(function (x) { return 'openings/' + x + '.tsv'; }).concat('./', 'lib/chess.js');
        html.replace(/<script src="([^"]+)"/g, function (m, src) { files.push(src); });
        return c.addAll(files);
      });
    });
  }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  var root = new URL('./', self.location).pathname;
  if (q.mode === 'navigate' && u.pathname !== root && u.pathname !== root + 'index.html') return; // another file opened in a tab is not the app
  if (q.url.indexOf(CDN) === 0) { // engine, pieces, sign-in code
    e.respondWith(caches.match(q.url).then(function (hit) { return hit || fetch(q.url).then(keep); })); // by address, not by request: only that way can an error page be told from the file
  } else if (u.origin === self.location.origin) {
    e.respondWith(fetch(q).then(keep, function (err) {
      return caches.match(q.mode === 'navigate' ? './' : q).then(function (hit) { if (hit) return hit; throw err; });
    }));
  }
  function keep(r) {
    // a page is saved under one name whatever comes after the ?, which may hold a sign-in code
    if (r.ok) { var copy = r.clone(), key = q.mode === 'navigate' ? './' : q; e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(key, copy).then(function () { return prune(c, q.url); }); }).catch(function () { /* storage full */ })); }
    return r;
  }
  function prune(c, url) { // a new version of a file replaces the old one
    var base = url.split('?')[0];
    if (q.mode === 'navigate' || url.indexOf('?') < 0) return;
    return c.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return k.url !== url && k.url.split('?')[0] === base ? c.delete(k) : null; })); });
  }
});
