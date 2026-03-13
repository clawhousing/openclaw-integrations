/**
 * Cron Trigger for OpenClaw
 *
 * Send scheduled messages to an OpenClaw instance.
 * Use with node-cron, GitHub Actions, or any scheduler.
 *
 * Example with node-cron:
 *   import cron from "node-cron";
 *   cron.schedule("0 9 * * *", () => triggerOpenClaw(config));
 */

import { OpenClawClient } from "../ws-client/openclaw-client";
import { randomUUID } from "crypto";

interface CronConfig {
  openclawUrl: string;
  gatewayToken: string;
  sessionKey: string;
  message: string;
}

export async function triggerOpenClaw(config: CronConfig): Promise<void> {
  const client = new OpenClawClient(config.openclawUrl, config.gatewayToken);

  try {
    await client.connect();

    const response = await client.rpc("chat.send", {
      sessionKey: config.sessionKey,
      message: config.message,
      idempotencyKey: randomUUID(),
    });

    if (!response.ok) {
      console.error("Cron trigger failed:", response.error?.message);
    } else {
      console.log("Cron trigger sent successfully");
    }
  } finally {
    client.close();
  }
}

// Example: run directly
// triggerOpenClaw({
//   openclawUrl: "ws://localhost:3200",
//   gatewayToken: "your-token",
//   sessionKey: "cron-daily-report",
//   message: "Generate my daily summary report",
// });
