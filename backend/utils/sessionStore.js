// Session store with optional Redis backend. API is async.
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

const prefix = 'sess:';
const memory = new Map();

exports.get = async (userId) => {
	const key = prefix + String(userId);
	if (useRedis && redisClient) {
		try {
			const v = await redisClient.get(key);
			return v;
		} catch (e) {
			return memory.get(String(userId));
		}
	}
	return memory.get(String(userId));
};

exports.set = async (userId, token) => {
	const key = prefix + String(userId);
	if (useRedis && redisClient) {
		try {
			await redisClient.set(key, token);
			return true;
		} catch (e) {
			memory.set(String(userId), token);
			return true;
		}
	}
	memory.set(String(userId), token);
	return true;
};

exports.clear = async (userId) => {
	const key = prefix + String(userId);
	if (useRedis && redisClient) {
		try {
			await redisClient.del(key);
			return true;
		} catch (e) {
			memory.delete(String(userId));
			return true;
		}
	}
	memory.delete(String(userId));
	return true;
};

exports.has = async (userId) => {
	const v = await exports.get(userId);
	return !!v;
};
