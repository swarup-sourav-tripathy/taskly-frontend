import { API_BASE_URL } from "../src/lib/constant";

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? JSON.parse(event.data.text()) : {};
  } catch (err) {
    // If payload is plain text (like DevTools test), wrap it
    data = { title: "Notification", message: event.data.text() };
  }

  const title = data.title || "Tasklyyy";
  const options = {
    body: data.message || "You have a new notification",
    icon: "/images-removebg-preview.png",
    badge: "/images-removebg-preview.png",
    tag: data.tag || Date.now(),
    requireInteraction: data.requireInteraction ?? false,
    silent: false,
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Optional: handle click
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(`${API_BASE_URL}/todo`) // Change this path if needed
  );
});
