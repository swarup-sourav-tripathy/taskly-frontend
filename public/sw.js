import { API_BASE_URL } from "../src/lib/constant";

self.addEventListener("push", (event) => {
  let data = {};
  if (event.data) {
    const textData = event.data.text();
    try {
      // Try parse JSON if payload looks like JSON
      if (textData.startsWith("{") || textData.startsWith("[")) {
        data = JSON.parse(textData);
      } else {
        // Plain string payload (like DevTools "Test push")
        data = { title: "Notification", message: textData };
      }
    } catch (err) {
      console.error("❌ Failed to parse push payload:", err);
      data = { title: "Notification", message: textData };
    }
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
