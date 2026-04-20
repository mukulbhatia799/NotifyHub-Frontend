import { useState, useCallback, useRef } from 'react';
import useWebSocket from './useWebSocket';

const MAX_NOTIFICATIONS = 10;

const useNotifications = (userId) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const handleMessage = useCallback((payload) => {
    const notification = {
      id: Date.now(),
      ...payload,
      receivedAt: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [notification, ...prev].slice(0, MAX_NOTIFICATIONS));
    setUnreadCount((c) => c + 1);
  }, []);

  const { disconnect } = useWebSocket(userId, handleMessage);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  }, []);

  return { notifications, unreadCount, markAllRead, disconnect };
};

export default useNotifications;
