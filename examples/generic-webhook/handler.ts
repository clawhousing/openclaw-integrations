/**
 * Generic Webhook Handler Pattern
 *
 * A base pattern for building channel-specific webhook handlers.
 * Implement the ChannelAdapter interface for your channel.
 */

import { OpenClawClient } from "../ws-client/openclaw-client";
import { randomUUID } from "crypto";

export interface IncomingMessage {
  /** Unique identifier for the conversation/chat */
  channelId: string;
  /** The message text */
  text: string;
  /** Sender identifier */
  senderId: string;
  /** Original raw payload from the channel */
  raw: unknown;
}

export interface ChannelAdapter {
  /** Parse the raw webhook payload into a normalized message */
  parseIncoming(payload: unknown): IncomingMessage | null;
  /** Send a reply back through the channel */
  sendReply(channelId: string, text: string): Promise<void>;
  /** Channel name for session key generation */
  channelName: string;
}

/**
 * Process an incoming webhook using the provided channel adapter.
 */
export async function processWebhook(
  payload: unknown,
  adapter: ChannelAdapter,
  openclawUrl: string,
  gatewayToken: string
): Promise<void> {
  const message = adapter.parseIncoming(payload);
  if (!message) return;

  const sessionKey = `${adapter.channelName}-${message.channelId}`;

  const client = new OpenClawClient(openclawUrl, gatewayToken, {
    onEvent: () => {}, // handle streaming if needed
  });

  try {
    await client.connect();

    const response = await client.rpc("chat.send", {
      sessionKey,
      message: message.text,
      idempotencyKey: randomUUID(),
    });

    if (response.ok && response.payload) {
      const replyText =
        typeof response.payload === "string"
          ? response.payload
          : JSON.stringify(response.payload);
      await adapter.sendReply(message.channelId, replyText);
    }
  } finally {
    client.close();
  }
}
