import { WebSocketServer, WebSocket } from "ws";
import { Server } from "http";

interface WebSocketMessage {
  type: string;
  payload: any;
  userId?: string;
}

class WebSocketService {
  private wss: WebSocketServer | null = null;
  private connections: Map<string, WebSocket[]> = new Map();

  initialize(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/ws' });
    
    this.wss.on('connection', (ws: WebSocket, request) => {
      console.log('WebSocket client connected');
      
      ws.on('message', (data) => {
        try {
          const message: WebSocketMessage = JSON.parse(data.toString());
          this.handleMessage(ws, message);
        } catch (error) {
          console.error('Invalid WebSocket message:', error);
        }
      });

      ws.on('close', () => {
        console.log('WebSocket client disconnected');
        this.removeConnection(ws);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
      });
    });
  }

  private handleMessage(ws: WebSocket, message: WebSocketMessage) {
    switch (message.type) {
      case 'auth':
        if (message.userId) {
          this.addConnection(message.userId, ws);
        }
        break;
      case 'ping':
        this.sendToClient(ws, { type: 'pong' });
        break;
    }
  }

  private addConnection(userId: string, ws: WebSocket) {
    if (!this.connections.has(userId)) {
      this.connections.set(userId, []);
    }
    this.connections.get(userId)?.push(ws);
  }

  private removeConnection(ws: WebSocket) {
    for (const [userId, connections] of Array.from(this.connections.entries())) {
      const index = connections.indexOf(ws);
      if (index !== -1) {
        connections.splice(index, 1);
        if (connections.length === 0) {
          this.connections.delete(userId);
        }
        break;
      }
    }
  }

  private sendToClient(ws: WebSocket, message: any) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  broadcastToUser(userId: string, message: any) {
    const connections = this.connections.get(userId);
    if (connections) {
      connections.forEach(ws => {
        this.sendToClient(ws, message);
      });
    }
  }

  broadcastToAll(message: any) {
    this.wss?.clients.forEach(ws => {
      this.sendToClient(ws, message);
    });
  }

  // Notify users about ticket updates
  notifyTicketUpdate(ticketId: string, update: any) {
    this.broadcastToAll({
      type: 'ticket_updated',
      ticketId,
      payload: update
    });
  }

  // Notify specific user about assignment
  notifyTicketAssignment(userId: string, ticketId: string, ticketTitle: string) {
    this.broadcastToUser(userId, {
      type: 'ticket_assigned',
      payload: {
        ticketId,
        title: ticketTitle,
        message: `You have been assigned to ticket: ${ticketTitle}`
      }
    });
  }
}

export const wsService = new WebSocketService();
