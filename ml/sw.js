// HW 머니랩 앱 저장본 · 껍데기만 담아 둠(자료는 늘 새로 받음)
var 판 = "ml-v6";
var 껍데기 = ["./", "index.html", "c.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(판).then(function (c) { return c.addAll(껍데기.map(function (u) { return new Request(u, { cache: "reload" }); }));   // 폰에 10분 남는 옛 파일 말고 늘 새것 }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("ml-") === 0 && k !== 판; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); })
    .then(function () { return self.clients.matchAll({ type: "window" }); })
    .then(function (cs) { cs.forEach(function (c) { if (c.navigate) c.navigate(c.url).catch(function () {}); }); }));   // 열려 있던 옛 화면도 새 판으로
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // 자료·신호는 건드리지 않음
  e.respondWith(fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).then(function (r) {
    if (r.ok) { var c = r.clone(); caches.open(판).then(function (x) { x.put(e.request, c); }); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
self.addEventListener("push", function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.제목 || "HW 머니랩", { body: d.글 || "새 보고가 있어요", icon: "icons/icon-192.png", badge: "icons/icon-192.png" }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) if (cs[i].url.indexOf("/ml/") >= 0 && "focus" in cs[i]) { cs[i].postMessage("보고"); return cs[i].focus(); }
    return self.clients.openWindow("./?app=hwml&t=bogo");
  }));
});
