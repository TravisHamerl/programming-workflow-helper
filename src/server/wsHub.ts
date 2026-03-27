import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";

export interface WsMessage {
  type: "docs-changed" | "graph-changed" | "assets-changed" | "full-reload";
  nodeId?: string;
}

export class WsHub {
  private wss: WebSocketServer;

  constructor(server: Server) {
    this.wss = new WebSocketServer({ server, path: "/ws" });

    this.wss.on("connection", (ws) => {
      console.log("[ws] Client connected");
      ws.on("close", () => {
        console.log("[ws] Client disconnected");
      });
    });
  }

  broadcast(message: WsMessage): void {
    const data = JSON.stringify(message);
    for (const client of this.wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    }
  }
}
