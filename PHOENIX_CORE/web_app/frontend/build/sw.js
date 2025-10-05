const CACHE_NAME = 'family-platform-v1.0.0';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json',
  '/static/media/logo192.png',
  '/static/media/logo512.png',
];

// Cache strategies
const CACHE_STRATEGIES = {
  CACHE_FIRST: 'cache-first',
  NETWORK_FIRST: 'network-first',
  STALE_WHILE_REVALIDATE: 'stale-while-revalidate',
};

// Install event - cache resources
self.addEventListener('install', (event) => {
  console.log('🔧 Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('📦 Service Worker: Caching files...');
        return cache.addAll(urlsToCache);
      })
      .catch((error) => {
        console.error('❌ Service Worker: Cache failed', error);
      })
  );
  
  // Skip waiting to activate immediately
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('✅ Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Service Worker: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  
  // Claim all clients immediately
  self.clients.claim();
});

// Fetch event - serve cached content when offline
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Handle API requests with network-first strategy
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      handleAPIRequest(request)
    );
    return;
  }
  
  // Handle static assets with cache-first strategy
  if (url.pathname.startsWith('/static/')) {
    event.respondWith(
      handleStaticAssets(request)
    );
    return;
  }
  
  // Handle navigation requests with stale-while-revalidate
  if (request.mode === 'navigate') {
    event.respondWith(
      handleNavigation(request)
    );
    return;
  }
  
  // Default: cache-first strategy
  event.respondWith(
    handleDefault(request)
  );
});

// API requests - network first with offline fallback
async function handleAPIRequest(request) {
  try {
    const networkResponse = await fetch(request);
    
    // Cache successful responses
    if (networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('🔴 API request failed, trying cache:', request.url);
    
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline fallback for critical endpoints
    return getOfflineFallback(request);
  }
}

// Static assets - cache first
async function handleStaticAssets(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    const cache = await caches.open(CACHE_NAME);
    cache.put(request, networkResponse.clone());
    return networkResponse;
  } catch (error) {
    console.log('❌ Static asset failed:', request.url);
    throw error;
  }
}

// Navigation requests - stale while revalidate
async function handleNavigation(request) {
  const cachedResponse = await caches.match(request);
  const fetchPromise = fetch(request).then((networkResponse) => {
    if (networkResponse.ok) {
      const cache = caches.open(CACHE_NAME);
      cache.then(c => c.put(request, networkResponse.clone()));
    }
    return networkResponse;
  }).catch(() => cachedResponse);
  
  return cachedResponse || fetchPromise;
}

// Default handler - cache first
async function handleDefault(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  return fetch(request);
}

// Offline fallback responses
function getOfflineFallback(request) {
  const url = new URL(request.url);
  
  // Messages API fallback
  if (url.pathname.includes('/messages')) {
    return new Response(JSON.stringify({
      status: 'offline',
      data: [],
      message: 'You are offline. Messages will sync when connection is restored.'
    }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200
    });
  }
  
  // Emotions API fallback
  if (url.pathname.includes('/emotions')) {
    return new Response(JSON.stringify({
      status: 'offline',
      data: [],
      message: 'You are offline. Emotions will sync when connection is restored.'
    }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200
    });
  }
  
  // Generic offline response
  return new Response(JSON.stringify({
    status: 'offline',
    message: 'You are offline. Please check your connection.'
  }), {
    headers: { 'Content-Type': 'application/json' },
    status: 503
  });
}

// Background sync for when connection is restored
self.addEventListener('sync', (event) => {
  console.log('🔄 Background sync triggered:', event.tag);
  
  if (event.tag === 'family-messages-sync') {
    event.waitUntil(syncFamilyMessages());
  }
  
  if (event.tag === 'emotions-sync') {
    event.waitUntil(syncEmotions());
  }
});

// Sync family messages when online
async function syncFamilyMessages() {
  try {
    // Get pending messages from IndexedDB (would need to implement storage)
    console.log('📤 Syncing family messages...');
    
    // In a real implementation, you'd:
    // 1. Get pending messages from IndexedDB
    // 2. Send them to the API
    // 3. Update local storage with server response
    
    return Promise.resolve();
  } catch (error) {
    console.error('❌ Failed to sync messages:', error);
    throw error;
  }
}

// Sync emotions when online
async function syncEmotions() {
  try {
    console.log('📤 Syncing emotions...');
    
    // Similar to messages sync
    return Promise.resolve();
  } catch (error) {
    console.error('❌ Failed to sync emotions:', error);
    throw error;
  }
}

// Push notifications
self.addEventListener('push', (event) => {
  console.log('📢 Push notification received:', event);
  
  const options = {
    body: 'You have a new family message!',
    icon: '/static/media/logo192.png',
    badge: '/static/media/logo192.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: '1'
    },
    actions: [
      {
        action: 'explore',
        title: 'View Message',
        icon: '/static/media/logo192.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/static/media/logo192.png'
      }
    ]
  };
  
  if (event.data) {
    const data = event.data.json();
    options.body = data.message || options.body;
    options.data = { ...options.data, ...data };
  }
  
  event.waitUntil(
    self.registration.showNotification('Family Platform', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('🔔 Notification clicked:', event);
  
  event.notification.close();
  
  if (event.action === 'explore') {
    // Open the app to the messages page
    event.waitUntil(
      clients.openWindow('/?tab=messages')
    );
  } else if (event.action === 'close') {
    // Just close the notification
    return;
  } else {
    // Default action - open the app
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Handle notification close
self.addEventListener('notificationclose', (event) => {
  console.log('❌ Notification closed:', event);
});

console.log('🚀 Family Platform Service Worker loaded successfully!');