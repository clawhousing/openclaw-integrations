/**
 * Telegram Webhook Handler
 *
 * Receives Telegram Bot API updates and forwards messages
 * to an OpenClaw instance via WebSocket RPC.
 *
 * Expected to run behind a web server (Express, Next.js, etc.)
 * at the path configured as your Telegram webhook URL.
 */

import { OpenClawClient } from "../ws-client/openclaw-client";
import { randomUUID } from "crypto";

interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    from: {
      id: number;
      first_name: string;
      last_name?: string;
      username?: string;
    };
    chat: {
      id: number;
      type: "private" | "group" | "supergroup" | "channel";
    };
    text?: string;
    date: number;
  };
}

interface TelegramHandlerConfig {
  botToken: string;
  openclawUrl: string;
  gatewayToken: string;
}

export async function handleTelegramUpdate(
  update: TelegramUpdate,
  config: TelegramHandlerConfig
) {
  const message = update.message;
  if (!message?.text) return;

  const chatId = message.chat.id;
  const text = message.text;
  const sessionKey = `telegram-${chatId}`;

  // Forward to OpenClaw
  const client = new OpenClawClient(config.openclawUrl, config.gatewayToken);
  let fullResponse = "";

  try {
    await client.connect();

    // Collect streaming response
    const responsePromise = new Promise<string>((resolve) => {
      let buffer = "";
      client = new OpenClawClient(config.openclawUrl, config.gatewayToken, {
        onEvent: (event: any) => {
          if (event.stream === "assistant" && event.delta) {
            buffer += event.delta;
          }
          if (event.stream === "lifecycle" && event.event === "done") {
            resolve(buffer);
          }
        },
      });
    });

    await client.rpc("chat.send", {
      sessionKey,
      message: text,
      idempotencyKey: randomUUID(),
    });

    fullResponse = await responsePromise;
  } finally {
    client.close();
  }

  // Send reply back to Telegram
  if (fullResponse) {
    await sendTelegramMessage(config.botToken, chatId, fullResponse);
  }
}

async function sendTelegramMessage(
  botToken: string,
  chatId: number,
  text: string
) {
  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "Markdown",
    }),
  });
}
