self.addEventListener("push", (event) => {
  console.log("[SW] Push event received:", event);

  let data = {};
  try {
    if (event.data) {
      const textData = event.data.text();
      console.log("[SW] Raw push payload:", textData);

      try {
        data = JSON.parse(textData); // ✅ always works with our backend
      } catch (e) {
        console.warn("[SW] Payload was not JSON, using plain text");
        data = { title: "Notification", message: textData };
      }
    } else {
      console.warn("[SW] No data in push event");
      data = { title: "Notification", message: "No payload" };
    }
  } catch (err) {
    console.error("[SW] Error parsing push event:", err);
    data = { title: "Notification", message: "Parsing error" };
  }

  const title = data.title || "Notification";
  const options = {
    body: data.message || "You have a new message",
    icon: "/icon.png",
    badge: "/badge.png",
  };

  console.log("[SW] Showing notification:", title, options);

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow("https://tasklyyy.netlify.app/todo")
  );
});
