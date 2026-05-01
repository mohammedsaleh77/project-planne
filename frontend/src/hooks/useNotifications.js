import { useEffect, useRef, useCallback, useState } from 'react';

const WS_BASE = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';

/**
 * useNotifications — Real-time WebSocket notifications hook.
 *
 * Connects to the Django Channels notification WebSocket.
 * Handles JWT auth, auto-reconnect with exponential backoff,
 * ping/pong keepalive, and cleans up on unmount.
 *
 * @param {Function} onNotification - Callback called with each new notification object
 * @returns {{ unreadCount, isConnected, markRead }}
 *
 * Usage:
 *   const { unreadCount, isConnected } = useNotifications((notif) => {
 *     toast.success(notif.content);
 *   });
 */
export function useNotifications(onNotification) {
  const wsRef = useRef(null);
  const reconnectTimer = useRef(null);
  const pingTimer = useRef(null);
  const reconnectAttempts = useRef(0);
  const isMounted = useRef(true);

  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);

  const connect = useCallback(() => {
    const token = localStorage.getItem('token');
    if (!token || !isMounted.current) return;

    // Close any existing connection
    if (wsRef.current) {
      wsRef.current.onclose = null; // Prevent reconnect loop
      wsRef.current.close();
    }

    const url = `${WS_BASE}/ws/notifications/?token=${token}`;
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      if (!isMounted.current) return;
      setIsConnected(true);
      reconnectAttempts.current = 0;

      // Keepalive ping every 25 seconds
      pingTimer.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'ping' }));
        }
      }, 25000);
    };

    ws.onmessage = (event) => {
      if (!isMounted.current) return;
      try {
        const data = JSON.parse(event.data);

        switch (data.type) {
          case 'connection_established':
            setUnreadCount(data.unread_count ?? 0);
            break;

          case 'new_notification':
            if (data.notification) {
              setUnreadCount((prev) => prev + 1);
              onNotification?.(data.notification);
            }
            break;

          case 'notification_marked_read':
            setUnreadCount(data.unread_count ?? 0);
            break;

          case 'pong':
            // Keepalive acknowledged
            break;

          default:
            break;
        }
      } catch (e) {
        // Ignore malformed messages
      }
    };

    ws.onerror = (err) => {
      // Errors are handled via onclose
    };

    ws.onclose = (event) => {
      if (!isMounted.current) return;
      setIsConnected(false);
      clearInterval(pingTimer.current);

      // Don't reconnect on auth failure (4001) or intentional close (1000)
      if (event.code === 4001 || event.code === 1000) return;

      // Exponential backoff: 1s, 2s, 4s, 8s, 16s, max 30s
      const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
      reconnectAttempts.current += 1;
      reconnectTimer.current = setTimeout(connect, delay);
    };
  }, [onNotification]);

  // Connect on mount, reconnect when token changes
  useEffect(() => {
    isMounted.current = true;
    connect();

    return () => {
      isMounted.current = false;
      clearTimeout(reconnectTimer.current);
      clearInterval(pingTimer.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close(1000, 'Component unmounted');
      }
    };
  }, [connect]);

  /**
   * Mark a notification as read via WebSocket
   * (faster than a full HTTP round-trip)
   */
  const markRead = useCallback((notificationId) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'mark_read',
        notification_id: notificationId,
      }));
    }
  }, []);

  return { unreadCount, isConnected, markRead };
}
