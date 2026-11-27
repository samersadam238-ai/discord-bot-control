import 'dotenv/config';
import express from 'express';

const app = express();
const port = Number(process.env.PORT || 3000);
const discordApi = 'https://discord.com/api/v10';

app.use(express.json({ limit: '16kb' }));

const bots = Object.fromEntries(
  Object.entries(process.env)
    .filter(([key, value]) => key.startsWith('DISCORD_BOT_') && key.endsWith('_TOKEN') && value)
    .map(([key, token]) => [key.slice('DISCORD_BOT_'.length, -'_TOKEN'.length).toLowerCase(), token])
);

function requireApiKey(req, res, next) {
  const expected = process.env.CONTROL_API_KEY;
  if (!expected || req.get('x-api-key') !== expected) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  next();
}

function getBot(req, res) {
  const token = bots[req.params.botId.toLowerCase()];
  if (!token) {
    res.status(404).json({ error: 'bot_not_found' });
    return null;
  }
  return token;
}

async function discordRequest(token, path, options = {}) {
  const response = await fetch(`${discordApi}${path}`, {
    ...options,
    headers: {
      authorization: `Bot ${token}`,
      'content-type': 'application/json',
      ...(options.headers || {})
    }
  });
  const text = await response.text();
  let body;
  try { body = text ? JSON.parse(text) : null; } catch { body = { raw: text }; }
  if (!response.ok) {
    const error = new Error('Discord API request failed');
    error.status = response.status;
    error.body = body;
    throw error;
  }
  return body;
}

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/bots', requireApiKey);

app.get('/bots', (_req, res) => {
  res.json({ bots: Object.keys(bots) });
});

app.get('/bots/:botId/status', async (req, res) => {
  const token = getBot(req, res);
  if (!token) return;
  try {
    const user = await discordRequest(token, '/users/@me');
    res.json({ id: user.id, username: user.username, discriminator: user.discriminator });
  } catch (error) {
    res.status(error.status || 502).json({ error: 'discord_request_failed', details: error.body });
  }
});

app.post('/bots/:botId/channels/:channelId/messages', async (req, res) => {
  const token = getBot(req, res);
  if (!token) return;
  const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
  if (!content || content.length > 2000) {
    return res.status(400).json({ error: 'content must be 1-2000 characters' });
  }
  try {
    const message = await discordRequest(token, `/channels/${encodeURIComponent(req.params.channelId)}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content })
    });
    res.status(201).json({ id: message.id, channel_id: message.channel_id, content: message.content });
  } catch (error) {
    res.status(error.status || 502).json({ error: 'discord_request_failed', details: error.body });
  }
});

app.use((_req, res) => res.status(404).json({ error: 'not_found' }));

app.listen(port, () => console.log(`Discord bot control API listening on port ${port}`));
