# OpenClaw WebSocket Client

A TypeScript client for OpenClaw's Gateway WebSocket API with auth handshake and RPC support.

## Usage

```typescript
import { OpenClawClient } from "./openclaw-client";
import { randomUUID } from "crypto";

const client = new OpenClawClient(
  "ws://localhost:3200",
  "your-gateway-token",
  {
    onEvent: (event) => {
      // Handle streaming events (chat deltas, tool calls, etc.)
      console.log("Event:", event);
    },
  }
);

await client.connect();

// Send a chat message
const response = await client.rpc("chat.send", {
  sessionKey: "my-session",
  message: "What's the weather like today?",
  idempotencyKey: randomUUID(),
});

console.log("Response:", response);

client.close();
```

## Protocol

The OpenClaw Gateway uses a simple request/response protocol over WebSocket:

1. **connect.challenge** — Server sends auth challenge on connect
2. **connect** — Client responds with credentials and protocol version
3. **hello-ok** — Server confirms authentication
4. **RPC calls** — Client sends method calls, server responds with results

Streaming events (chat responses) are delivered as `event` frames with stream types:
- `"assistant"` — Text deltas from the AI
- `"tool"` — Tool call events
- `"lifecycle"` — Session lifecycle events
