// Service worker : permet d'utiliser l'application sans réseau.
// Stratégie : réseau d'abord en ignorant le cache du navigateur (une simple actualisation suffit pour recevoir une mise à jour), cache du service worker en secours hors ligne.
// Augmenter VERSION à chaque modification des fichiers pour renouveler le cache.
const VERSION = 'releve-ed7-v73';
const FICHIERS = [
  './', './index.html', './accueil.html', './manifest.json',
  './compteurs-ed7_v1.json', './releves-ed7_v1.chiffre.json', './modele-export-teepee_v1.json',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png', './icon.svg', './logo-edouard7.png', './logo-vinci-facilities.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(FICHIERS.map(f => c.add(new Request(f, {cache: 'reload'}))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, {cache: 'no-cache'}).then(rep => {
      if (rep.ok){ const copie = rep.clone(); caches.open(VERSION).then(c => c.put(e.request, copie)); }
      return rep;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./index.html')))
  );
});
