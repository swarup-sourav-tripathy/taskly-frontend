self.addEventListener("push", (event) => {
  console.log("[SW] Push event received:", event);

  let data = {};
  console.log(event, "evt");
  if (event.data) {
    const textData = event.data.text();
    console.log(textData, "textdata");

    console.log("[SW] Raw push payload:", textData);

    // 🔥 Safe JSON parse — won't throw
    try {
      // If it's valid JSON, parse
      data = JSON.parse(textData);
      console.log("[SW] Parsed push payload:", data);

      if (typeof data !== "object" || data === null) {
        // If it's not an object (e.g. a string), wrap it
        console.log("ok");
        
        data = { title: "Notification", message: String(data) };
      }
    } catch (e) {
      // If parsing fails, fallback to plain text
      console.log("ok2");
      
      console.warn("[SW] Payload was not JSON, using plain text");
      data = { title: "Notification", message: textData };
    }
  } else {
    console.log("ok3");
    
    console.warn("[SW] No data in push event");
    data = { title: "Notification", message: "No payload" };
  }

  const title = data.title || "Notification";
  const options = {
    body: data.message || "You have a new message",
    icon: "/images-removebg-preview.png",
    badge: "/images-removebg-preview.png",
  };

  const res = new Notification(title, options);

  console.log(res , "rws");
  

  console.log("[SW] Showing notification:", title, options);
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow("https://tasklyyy.netlify.app/todo"));
});
