import { useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import useToken from "./useToken";
import { API_BASE_URL } from "@/lib/constant";
import { urlBase64ToUint8Array } from "@/utils/vapid";

export const useTodoNotifications = () => {
  const { user } = useUser();
  const { getToken } = useToken();

  useEffect(() => {
    if (!user) return;

    let eventSource;

    const setup = async () => {
      // Request browser notification permission
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        console.warn("🚫 Notifications not granted");
        return;
      }

      const token = await getToken();
      if (!token) return console.error("❌ No Clerk token available");

      try {
        await navigator.serviceWorker.register("/sw.js");
        console.log("✅ Service worker registered");

        // Wait until it's fully active
        const reg = await navigator.serviceWorker.ready;
        console.log("✅ Service Worker ready:", reg);

        const subscription = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(
            import.meta.env.VITE_VAPID_PUBLIC_KEY
          ),
        });

        // Send subscription to backend
        await fetch(`${API_BASE_URL}/api/v1/taskly/push/subscribe?token=${token}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(subscription),
        });

        console.log("✅ Push subscription sent");
      } catch (err) {
        console.error("❌ Push registration failed:", err);
      }

      eventSource = new EventSource(
        `${API_BASE_URL}/api/v1/taskly/sse/notifications?token=${token}`,
        { withCredentials: true }
      );

      // Confirm connection
      eventSource.addEventListener("connect", (event) => {
        console.log("✅ SSE connected:", event.data);
      });

      // Handle notifications
      eventSource.addEventListener("notification", (event) => {
        console.log("📩 Raw SSE event:", event);

        try {
          const parsed = JSON.parse(event.data);
          console.log("📦 Parsed SSE data:", parsed);

          const { notification } = parsed;

          if (!notification) return;

          let tag;
          if (notification.type === "system" || notification.type === "test") {
            tag = `${notification.id}-${Date.now()}`;
          } else {
            tag = `${notification.id}-${notification.type}-${Date.now()}`;
          }

          const notif = new Notification(notification.title, {
            body: notification.message,
            tag,
            icon: "/images-removebg-preview.png",
            badge: "/images-removebg-preview.png",
            requireInteraction: notification.requireInteraction ?? false,
            silent: false,
          });

          notif.onclick = () => {
            window.focus();
            window.location.href = "/todo";
            notif.close();
          };

          if (notification.autoClose) {
            setTimeout(() => notif.close(), notification.autoClose);
          }
        } catch (err) {
          console.error(
            "❌ Error in notification event handler:",
            event.data,
            err
          );
        }
      });

      // Handle heartbeat
      eventSource.addEventListener("heartbeat", (event) => {
        console.log("💓 Heartbeat received:", event.data);
      });

      // Handle errors
      eventSource.onerror = (e) => {
        console.error("❌ SSE Error:", e);
        eventSource.close();
      };
    };

    setup();

    return () => {
      if (eventSource) {
        console.log("🛑 Closing SSE connection");
        eventSource.close();
      }
    };
  }, [user, getToken]);
};
