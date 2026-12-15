/* Service worker Jembatan Tim — notifikasi HP seperti WhatsApp.
   - push: notifikasi dari server walau aplikasi tertutup
   - notificationclick: buka/fokuskan aplikasi grup
   - fetch: selalu jaringan (data grup tidak di-cache) */
"use strict";

self.addEventListener("install", function (event) {
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) {
    data = { body: event.data ? event.data.text() : "" };
  }
  var title = data.title || "💬 Jembatan Tim";
  var options = {
    body: data.body || "Ada pesan baru di grup tim.",
    icon: "icon-192.png",
    badge: "icon-192.png",
    tag: data.tag || "jembatan-tim",
    renotify: true,
    vibrate: [120, 60, 120],
    data: { url: data.url || self.registration.scope }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || self.registration.scope;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].url.indexOf(self.registration.scope) === 0 && "focus" in list[i]) {
          return list[i].focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
    })
  );
});

self.addEventListener("fetch", function (event) {
  /* Passthrough: jangan cache API/pesan. */
  event.respondWith(fetch(event.request));
});
