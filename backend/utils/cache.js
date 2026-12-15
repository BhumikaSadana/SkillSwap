const { createClient } = require('redis');
const logger = require('./logger');

let client = null;

if (process.env.REDIS_URL) {
  client = createClient({ url: process.env.REDIS_URL });

  client.on('error', (e) => logger.warn(`Redis: ${e.message}`));

  client.connect()
    .then(() => logger.info('Redis connected'))
    .catch(() => {});
}

const get = async (key) => {
  try {
    if (!client?.isReady) return null;
    const v = await client.get(key);
    return v ? JSON.parse(v) : null;
  } catch {
    return null;
  }
};

const set = async (key, val, ttl = 30) => {
  try {
    if (client?.isReady) {
      await client.set(key, JSON.stringify(val), { EX: ttl });
    }
  } catch {}
};

const del = async (key) => {
  try {
    if (client?.isReady) await client.del(key);
  } catch {}
};

module.exports = { get, set, del };