const fs = require('fs');
const path = require('path');

const keysPath = path.join(__dirname, 'data/api-keys.json');

function loadKeys() {
  return JSON.parse(fs.readFileSync(keysPath, 'utf8'));
}

function saveKeys(keys) {
  fs.writeFileSync(keysPath, JSON.stringify(keys, null, 2));
}

function authenticate(req, res, next) {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey) {
    return res.status(401).json({ 
      error: 'unauthorized',
      message: 'API key required',
      get_key: 'POST /keys/create after payment',
      pricing: 'GET /payments/quote',
      pay_with: ['stripe', 'usdc', 'sol']
    });
  }

  const keys = loadKeys();
  const record = keys[apiKey];

  if (!record) {
    return res.status(401).json({ 
      error: 'unauthorized',
      message: 'Invalid API key',
      get_key: 'POST /keys/create after payment',
      pricing: 'GET /payments/quote',
      pay_with: ['stripe', 'usdc', 'sol']
    });
  }

  if (record.credits <= 0) {
    return res.status(402).json({ error: 'No credits remaining. Top up at nulllimit.gg' });
  }

  req.apiKey = apiKey;
  req.keyRecord = record;
  next();
}

function deductCredits(apiKey, amount) {
  const keys = loadKeys();
  if (keys[apiKey]) {
    keys[apiKey].credits = Math.max(0, keys[apiKey].credits - amount);
    keys[apiKey].total_used = (keys[apiKey].total_used || 0) + amount;
    saveKeys(keys);
  }
}

module.exports = { authenticate, deductCredits, loadKeys, saveKeys };
