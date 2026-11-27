const { Client, GatewayIntentBits } = require('discord.js');

class BotManager {
  constructor() {
    this.bots = new Map();
  }

  list() {
    return [...this.bots.values()].map(({ token, ...publicBot }) => publicBot);
  }

  async register(id, token) {
    if (!id || !token) throw new Error('id and token are required');
    if (this.bots.has(id)) throw new Error('bot id already exists');
    this.bots.set(id, { id, token, status: 'registered', user: null, client: null });
    return this.getPublic(id);
  }

  getPublic(id) {
    const bot = this.bots.get(id);
    if (!bot) return null;
    const { token, client, ...publicBot } = bot;
    return publicBot;
  }

  async start(id) {
    const bot = this.bots.get(id);
    if (!bot) throw new Error('bot not found');
    if (bot.client) return this.getPublic(id);
    const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
    bot.status = 'starting';
    bot.client = client;
    client.once('ready', () => {
      bot.status = 'online';
      bot.user = { id: client.user.id, tag: client.user.tag };
    });
    client.on('error', (error) => {
      bot.status = 'error';
      console.error(`[${id}] Discord error`, error);
    });
    await client.login(bot.token);
    return this.getPublic(id);
  }

  async stop(id) {
    const bot = this.bots.get(id);
    if (!bot) throw new Error('bot not found');
    if (bot.client) {
      bot.client.destroy();
      bot.client = null;
      bot.status = 'stopped';
      bot.user = null;
    }
    return this.getPublic(id);
  }

  async send(id, channelId, content) {
    const bot = this.bots.get(id);
    if (!bot || !bot.client) throw new Error('bot is not running');
    if (!channelId || !content) throw new Error('channelId and content are required');
    const channel = await bot.client.channels.fetch(channelId);
    if (!channel || !channel.isTextBased()) throw new Error('channel is not text-based');
    const message = await channel.send({ content });
    return { id: message.id, channelId: message.channelId };
  }
}

module.exports = { BotManager };
