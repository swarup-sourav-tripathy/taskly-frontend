import { useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import useToken from "./useToken";
import { API_BASE_URL } from "@/lib/constant";
import { urlBase64ToUint8Array } from "@/utils/vapid";

export const useTodoNotifications = () => {
  const { user } = useUser();
  const { getToken } = useToken();

  // Function to update service worker status in UI
  const updateServiceWorkerStatus = (status, message) => {
    console.log(`🎨 Updating SW status: ${status} - ${message}`);
    const statusElement = document.getElementById('sw-status');
    if (statusElement) {
      statusElement.textContent = message;
      const className = `text-xs px-2 py-1 rounded ${
        status === 'registered' ? 'bg-green-100 text-green-800' :
        status === 'ready' ? 'bg-blue-100 text-blue-800' :
        status === 'connecting' ? 'bg-yellow-100 text-yellow-800' :
        status === 'no-vapid' || status === 'no-push' || status === 'push-error' ? 'bg-blue-100 text-blue-800' :
        status === 'not-supported' || status === 'push-not-supported' ? 'bg-yellow-100 text-yellow-800' :
        'bg-red-100 text-red-800'
      }`;
      statusElement.className = className;
      console.log(`🎨 Applied className: ${className}`);
    } else {
      console.warn("⚠️ SW status element not found!");
    }
  };

  useEffect(() => {
    if (!user) return;

    let eventSource;

    const setup = async () => {
      // Initialize connection status indicator
      const heartbeatIndicator = document.getElementById('heartbeat-indicator');
      if (heartbeatIndicator) {
        heartbeatIndicator.className = "w-2 h-2 bg-yellow-500 rounded-full opacity-60 transition-all duration-200";
        heartbeatIndicator.title = "Connecting...";
      }

      // Update service worker status to connecting
      updateServiceWorkerStatus("connecting", "Connecting...");

      // Request browser notification permission
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        console.warn("🚫 Notifications not granted");
        return;
      }

      const token = await getToken();
      if (!token) return console.error("❌ No Clerk token available");

      try {
        // Check if service worker is supported
        if (!('serviceWorker' in navigator)) {
          console.warn("⚠️ Service Worker not supported in this browser");
          updateServiceWorkerStatus("not-supported", "Service Worker not supported");
          return;
        }

        // Check if push messaging is supported
        if (!('PushManager' in window)) {
          console.warn("⚠️ Push messaging not supported in this browser");
          updateServiceWorkerStatus("push-not-supported", "Push messaging not supported");
          return;
        }

        // Check if service worker is already registered globally
        let reg;
        if (navigator.serviceWorker.controller) {
          // Service worker is already active
          reg = await navigator.serviceWorker.ready;
          console.log("✅ Service worker already active:", reg);
          updateServiceWorkerStatus("ready", "Service Worker ready");
        } else {
          // Register if not already registered
          reg = await navigator.serviceWorker.register("/sw.js");
          console.log("✅ Service worker registered");
          updateServiceWorkerStatus("registered", "Service Worker registered");

          // Wait until it's fully active
          reg = await navigator.serviceWorker.ready;
          console.log("✅ Service Worker ready:", reg);
          updateServiceWorkerStatus("ready", "Service Worker ready");
        }

        const vapidKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
        console.log("🔑 VAPID Key check:", vapidKey ? "Found" : "Not found");
        
        if (!vapidKey) {
          console.warn("⚠️ VITE_VAPID_PUBLIC_KEY not found in environment variables - Push notifications disabled");
          updateServiceWorkerStatus("no-vapid", "SW Ready (No VAPID key)");
          console.log("📊 Status updated to: no-vapid");
          // Continue with SSE even without push notifications
        } else {
          // Check if push manager is available
          if (!reg.pushManager) {
            console.warn("⚠️ Push Manager not available");
            updateServiceWorkerStatus("no-push", "SW Ready (No Push Manager)");
            // Continue with SSE even without push notifications
          } else {
            // Continue with push notification setup
            try {
              const subscription = await reg.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(vapidKey),
              });

              // Send subscription to backend
              const pushUrl = import.meta.env.DEV 
                ? `/api/v1/taskly/push/subscribe?token=${token}`
                : `${API_BASE_URL}/api/v1/taskly/push/subscribe?token=${token}`;
              
              await fetch(pushUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(subscription),
              });

              console.log("✅ Push subscription sent");
              updateServiceWorkerStatus("ready", "SW Ready (Push enabled)");
            } catch (pushError) {
              console.error("❌ Push subscription failed:", pushError);
              updateServiceWorkerStatus("push-error", "SW Ready (Push failed)");
            }
          }
        }
      } catch (err) {
        console.error("❌ Push registration failed:", err);
        updateServiceWorkerStatus("error", `SW Error: ${err.message}`);
        // Continue with SSE even if push fails
      }

      // Use proxy path for development to avoid CORS issues
      const sseUrl = import.meta.env.DEV 
        ? `/api/v1/taskly/sse/notifications?token=${token}`
        : `${API_BASE_URL}/api/v1/taskly/sse/notifications?token=${token}`;
      
      console.log("🔗 Connecting to SSE:", sseUrl);
      eventSource = new EventSource(sseUrl, { withCredentials: true });

      // Confirm connection
      eventSource.addEventListener("connect", (event) => {
        console.log("✅ SSE connected:", event.data);
      });

      // Handle SSE connection open
      eventSource.onopen = () => {
        console.log("✅ SSE connection opened");
        
        // Update connection status indicator
        const heartbeatIndicator = document.getElementById('heartbeat-indicator');
        if (heartbeatIndicator) {
          heartbeatIndicator.className = "w-2 h-2 bg-green-500 rounded-full opacity-30 transition-all duration-200";
          heartbeatIndicator.title = "Connected - Waiting for heartbeat";
        }
      };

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
        
        const now = new Date();
        const timeString = now.toLocaleTimeString();
        
        // Create a subtle visual indicator that connection is alive
        const heartbeatIndicator = document.getElementById('heartbeat-indicator');
        const heartbeatTime = document.getElementById('heartbeat-time');
        
        if (heartbeatIndicator) {
          // Pulse animation
          heartbeatIndicator.style.opacity = '1';
          heartbeatIndicator.style.transform = 'scale(1.2)';
          heartbeatIndicator.title = `Live - Last heartbeat: ${timeString}`;
          
          setTimeout(() => {
            heartbeatIndicator.style.opacity = '0.6';
            heartbeatIndicator.style.transform = 'scale(1)';
          }, 300);
        }
        
        if (heartbeatTime) {
          heartbeatTime.textContent = timeString;
        }
      });

      // Handle errors
      eventSource.onerror = (e) => {
        console.error("❌ SSE Error:", e);
        console.log("SSE readyState:", eventSource.readyState);
        
        // Update connection status indicator
        const heartbeatIndicator = document.getElementById('heartbeat-indicator');
        if (heartbeatIndicator) {
          heartbeatIndicator.className = "w-2 h-2 bg-red-500 rounded-full opacity-60 transition-all duration-200";
          heartbeatIndicator.title = "Connection Error - Attempting to reconnect";
        }
        
        // If connection is closed, attempt to reconnect after a delay
        if (eventSource.readyState === EventSource.CLOSED) {
          console.log("🔄 SSE connection closed, attempting to reconnect in 5 seconds...");
          setTimeout(() => {
            if (eventSource.readyState === EventSource.CLOSED) {
              setup(); // Retry setup
            }
          }, 5000);
        }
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
