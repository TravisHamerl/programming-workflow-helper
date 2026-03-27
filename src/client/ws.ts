// WebSocket client for live reload

export class WsClient {
  private ws: WebSocket | null = null;
  private onUpdate: () => void;
  private reconnectInterval = 3000;

  constructor(onUpdate: () => void) {
    this.onUpdate = onUpdate;
    this.connect();
  }

  private connect() {
    const protocol = location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${protocol}//${location.host}/ws`;

    try {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        console.log("[ws] Connected");
      };

      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          console.log("[ws] Received:", msg.type);
          this.onUpdate();
        } catch (err) {
          console.error("[ws] Parse error:", err);
        }
      };

      this.ws.onclose = () => {
        console.log("[ws] Disconnected, reconnecting...");
        setTimeout(() => this.connect(), this.reconnectInterval);
      };

      this.ws.onerror = () => {
        this.ws?.close();
      };
    } catch (err) {
      setTimeout(() => this.connect(), this.reconnectInterval);
    }
  }
}
