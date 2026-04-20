import { useEffect, useRef, useCallback } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { getAccessToken, getRefreshToken, setTokens } from '../utils/tokenHelpers';
import { refreshTokenApi } from '../api/auth';

const RECONNECT_DELAY = 3000;

// Decode JWT exp claim and return true if expired (with 30s buffer)
const isTokenExpired = (token) => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now() + 30_000;
  } catch {
    return true;
  }
};

// Returns a valid (non-expired) access token, refreshing if necessary.
// Returns null if refresh fails (user must re-login).
const getValidToken = async () => {
  const token = getAccessToken();
  if (token && !isTokenExpired(token)) return token;

  try {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return null;
    const { data } = await refreshTokenApi(refreshToken);
    setTokens(data.accessToken, data.refreshToken);
    return data.accessToken;
  } catch {
    return null;
  }
};

const useWebSocket = (userId, onMessage) => {
  const clientRef       = useRef(null);
  const reconnectTimer  = useRef(null);
  const activeRef       = useRef(true);

  const connect = useCallback(async () => {
    if (!userId || !activeRef.current) return;

    const token = await getValidToken();
    if (!token) {
      // Token refresh failed — stop trying; user needs to log in again
      return;
    }

    const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';

    const client = new Client({
      webSocketFactory: () =>
        new SockJS(`${wsUrl}?token=${token}`, null, {
          // Exclude JSONP — it doesn't support origin checks (avoids server warning)
          transports: ['websocket', 'xhr-streaming', 'xhr-polling'],
        }),
      reconnectDelay: 0, // manual reconnect so we can refresh token first
      onConnect: () => {
        client.subscribe(`/topic/notifications/${userId}`, (message) => {
          try {
            const payload = JSON.parse(message.body);
            onMessage(payload);
          } catch {
            onMessage({ raw: message.body });
          }
        });
      },
      onDisconnect: () => {
        if (activeRef.current) {
          reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY);
        }
      },
      onStompError: () => {
        if (activeRef.current) {
          reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY);
        }
      },
    });

    client.activate();
    clientRef.current = client;
  }, [userId, onMessage]);

  useEffect(() => {
    activeRef.current = true;
    connect();

    return () => {
      activeRef.current = false;
      clearTimeout(reconnectTimer.current);
      clientRef.current?.deactivate();
    };
  }, [connect]);

  const disconnect = useCallback(() => {
    activeRef.current = false;
    clearTimeout(reconnectTimer.current);
    clientRef.current?.deactivate();
  }, []);

  return { disconnect };
};

export default useWebSocket;
