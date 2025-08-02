import { useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import useToken from "./useToken";
import { API_BASE_URL } from "@/lib/constant";

export const useTodoNotifications = () => {
  const { user } = useUser();
  const { getToken } = useToken();

  useEffect(() => {
    if (!user) return;

    const requestNotificationPermission = async () => {
      if ("Notification" in window) {
        const permission = await Notification.requestPermission();
        console.log("Notification permission:", permission);

        if (permission === "denied") {
          console.warn(
            "Notifications are denied. Users won't receive todo alerts."
          );
        }
      } else {
        console.warn("This browser does not support notifications");
      }
    };

    let eventSource = null;
    let reconnectTimeout = null;
    let isManualClose = false;

    const setupSSE = async () => {
      try {
        const token = await getToken();
        if (!token) {
          console.error("No auth token available");
          return;
        }

        console.log("Setting up SSE connection for notifications...");

        eventSource = new EventSource(
          `${API_BASE_URL}/api/v1/taskly/sse/notifications?token=${token}`,
          {
            withCredentials: true,
          }
        );

        eventSource.addEventListener("notification", (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log("📥 Received notification type:", data.type);
            console.log("📋 Full Notification:", data.notification);

            if (data.type === "todo_notification") {
              showBrowserNotification(data.notification);
            }
          } catch (error) {
            console.error("Error parsing notification event data:", error);
          }
        });

        eventSource.addEventListener("heartbeat", (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log("💓 Heartbeat received:", data.timestamp);
          } catch (error) {
            console.error("Error parsing heartbeat event data:", error);
          }
        });

        eventSource.addEventListener("connect", (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log("🔗 Connected to notification service:", data.message);
          } catch (error) {
            console.error("Error parsing connect event data:", error);
          }
        });

        eventSource.addEventListener("system", (event) => {
          try {
            const data = JSON.parse(event.data);
            const { notification } = data;
            console.log("📢 System notification received:", notification);
            showBrowserNotification(notification);
          } catch (error) {
            console.error(
              "Error parsing system notification event data:",
              error
            );
          }
        });

        eventSource.onerror = (event) => {
          console.error("❌ SSE connection error:", event);

          if (
            !isManualClose &&
            eventSource?.readyState !== EventSource.CONNECTING
          ) {
            reconnectTimeout = setTimeout(() => {
              if (!isManualClose) {
                console.log("🔄 Attempting to reconnect SSE...");
                setupSSE();
              }
            }, 5000);
          }
        };
      } catch (error) {
        console.error("Error setting up SSE:", error);
      }
    };

    const showBrowserNotification = (notification) => {
      if ("Notification" in window && Notification.permission === "granted") {
        const { title, message, type } = notification;

        const icon = type === "reminder" ? "⏰" : type === "due" ? "🚨" : "📢";

        const uniqueTag = `todo-${notification.id}-${type}-${Date.now()}`; // unique tag to avoid suppression

        const browserNotification = new Notification(`${icon} ${title}`, {
          body: message,
          icon: "/images-removebg-preview.png",
          badge: "/images-removebg-preview.png",
          tag: uniqueTag,
          requireInteraction: notification.requireInteraction || false,
          silent: false,
          timestamp: Date.now(),
          data: {
            todoId: notification.id,
            type,
            url: window.location.origin + "/todo",
          },
        });

        browserNotification.onclick = (event) => {
          event.preventDefault();
          window.focus();
          if (window.location.pathname !== "/todo") {
            window.location.href = "/todo";
          }
          browserNotification.close();
          console.log(
            `🖱️ Clicked notification for todo: ${notification.title}`
          );
        };

        if (type === "reminder") {
          const autoCloseTime = notification.autoClose || 10000;
          console.log(
            `⏳ Auto-closing reminder notification for "${title}" in ${autoCloseTime}ms`
          );
          setTimeout(() => browserNotification.close(), autoCloseTime);
        }

        console.log(`🔔 Browser notification shown: ${title}`);
      } else {
        console.warn("❌ Cannot show notification - permission not granted");
        console.log(`📢 TODO ALERT: ${notification.message}`);
      }
    };

    requestNotificationPermission().then(setupSSE);

    return () => {
      console.log("🧹 Cleaning up SSE connection");
      isManualClose = true;
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (eventSource) eventSource.close();
    };
  }, [user, getToken]);
};
