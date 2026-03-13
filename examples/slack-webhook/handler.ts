/**
 * Slack Events API Webhook Handler
 *
 * Handles Slack event subscriptions including URL verification,
 * message events, and app mentions. Verifies request signatures.
 */

import { createHmac, timingSafeEqual } from "crypto";

interface SlackEvent {
  type: string;
  // URL verification challenge
  challenge?: string;
  // Event callback
  event?: {
    type: string;
    text?: string;
    user?: string;
    channel?: string;
    ts?: string;
  };
  token?: string;
  team_id?: string;
  event_id?: string;
}

/**
 * Verify that the request comes from Slack using the signing secret.
 */
export function verifySlackSignature(
  signingSecret: string,
  headers: { "x-slack-signature"?: string; "x-slack-request-timestamp"?: string },
  body: string
): boolean {
  const timestamp = headers["x-slack-request-timestamp"];
  const signature = headers["x-slack-signature"];

  if (!timestamp || !signature) return false;

  // Reject requests older than 5 minutes (replay protection)
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - Number(timestamp)) > 300) return false;

  const sigBasestring = `v0:${timestamp}:${body}`;
  const mySignature =
    "v0=" + createHmac("sha256", signingSecret).update(sigBasestring).digest("hex");

  return timingSafeEqual(
    Buffer.from(mySignature),
    Buffer.from(signature)
  );
}

/**
 * Handle a Slack event payload.
 * Returns the response body to send back to Slack.
 */
export function handleSlackEvent(event: SlackEvent): {
  status: number;
  body: unknown;
  message?: { channel: string; text: string; user: string };
} {
  // URL verification (Slack sends this when you first set up the webhook)
  if (event.type === "url_verification") {
    return { status: 200, body: { challenge: event.challenge } };
  }

  // Event callback
  if (event.type === "event_callback" && event.event) {
    const e = event.event;

    // Direct messages or app mentions
    if (
      (e.type === "message" || e.type === "app_mention") &&
      e.text &&
      e.channel &&
      e.user
    ) {
      return {
        status: 200,
        body: { ok: true },
        message: { channel: e.channel, text: e.text, user: e.user },
      };
    }
  }

  return { status: 200, body: { ok: true } };
}

/**
 * Send a message back to Slack.
 */
export async function sendSlackMessage(
  botToken: string,
  channel: string,
  text: string
) {
  await fetch("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${botToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ channel, text }),
  });
}
