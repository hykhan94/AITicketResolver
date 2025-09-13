import { useEffect, useRef, useState } from "react";

interface WebSocketMessage {
  type: string;
  payload?: any;
  ticketId?: string;
  userId?: string;
}

class WebSocketManager {
  private ws: WebSocket | null = null;
  private listeners: Map<string, ((data: any) => void)[]> = new Map();
  private reconnectTimer: NodeJS.Timeout | null = null;
  private userId: string | null = null;

  connect(userId?: string) {
    if (this.ws?.readyState === WebSocket.OPEN) return;

    this.userId = userId || null;
    
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log("WebSocket connected");
      if (this.userId) {
        this.send({ type: "auth", userId: this.userId });
      }
      
      // Clear reconnect timer on successful connection
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
      }
    };

    this.ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        this.notifyListeners(message.type, message);
      } catch (error) {
        console.error("Failed to parse WebSocket message:", error);
      }
    };

    this.ws.onclose = () => {
      console.log("WebSocket disconnected");
      this.scheduleReconnect();
    };

    this.ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return;
    
    this.reconnectTimer = setTimeout(() => {
      console.log("Attempting to reconnect WebSocket...");
      this.connect(this.userId || undefined);
    }, 3000);
  }

  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  send(message: WebSocketMessage) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  subscribe(event: string, callback: (data: any) => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }

  private notifyListeners(event: string, data: any) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }
}

const wsManager = new WebSocketManager();

export function useWebSocket(userId?: string) {
  const [isConnected, setIsConnected] = useState(false);
  const userIdRef = useRef(userId);

  useEffect(() => {
    userIdRef.current = userId;
    
    if (userId) {
      wsManager.connect(userId);
    }

    const handleOpen = () => setIsConnected(true);
    const handleClose = () => setIsConnected(false);

    const unsubscribeOpen = wsManager.subscribe("open", handleOpen);
    const unsubscribeClose = wsManager.subscribe("close", handleClose);

    return () => {
      unsubscribeOpen();
      unsubscribeClose();
    };
  }, [userId]);

  const subscribe = (event: string, callback: (data: any) => void) => {
    return wsManager.subscribe(event, callback);
  };

  const send = (message: WebSocketMessage) => {
    wsManager.send(message);
  };

  return {
    isConnected,
    subscribe,
    send,
  };
}

export default wsManager;
