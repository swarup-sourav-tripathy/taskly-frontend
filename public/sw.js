// Service Worker Debug Log
console.log("[SW] Service Worker script loaded and executing");

self.addEventListener("push", (event) => {
  console.log("[SW] Push event received:", event);

  let data = {};
  
  if (event.data) {
    try {
      const textData = event.data.text();
      console.log("[SW] Raw push payload:", textData);

      // 🔥 Safe JSON parse — won't throw
      try {
        data = JSON.parse(textData);
        console.log("[SW] Parsed push payload:", data);

        if (typeof data !== "object" || data === null) {
          data = { title: "Taskly Notification", message: String(data) };
        }
      } catch (e) {
        console.warn("[SW] Payload was not JSON, using plain text");
        data = { title: "Taskly Notification", message: textData };
      }
    } catch (e) {
      console.error("[SW] Error reading push data:", e);
      data = { title: "Taskly Notification", message: "New notification received" };
    }
  } else {
    console.warn("[SW] No data in push event");
    data = { title: "Taskly Notification", message: "You have a new notification" };
  }

  const title = data.title || "Taskly Notification";
  const options = {
    body: data.message || "You have a new message",
    icon: "/images-removebg-preview.png",
    badge: "/images-removebg-preview.png",
    tag: data.tag || "taskly-notification",
    requireInteraction: data.requireInteraction || false,
    silent: data.silent || false,
  };

  console.log("[SW] Showing notification:", title, options);
  
  event.waitUntil(
    self.registration.showNotification(title, options)
      .catch(error => {
        console.error("[SW] Failed to show notification:", error);
      })
  );
});

// Service Worker Installation
self.addEventListener("install", (event) => {
  console.log("[SW] Service Worker installing...");
  // Force activation of new service worker
  self.skipWaiting();
});

// Service Worker Activation
self.addEventListener("activate", (event) => {
  console.log("[SW] Service Worker activating...");
  // Take control of all pages immediately
  event.waitUntil(self.clients.claim());
  
  // Clean up old caches if any
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== 'taskly-cache-v1') {
            console.log('[SW] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Handle messages from the main thread
self.addEventListener("message", (event) => {
  console.log("[SW] Message received:", event.data);
  
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// Handle background sync
self.addEventListener("sync", (event) => {
  console.log("[SW] Background sync triggered:", event.tag);
  
  if (event.tag === "background-sync") {
    event.waitUntil(doBackgroundSync());
  }
});

// Background sync function
async function doBackgroundSync() {
  console.log("[SW] Performing background sync...");
  // Add any background tasks here
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  
  event.waitUntil(
    clients.matchAll().then((clientList) => {
      // If there's already a window/tab open, focus it
      for (const client of clientList) {
        if (client.url && client.focus) {
          return client.focus();
        }
      }
      // If no existing window, open a new one
      if (clients.openWindow) {
        return clients.openWindow("/todo");
      }
    })
  );
});
