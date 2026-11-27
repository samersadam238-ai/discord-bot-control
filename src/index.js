require('dotenv').config();
const express = require('express');
const { BotManager } = require('./bot-manager');

const app = express();
const manager = new BotManager();
const port = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '32kb' }));
app.use((req, res, next) => {
  if (req.path === '/health') return next();
  const expected = process.env.CONTROL_API_KEY;
  const received = req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!expected || received !== expected) return res.status(401).json({ error: 'unauthorized' });
  next();
});

app.get('/health', (_req, res) => res.json({ ok: true }));
app.get('/bots', (_req, res) => res.json({ bots: manager.list() }));

app.post('/bots', async (req, res) => {
  try { res.status(201).json(await manager.register(req.body.id, req.body.token)); }
  catch (error) { res.status(400).json({ error: error.message }); }
});

app.post('/bots/:id/start', async (req, res) => {
  try { res.json(await manager.start(req.params.id)); }
  catch (error) { res.status(400).json({ error: error.message }); }
});

app.post('/bots/:id/stop', async (req, res) => {
  try { res.json(await manager.stop(req.params.id)); }
  catch (error) { res.status(400).json({ error: error.message }); }
});

app.post('/bots/:id/send', async (req, res) => {
  try { res.json(await manager.send(req.params.id, req.body.channelId, req.body.content)); }
  catch (error) { res.status(400).json({ error: error.message }); }
});

app.listen(port, () => console.log(`Discord bot control API listening on :${port}`));
