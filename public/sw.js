import API_BASE_URL from "../src/lib/constant.js";

self.addEventListener("push", (event) => {
  if (!event.data) return;

  const payload = event.data.json();
  const title = payload.title || "New Notification";
  const options = {
    body: payload.message || "",
    icon: "/images-removebg-preview.png",
    badge: "/images-removebg-preview.png",
    data: payload.data || {},
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(`${API_BASE_URL}/todo`) // adjust to your app route
  );
});
