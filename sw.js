const cache='arizin-sky-hop-v4';
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','./index.html','./art.js','./music.js','./game.js','./manifest.webmanifest','./icon.png','./small.png'].map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(self.clients.claim());
self.onfetch=e=>e.respondWith(caches.open(cache).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));
