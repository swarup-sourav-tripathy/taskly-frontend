import { useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import useToken from "./useToken";
import { API_BASE_URL } from "@/lib/constant";

export const useTodoNotifications = () => {
  const { user } = useUser();
  const { getToken } = useToken();

  useEffect(() => {
    if (!user) return;

    const setup = async () => {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return;

      const token = await getToken();
      if (!token) return console.error("No Clerk token available");

      const eventSource = new EventSource(
        `${API_BASE_URL}/api/v1/taskly/sse/notifications?token=${token}`,
        {
          withCredentials: true,
        }
      );

      console.log(eventSource,"evt");
      

      eventSource.addEventListener("notification", (event) => {
        try {
          const { notification } = JSON.parse(event.data);

          console.log("📩 Notification received:", notification);

          const notif = new Notification(notification.title, {
            body: notification.message,
            icon: "/images-removebg-preview.png",
            badge: "/images-removebg-preview.png",
            tag: `${notification.id}-${notification.type}`,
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
          console.error("❌ Error in notification event handler:", err);
        }
      });

      eventSource.onerror = (e) => {
        console.error("❌ SSE Error:", e);
        eventSource.close();
      };
    };

    setup();
  }, [user, getToken]);
};
