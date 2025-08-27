self.addEventListener("push", (event) => {
  console.log("[SW] Push event received:", event);

  let data = {};
  if (event.data) {
    const textData = event.data.text();
    console.log("[SW] Raw push payload:", textData);

    // 🔥 Safe JSON parse — won't throw
    try {
      // If it's valid JSON, parse
      data = JSON.parse(textData);
      if (typeof data !== "object" || data === null) {
        // If it's not an object (e.g. a string), wrap it
        data = { title: "Notification", message: String(data) };
      }
    } catch (e) {
      // If parsing fails, fallback to plain text
      console.warn("[SW] Payload was not JSON, using plain text");
      data = { title: "Notification", message: textData };
    }
  } else {
    console.warn("[SW] No data in push event");
    data = { title: "Notification", message: "No payload" };
  }

  const title = data.title || "Notification";
  const options = {
    body: data.message || "You have a new message",
    icon: "/images-removebg-preview.png",
    badge: "/images-removebg-preview.png",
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
