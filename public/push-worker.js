/* global self, clients */
self.addEventListener('push', event => {
  // Každý push zobrazí upozornenie; neobsahuje súkromné študijné záznamy.
  let payload = {};
  try { payload = event.data?.json() || {}; } catch { /* Použi bezpečný predvolený text. */ }
  event.waitUntil(self.registration.showNotification('Forensic Academy', {
    body: payload.test ? 'Upozornenia fungujú. Denná pripomienka je nastavená na 18:00.' : 'Je čas na tvojich 60 minút štúdia. Pokračuj vo Forensic Academy.',
    icon: '/icon-192.png', badge: '/icon-192.png',
    tag: payload.test ? 'study-test' : 'daily-study',
    data: { url: self.location.origin + '/' },
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find(client => new URL(client.url).origin === self.location.origin);
    if (existing) return existing.focus();
    return clients.openWindow(self.location.origin + '/');
  })());
});
