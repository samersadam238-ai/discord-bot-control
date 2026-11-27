# Discord Bot Control

A small Express API for controlling multiple Discord bots with `discord.js`.

## Features

- Start and stop configured bots
- Inspect bot connection status
- Send messages to channels
- Bearer-token API authentication
- In-memory bot registry for a simple starting point

> Never commit Discord tokens. For production, store tokens in a secret manager and add persistent storage, role-based access control, rate limiting, and audit logging.

## Quick start

```bash
npm install
cp .env.example .env
# Set CONTROL_API_KEY in .env
npm start
```

The API listens on `PORT` (default `3000`).

## API examples

```bash
# List bots
curl -H "Authorization: Bearer $CONTROL_API_KEY" http://localhost:3000/bots

# Register a bot (token is kept only in memory in this starter)
curl -X POST http://localhost:3000/bots \\
  -H "Authorization: Bearer $CONTROL_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"id":"main","token":"DISCORD_BOT_TOKEN"}'

# Start / stop
curl -X POST -H "Authorization: Bearer $CONTROL_API_KEY" http://localhost:3000/bots/main/start
curl -X POST -H "Authorization: Bearer $CONTROL_API_KEY" http://localhost:3000/bots/main/stop

# Send a message
curl -X POST http://localhost:3000/bots/main/send \\
  -H "Authorization: Bearer $CONTROL_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"channelId":"123456789012345678","content":"Hello from the control API"}'
```

Use Discord Developer Portal to create bots and enable the required intents. Only grant the permissions each bot actually needs.