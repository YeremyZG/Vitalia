const CACHE_NAME = 'vitalia-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/css/style.css',
    '/js/app.js',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) {
                    return response;
                }
                return fetch(event.request);
            })
    );
});

self.addEventListener('push', event => {
    const options = {
        body: event.data ? event.data.text() : 'Recordatorio de Vitalia',
        icon: 'assets/icon-192.png',
        badge: 'assets/icon-72.png',
        tag: 'vitalia-reminder',
        requireInteraction: true,
        actions: [
            { action: 'tomar', title: '✅ Tomé el medicamento' },
            { action: 'posponer', title: '⏰ Posponer 10 min' }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('Vitalia - Recordatorio', options)
    );
});

self.addEventListener('notificationclick', event => {
    event.notification.close();
    
    if (event.action === 'tomar') {
        event.waitUntil(
            self.clients.matchAll().then(clients => {
                clients.forEach(client => client.postMessage({ type: 'MEDICINE_TAKEN' }));
                if (clients.length === 0) {
                    self.clients.openWindow('/');
                }
            })
        );
    } else if (event.action === 'posponer') {
        event.waitUntil(
            self.registration.showNotification('Vitalia - Recordatorio', {
                body: 'Recordatorio pospuesto 10 minutos',
                icon: 'assets/icon-192.png',
                badge: 'assets/icon-72.png',
                tag: 'vitalia-pospuesto',
                requireInteraction: true
            })
        );
    } else {
        event.waitUntil(self.clients.openWindow('/'));
    }
});