# Discord Bot Control

A small, security-conscious starter API for controlling one or more Discord bots.

## Features

- Manage multiple bot identities from environment variables
- Check bot identity/status through Discord's REST API
- Send messages to channels
- Protect control endpoints with an API key
- Keep bot tokens out of source control

## Quick start

Requirements: Node.js 20+

```bash
cp .env.example .env
# Fill in CONTROL_API_KEY and at least one DISCORD_BOT_*_TOKEN
npm install
npm start
```

The server listens on `http://localhost:3000` by default.

### Configure bots

Add variables using the pattern below. The name between `DISCORD_BOT_` and `_TOKEN` becomes the bot ID used by the API:

```env
DISCORD_BOT_MAIN_TOKEN=your-discord-bot-token
DISCORD_BOT_MODERATION_TOKEN=another-token
```

### API examples

```bash
curl http://localhost:3000/health
curl -H "x-api-key: change-me" http://localhost:3000/bots
curl -H "x-api-key: change-me" http://localhost:3000/bots/main/status
curl -X POST http://localhost:3000/bots/main/channels/123456789012345678/messages \
  -H "content-type: application/json" \
  -H "x-api-key: change-me" \
  -d '{"content":"Hello from the control API"}'
```

Create the Discord application/bot and invite it with only the permissions it needs. For production, put this API behind HTTPS, use a real identity provider instead of a shared API key, add rate limiting, and restrict allowed channel IDs.

## Important safety notes

- Never commit `.env` or bot tokens.
- Treat control access as equivalent to bot access.
- Validate and audit every action before exposing this beyond localhost.

## License

MIT
