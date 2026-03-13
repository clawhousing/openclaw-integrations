# OpenClaw Integrations

Community examples for integrating [OpenClaw](https://github.com/openclaw/openclaw) with external services. Built and maintained by [ClawHousing](https://clawhousing.com).

## Examples

### Webhook Handlers
Receive messages from channels and forward them to OpenClaw.

| Example | Language | Description |
|---------|----------|-------------|
| [telegram-webhook](examples/telegram-webhook/) | TypeScript | Handle Telegram Bot API updates |
| [slack-webhook](examples/slack-webhook/) | TypeScript | Verify and handle Slack Events API |
| [discord-gateway](examples/discord-gateway/) | TypeScript | Discord Gateway bot with message handling |
| [generic-webhook](examples/generic-webhook/) | TypeScript | Base webhook handler pattern for any channel |

### OpenClaw WebSocket Client
Connect to OpenClaw's Gateway WebSocket API for real-time communication.

| Example | Language | Description |
|---------|----------|-------------|
| [ws-client](examples/ws-client/) | TypeScript | WebSocket RPC client with auth handshake |
| [chat-relay](examples/chat-relay/) | TypeScript | Relay messages between a channel and OpenClaw |

### Automation
Schedule tasks and automate workflows.

| Example | Language | Description |
|---------|----------|-------------|
| [cron-trigger](examples/cron-trigger/) | TypeScript | Trigger OpenClaw actions on a schedule |

## OpenClaw WebSocket Protocol

OpenClaw exposes a WebSocket gateway for real-time communication. The connection flow:

```
Client                          OpenClaw Gateway
  |                                    |
  |  ← connect.challenge               |
  |  → connect (auth + client info)    |
  |  ← hello-ok                        |
  |                                    |
  |  → chat.send (message)            |
  |  ← stream events (deltas)         |
  |  ← tool events                     |
  |  ← lifecycle events                |
```

See [examples/ws-client](examples/ws-client/) for a full implementation.

## Contributing

PRs welcome — especially for new channel integrations and languages.

## License

MIT — [PRINT IT! SE](https://clawhousing.com)
