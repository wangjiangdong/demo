/* 桃桃情话站 Service Worker：预缓存站点外壳，离线也能打开页面；接口请求不经过缓存 */
var CACHE_NAME = "taotao-shell-v1";
var ASSETS = [
  "./",
  "./index.html",
  "./tools.html",
  "./tarot.html",
  "./manifest.json",
  "./favicon.ico",
  "./css/style.css",
  "./css/tools.css",
  "./css/tarot.css",
  "./js/config.js",
  "./js/character.js",
  "./js/app.js",
  "./js/pwa.js",
  "./js/tools.js",
  "./js/tarot-data.js",
  "./js/tarot.js",
  "./vendor/three.min.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/shortcut-96.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return Promise.all(ASSETS.map(function (url) {
          return fetch(new Request(url, { cache: "reload" }))
            .then(function (res) {
              if (res && res.ok) return cache.put(url, res);
            })
            .catch(function () {});
        }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key !== CACHE_NAME) return caches.delete(key);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  // 跨域请求（例如情话、塔罗、翻译等接口）不拦截、不缓存
  if (url.origin !== self.location.origin) return;

  // 页面导航：网络优先，离线回退缓存
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); }).catch(function () {});
          }
          return res;
        })
        .catch(function () {
          return caches.match(req, { ignoreSearch: true }).then(function (hit) {
            return hit || caches.match("./index.html");
          });
        })
    );
    return;
  }

  // 静态资源：缓存优先，同时后台更新
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
