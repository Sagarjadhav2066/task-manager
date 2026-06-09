const CACHE_VERSION = 'v5'
const CACHE_NAME = `taskmanager-static-${CACHE_VERSION}`
const DYNAMIC_CACHE = `taskmanager-dynamic-${CACHE_VERSION}`

// Files that MUST be cached for offline to work
const ESSENTIAL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
]

// Install - aggressively cache everything
self.addEventListener('install', (event) => {
  console.log('[SW] Installing version', CACHE_VERSION)
  event.waitUntil(
    // Cache essential files
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Caching essential assets')
      return cache.addAll(ESSENTIAL_ASSETS).catch((err) => {
        console.error('[SW] Failed to cache essentials:', err)
      })
    }).then(() => {
      console.log('[SW] Installation complete')
      self.skipWaiting() // Activate immediately
    })
  )
})

// Activate - claim all clients and clean old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating')
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      console.log('[SW] Found caches:', cacheNames)
      return Promise.all(
        cacheNames.map((name) => {
          if (!name.includes(CACHE_VERSION)) {
            console.log('[SW] Deleting old cache:', name)
            return caches.delete(name)
          }
        })
      )
    }).then(() => {
      self.clients.claim()
      console.log('[SW] Activation complete, claimed all clients')
    })
  )
})

// Fetch - offline-first strategy
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Only handle http/https GET requests
  if (request.method !== 'GET' || !['http:', 'https:'].includes(url.protocol)) {
    return
  }

  // Special handling for navigation (HTML pages)
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(
      // Try network first for documents
      fetch(request)
        .then((response) => {
          // Cache successful responses
          if (response && response.status === 200) {
            const clone = response.clone()
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, clone)
            })
          }
          return response
        })
        .catch(() => {
          // Network failed, try cache
          return caches.match(request).then((cached) => {
            if (cached) {
              console.log('[SW] Serving from cache (offline):', request.url)
              return cached
            }
            // Fallback to home
            return caches.match('/')
          })
        })
    )
    return
  }

  // For all other assets (JS, CSS, images, manifest, etc)
  // Use cache-first strategy
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        console.log('[SW] Serving asset from cache:', request.url)
        return cached
      }

      // Not in cache, fetch from network
      return fetch(request)
        .then((response) => {
          // Cache successful responses
          if (response && response.status === 200) {
            const clone = response.clone()
            caches.open(DYNAMIC_CACHE).then((cache) => {
              console.log('[SW] Caching asset:', request.url)
              cache.put(request, clone)
            })
          }
          return response
        })
        .catch((error) => {
          console.error('[SW] Fetch failed for:', request.url, error)
          // Return offline response
          return new Response(
            JSON.stringify({ error: 'Offline - asset not cached' }),
            { status: 503, statusText: 'Service Unavailable' }
          )
        })
    })
  )
})
