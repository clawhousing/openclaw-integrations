# TweetClaw X/Twitter Workflow

Use the TweetClaw OpenClaw plugin when a webhook, channel relay, or scheduled task needs a concrete X/Twitter automation path. It can search tweets, search tweet replies, monitor tweets, export followers, upload or download media, run giveaway draws, and draft or post approved tweets and replies through Xquik.

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.

## Install

```bash
openclaw plugins install clawhub:@xquik/tweetclaw
```

This installs TweetClaw from Xquik's verified ClawHub publisher scope. Use `openclaw plugins install npm:@xquik/tweetclaw` as the npm fallback. Inspect the source on [GitHub](https://github.com/Xquik-dev/tweetclaw) or the [ClawHub listing](https://clawhub.ai/plugins/@xquik/tweetclaw) before adding it to an OpenClaw setup.

## Configure

```bash
openclaw config set plugins.entries.tweetclaw.config.apiKey "$XQUIK_API_KEY"
openclaw config set tools.alsoAllow '["explore", "tweetclaw"]'
```

Set `XQUIK_API_KEY` in the process environment before running the command. Keep keys out of prompts, documentation, and shell history.

OpenClaw approval prompts apply before write-like, private, paid, recurring, extraction, monitor, webhook, and account-scoped calls. Keep any channel webhook or cron workflow in draft-and-review mode unless the operator explicitly approves the exact action.

## Example Prompts

Use these prompts from `cron-trigger`, `telegram-webhook`, `slack-webhook`, or a custom channel adapter after the message reaches OpenClaw:

```text
Search recent tweets and replies for "my-product launch", summarize useful feedback, and draft reply options for review before posting.
```

```text
Monitor tweets that mention our release URL, group questions by theme, and create a daily support handoff with source links.
```

```text
Export followers for @example, summarize the audience categories, and prepare a reviewed local report. Do not send DMs without approval.
```

## Common Fits

- Launch monitoring from a scheduled trigger.
- Support intake from Slack or Telegram into public X/Twitter reply drafts.
- Giveaway draw workflows that need transparent selection records.
- Media upload or media download steps for approved social posts.
