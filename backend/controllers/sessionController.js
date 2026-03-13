const store = require('../utils/singleSessionStore');

exports.claim = async (req, res) => {
  const { clientId } = req.body || {};
  if (!clientId) return res.status(400).json({ success: false, error: 'clientId required' });

  const active = await store.get();
  if (!active) {
    await store.set(clientId, { ua: req.headers['user-agent'] });
    return res.json({ success: true, claimed: true });
  }

  if (String(active.clientId) === String(clientId)) {
    // already claimed by this client, refresh timestamp
    await store.ping(clientId);
    return res.json({ success: true, claimed: true });
  }

  // someone else has it
  return res.status(409).json({ success: false, error: 'App already open elsewhere' });
};

exports.release = async (req, res) => {
  const { clientId } = req.body || {};
  if (!clientId) return res.status(400).json({ success: false, error: 'clientId required' });
  await store.clear(clientId);
  return res.json({ success: true, released: true });
};

exports.ping = async (req, res) => {
  const { clientId } = req.body || {};
  if (!clientId) return res.status(400).json({ success: false, error: 'clientId required' });
  const ok = await store.ping(clientId);
  if (!ok) return res.status(409).json({ success: false, error: 'Not owner' });
  return res.json({ success: true });
};
