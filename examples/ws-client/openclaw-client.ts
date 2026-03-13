/**
 * OpenClaw WebSocket Gateway Client
 *
 * Connects to an OpenClaw instance via WebSocket, handles the auth
 * handshake, and provides a simple RPC interface.
 *
 * Usage:
 *   const client = new OpenClawClient("ws://localhost:3200", "your-gateway-token");
 *   await client.connect();
 *   const response = await client.rpc("chat.send", {
 *     sessionKey: "my-session",
 *     message: "Hello!",
 *     idempotencyKey: crypto.randomUUID(),
 *   });
 */

import WebSocket from "ws";
import { randomUUID } from "crypto";

const PROTOCOL_VERSION = 3;

interface RpcResponse {
  ok: boolean;
  payload?: unknown;
  error?: { message: string; code?: string };
}

export class OpenClawClient {
  private ws: WebSocket | null = null;
  private pendingRpcs = new Map<
    string,
    { resolve: (v: RpcResponse) => void; reject: (e: Error) => void }
  >();
  private connected = false;
  private onEvent?: (event: unknown) => void;

  constructor(
    private url: string,
    private token: string,
    options?: { onEvent?: (event: unknown) => void }
  ) {
    this.onEvent = options?.onEvent;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.url, { maxPayload: 25 * 1024 * 1024 });

      this.ws.on("message", (data) => {
        try {
          const frame = JSON.parse(String(data));
          this.handleFrame(frame, resolve);
        } catch {
          // skip malformed frames
        }
      });

      this.ws.on("error", (err) => {
        if (!this.connected) reject(err);
      });

      this.ws.on("close", () => {
        this.connected = false;
        for (const [, rpc] of this.pendingRpcs) {
          rpc.reject(new Error("Connection closed"));
        }
        this.pendingRpcs.clear();
      });
    });
  }

  private handleFrame(frame: any, onConnected: () => void) {
    // Step 1: Respond to auth challenge
    if (frame.type === "event" && frame.event === "connect.challenge") {
      this.send("connect", {
        minProtocol: PROTOCOL_VERSION,
        maxProtocol: PROTOCOL_VERSION,
        client: {
          id: "integration-client",
          version: "1.0.0",
          platform: "node",
          mode: "backend",
        },
        auth: { token: this.token },
        role: "operator",
        scopes: ["operator.admin"],
      });
      return;
    }

    // Step 2: Connection established
    if (
      frame.type === "res" &&
      frame.ok &&
      frame.payload?.type === "hello-ok"
    ) {
      this.connected = true;
      onConnected();
      return;
    }

    // RPC response
    if (frame.type === "res" && frame.id) {
      const pending = this.pendingRpcs.get(frame.id);
      if (pending) {
        this.pendingRpcs.delete(frame.id);
        pending.resolve({
          ok: frame.ok,
          payload: frame.payload,
          error: frame.error,
        });
      }
      return;
    }

    // Streaming events (chat responses, tool calls, etc.)
    if (frame.type === "event") {
      this.onEvent?.(frame);
    }
  }

  private send(method: string, params?: unknown): string {
    const id = randomUUID();
    this.ws?.send(JSON.stringify({ type: "req", id, method, params }));
    return id;
  }

  async rpc(method: string, params?: unknown, timeoutMs = 30_000): Promise<RpcResponse> {
    if (!this.connected || !this.ws) {
      throw new Error("Not connected");
    }

    return new Promise((resolve, reject) => {
      const id = this.send(method, params);
      this.pendingRpcs.set(id, { resolve, reject });

      setTimeout(() => {
        if (this.pendingRpcs.has(id)) {
          this.pendingRpcs.delete(id);
          reject(new Error(`RPC timeout after ${timeoutMs}ms`));
        }
      }, timeoutMs);
    });
  }

  close() {
    this.ws?.close();
    this.ws = null;
    this.connected = false;
  }
}
