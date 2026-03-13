// Single-app session store with optional Redis backend. Async API.
let redisClient = null;
let useRedis = false;
try {
  const redis = require('redis');
  if (process.env.REDIS_URL) {
    redisClient = redis.createClient({ url: process.env.REDIS_URL });
    redisClient.connect().catch(() => {});
    useRedis = true;
  }
} catch (e) {
  // redis not installed — fall back to in-memory
}

const KEY = 'single_app_claim';
const STALE_MS = 60 * 1000; // 60 seconds
let memory = null;

const nowObj = (clientId, info) => ({ clientId: String(clientId), timestamp: Date.now(), ...info });

exports.get = async () => {
  if (useRedis && redisClient) {
    try {
      const raw = await redisClient.get(KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (Date.now() - obj.timestamp > STALE_MS) {
        await redisClient.del(KEY);
        return null;
      }
      return obj;
    } catch (e) {
      // fall back
    }
  }
  if (!memory) return null;
  if (Date.now() - memory.timestamp > STALE_MS) {
    memory = null;
    return null;
  }
  return memory;
};

exports.set = async (clientId, info = {}) => {
  const obj = nowObj(clientId, info);
  if (useRedis && redisClient) {
    try {
      await redisClient.set(KEY, JSON.stringify(obj));
      return obj;
    } catch (e) {
      memory = obj;
      return obj;
    }
  }
  memory = obj;
  return obj;
};

exports.clear = async (clientId) => {
  if (useRedis && redisClient) {
    try {
      const raw = await redisClient.get(KEY);
      if (!raw) return;
      const obj = JSON.parse(raw);
      if (!clientId || String(obj.clientId) === String(clientId)) {
        await redisClient.del(KEY);
      }
      return;
    } catch (e) {
      // fall through
    }
  }
  if (!clientId || (memory && String(memory.clientId) === String(clientId))) memory = null;
};

exports.ping = async (clientId) => {
  if (useRedis && redisClient) {
    try {
      const raw = await redisClient.get(KEY);
      if (!raw) return false;
      const obj = JSON.parse(raw);
      if (String(obj.clientId) !== String(clientId)) return false;
      obj.timestamp = Date.now();
      await redisClient.set(KEY, JSON.stringify(obj));
      return true;
    } catch (e) {
      // fall through
    }
  }
  if (!memory) return false;
  if (String(memory.clientId) !== String(clientId)) return false;
  memory.timestamp = Date.now();
  return true;
};
