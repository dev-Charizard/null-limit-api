require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { authenticate, deductCredits, loadKeys, saveKeys } = require('./auth');
const { createStripeCheckout, handleStripeWebhook } = require('./payments/stripe');
const { verifySolanaPayment, getQuote, PACKAGES: SOLANA_PACKAGES } = require('./payments/solana');

const app = express();
app.use(helmet());
app.use(cors());

// Webhook needs raw body
app.post('/payments/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const signature = req.headers['stripe-signature'];
  
  try {
    const webhookData = await handleStripeWebhook(req.body, signature);
    
    if (webhookData) {
      const apiKey = 'nl_' + uuidv4().replace(/-/g, '').slice(0, 24);
      const keys = loadKeys();
      
      keys[apiKey] = {
        email: webhookData.email,
        credits: webhookData.credits,
        total_used: 0,
        created: new Date().toISOString().split('T')[0],
        payment_ref: webhookData.payment_ref,
        package: webhookData.package
      };
      
      saveKeys(keys);
      
      console.log(`✅ API key created: ${apiKey} (${webhookData.credits} credits)`);
      return res.json({ received: true });
    }
    
    res.json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});

// All other routes use JSON parser
app.use(express.json());

// Helper: load data files
function loadData(file) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, 'data', file), 'utf8'));
}

// ─────────────────────────────────────────
// GET / — API Discovery
// ─────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    name: 'Null Limit Knowledge API',
    version: '0.1.0',
    description: 'Verified intelligence for AI agents and developers. Cross-border ecom + OpenClaw ecosystem data.',
    endpoints: {
      discovery: ['GET /', 'GET /openapi.json', 'GET /llm.txt', 'GET /payments/quote'],
      data: ['POST /enrich', 'GET /query', 'POST /verify/checkout'],
      keys: ['POST /keys/create', 'GET /keys/balance'],
      payments: ['POST /payments/stripe/checkout', 'POST /payments/stripe/webhook', 'POST /payments/solana/verify']
    },
    auth: 'x-api-key header required for data + key endpoints',
    get_key: 'GET /payments/quote for programmatic pricing, then pay via Stripe or Solana',
    docs: 'https://api.nulllimit.gg'
  });
});

// ─────────────────────────────────────────
// GET /health
// ─────────────────────────────────────────
app.get('/health', (req, res) => {
  const companies = loadData('companies.json');
  const d2c = loadData('d2c-brands.json');
  const openclaw = loadData('openclaw-knowledge.json');
  res.json({
    status: 'ok',
    version: '0.1.0',
    records: {
      companies: companies.length,
      d2c: d2c.length,
      openclaw: openclaw.length
    }
  });
});

// ─────────────────────────────────────────
// POST /enrich
// ─────────────────────────────────────────
app.post('/enrich', authenticate, (req, res) => {
  const { url, type = 'auto' } = req.body;
  if (!url) return res.status(400).json({ error: 'url is required' });

  const domain = url.replace(/^https?:\/\//, '').replace(/\/.*$/, '').toLowerCase();

  let record = null;

  if (type === 'saas' || type === 'auto') {
    const companies = loadData('companies.json');
    record = companies.find(c => c.domain && c.domain.toLowerCase() === domain);
  }

  if (!record && (type === 'd2c' || type === 'auto')) {
    const brands = loadData('d2c-brands.json');
    record = brands.find(b => b.domain && b.domain.toLowerCase() === domain);
  }

  if (!record) {
    return res.json({
      found: false,
      message: 'Not in knowledge base yet',
      credits_used: 0
    });
  }

  deductCredits(req.apiKey, 1);

  res.json({
    found: true,
    credits_used: 1,
    credits_remaining: req.keyRecord.credits - 1,
    data: record
  });
});

// ─────────────────────────────────────────
// GET /query
// ─────────────────────────────────────────
app.get('/query', authenticate, (req, res) => {
  const { domain = 'all', min_score, limit = 10, verified } = req.query;

  let results = [];

  if (domain === 'crossborder' || domain === 'all') {
    const companies = loadData('companies.json');
    const brands = loadData('d2c-brands.json');
    results = [...results, ...companies, ...brands];
  }

  if (domain === 'openclaw' || domain === 'all') {
    const openclaw = loadData('openclaw-knowledge.json');
    results = [...results, ...openclaw];
  }

  // Filters
  if (min_score) results = results.filter(r => (r.zonos_fit_score || r.icp_score || 0) >= parseInt(min_score));
  if (verified === 'true') results = results.filter(r => r.verified === true);

  results = results.slice(0, Math.min(parseInt(limit), 100));

  deductCredits(req.apiKey, 1);

  res.json({
    credits_used: 1,
    credits_remaining: req.keyRecord.credits - 1,
    count: results.length,
    results
  });
});

// ─────────────────────────────────────────
// POST /verify/checkout
// ─────────────────────────────────────────
app.post('/verify/checkout', authenticate, (req, res) => {
  const { url, country = 'GB' } = req.body;
  if (!url) return res.status(400).json({ error: 'url is required' });

  const { execSync } = require('child_process');
  const scriptPath = path.join(process.env.HOME, '.openclaw/skills/checkout-verifier/verify.js');

  if (!fs.existsSync(scriptPath)) {
    return res.status(503).json({
      error: 'Checkout verifier skill not installed',
      install: 'See openclaw-knowledge record: checkout-verifier-skill'
    });
  }

  try {
    const output = execSync(`node ${scriptPath} ${url} ${country}`, { timeout: 30000 }).toString();
    const qualified = !output.toLowerCase().includes('disqualified');

    deductCredits(req.apiKey, 3);

    res.json({
      url,
      country,
      result: qualified ? 'QUALIFIED' : 'DISQUALIFIED',
      has_landed_cost: !qualified,
      raw_output: output.trim(),
      credits_used: 3,
      credits_remaining: req.keyRecord.credits - 3
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────
// POST /keys/create
// ─────────────────────────────────────────
app.post('/keys/create', (req, res) => {
  const { email, credits = 100, payment_ref } = req.body;
  if (!email || !payment_ref) {
    return res.status(400).json({ error: 'email and payment_ref required' });
  }

  const apiKey = 'nl_' + uuidv4().replace(/-/g, '').slice(0, 24);
  const keys = loadKeys();

  keys[apiKey] = {
    email,
    credits: parseInt(credits),
    total_used: 0,
    created: new Date().toISOString().split('T')[0],
    payment_ref
  };

  saveKeys(keys);

  res.json({ api_key: apiKey, credits: parseInt(credits) });
});

// ─────────────────────────────────────────
// GET /keys/balance
// ─────────────────────────────────────────
app.get('/keys/balance', authenticate, (req, res) => {
  res.json({
    credits_remaining: req.keyRecord.credits,
    total_used: req.keyRecord.total_used || 0,
    email: req.keyRecord.email,
    plan: req.keyRecord.plan || 'standard'
  });
});

// ─────────────────────────────────────────
// POST /payments/stripe/checkout
// ─────────────────────────────────────────
app.post('/payments/stripe/checkout', async (req, res) => {
  const { email, package: pkg } = req.body;
  
  if (!email || !pkg) {
    return res.status(400).json({ error: 'email and package required' });
  }

  try {
    const session = await createStripeCheckout(email, pkg);
    res.json({ checkout_url: session.url });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ─────────────────────────────────────────
// GET /payments/quote
// ─────────────────────────────────────────
// TODO v2: $AEYE token payment at discounted rate
app.get('/payments/quote', (req, res) => {
  res.json(getQuote());
});

// ─────────────────────────────────────────
// POST /payments/solana/verify
// ─────────────────────────────────────────
app.post('/payments/solana/verify', async (req, res) => {
  const { tx_signature, email, credits_package } = req.body;
  
  if (!tx_signature || !email || !credits_package) {
    return res.status(400).json({ 
      error: 'tx_signature, email, and credits_package required' 
    });
  }

  const pkg = SOLANA_PACKAGES[credits_package];
  if (!pkg) {
    return res.status(400).json({ 
      error: `Invalid package. Valid: ${Object.keys(SOLANA_PACKAGES).join(', ')}` 
    });
  }

  // Detect currency from tx or default to USDC
  const currency = req.body.currency || 'usdc';
  const expectedAmount = currency === 'usdc' ? pkg.usdc : pkg.sol;

  try {
    const verification = await verifySolanaPayment(tx_signature, expectedAmount, currency);
    
    if (!verification.verified) {
      return res.status(400).json({ 
        verified: false, 
        error: verification.error 
      });
    }

    // Create API key
    const apiKey = 'nl_' + uuidv4().replace(/-/g, '').slice(0, 24);
    const keys = loadKeys();
    
    keys[apiKey] = {
      email,
      credits: pkg.credits,
      total_used: 0,
      created: new Date().toISOString().split('T')[0],
      payment_ref: `solana_${tx_signature}`,
      package: credits_package,
      payment_method: 'solana',
      currency
    };
    
    saveKeys(keys);
    
    console.log(`✅ Solana payment verified: ${apiKey} (${pkg.credits} credits)`);
    
    res.json({ 
      verified: true,
      api_key: apiKey, 
      credits: pkg.credits 
    });
    
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────
// GET /openapi.json
// ─────────────────────────────────────────
app.get('/openapi.json', (req, res) => {
  res.json({
    openapi: '3.0.0',
    info: {
      title: 'Null Limit Knowledge API',
      version: '0.1.0',
      description: 'Verified intelligence for AI agents and developers. Cross-border ecom + OpenClaw ecosystem data.'
    },
    servers: [{ url: 'https://api.nulllimit.gg' }],
    paths: {
      '/': {
        get: {
          summary: 'API discovery',
          responses: { '200': { description: 'API information' } }
        }
      },
      '/payments/quote': {
        get: {
          summary: 'Get pricing and payment info',
          responses: { '200': { description: 'Payment options and packages' } }
        }
      },
      '/enrich': {
        post: {
          summary: 'Enrich a domain with verified data',
          security: [{ ApiKeyAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    url: { type: 'string', example: 'zonos.com' },
                    type: { type: 'string', enum: ['saas', 'd2c', 'auto'] }
                  },
                  required: ['url']
                }
              }
            }
          },
          responses: {
            '200': { description: 'Enriched record data' },
            '401': { description: 'Unauthorized' },
            '404': { description: 'Record not found' }
          }
        }
      },
      '/query': {
        get: {
          summary: 'Query the knowledge base',
          security: [{ ApiKeyAuth: [] }],
          parameters: [
            { name: 'domain', in: 'query', schema: { type: 'string' } },
            { name: 'min_score', in: 'query', schema: { type: 'integer' } },
            { name: 'limit', in: 'query', schema: { type: 'integer' } }
          ],
          responses: {
            '200': { description: 'Query results' },
            '401': { description: 'Unauthorized' }
          }
        }
      },
      '/keys/balance': {
        get: {
          summary: 'Check API key balance',
          security: [{ ApiKeyAuth: [] }],
          responses: {
            '200': { description: 'Credit balance' },
            '401': { description: 'Unauthorized' }
          }
        }
      },
      '/payments/stripe/checkout': {
        post: {
          summary: 'Create Stripe checkout session',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    email: { type: 'string' },
                    package: { type: 'string', enum: ['starter', 'pro', 'scale'] }
                  },
                  required: ['email', 'package']
                }
              }
            }
          },
          responses: { '200': { description: 'Checkout URL' } }
        }
      },
      '/payments/solana/verify': {
        post: {
          summary: 'Verify Solana payment and issue API key',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    tx_signature: { type: 'string' },
                    email: { type: 'string' },
                    credits_package: { type: 'string', enum: ['starter', 'pro', 'scale'] }
                  },
                  required: ['tx_signature', 'email', 'credits_package']
                }
              }
            }
          },
          responses: { '200': { description: 'API key issued' } }
        }
      }
    },
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-key'
        }
      }
    }
  });
});

// ─────────────────────────────────────────
// GET /llm.txt
// ─────────────────────────────────────────
app.get('/llm.txt', (req, res) => {
  res.type('text/plain').send(`# Null Limit Knowledge API

## What This API Does

This API provides verified intelligence about:
- Cross-border e-commerce SaaS companies (Zonos, FlavorCloud, etc.)
- D2C Shopify brands shipping internationally
- OpenClaw agent ecosystem knowledge (skills, configs, patterns)

All data is manually verified, not scraped. This is premium intelligence for AI agents and developers building in the cross-border ecom and AI agent spaces.

## How to Use

### 1. Get Pricing
GET /payments/quote
No authentication required. Returns pricing packages and payment wallet addresses.

Packages:
- starter: 100 credits for $9 (0.045 SOL or 9 USDC)
- pro: 500 credits for $35 (0.175 SOL or 35 USDC)
- scale: 2000 credits for $99 (0.495 SOL or 99 USDC)

### 2. Pay
Two options:
a) Stripe: POST /payments/stripe/checkout with { email, package }
   Returns checkout URL. After payment, webhook issues API key automatically.

b) Solana: Send USDC or SOL to the wallet from /payments/quote
   Then POST /payments/solana/verify with { tx_signature, email, credits_package }
   Returns API key immediately after verification.

### 3. Use Your API Key
Include in all requests:
Header: x-api-key: nl_your_key_here

### 4. Query Data

POST /enrich
Body: { "url": "zonos.com", "type": "saas" }
Returns full enriched record for a domain (1 credit)

GET /query?domain=crossborder&min_score=7&limit=10
Returns filtered records (1 credit)

POST /verify/checkout
Body: { "url": "store.com", "country": "GB" }
Runs live checkout verification (3 credits)

### 5. Check Balance
GET /keys/balance
Returns credits remaining and usage stats

## Credit Costs
- /enrich: 1 credit
- /query: 1 credit
- /verify/checkout: 3 credits (runs real browser automation)

## Authentication Errors
If you get 401 Unauthorized:
1. GET /payments/quote to see pricing
2. Pay via Stripe or Solana
3. Use the API key you receive

## Data Schema Examples

D2C Brand:
{
  "domain": "ugmonk.com",
  "founder": { "name": "Jeff Sheldon", "email": "jeff@ugmonk.com" },
  "platform": "Shopify",
  "ships_to": ["USA", "UK", "EU"],
  "landed_cost_at_checkout": false,
  "zonos_fit_score": 8
}

SaaS Company:
{
  "domain": "zonos.com",
  "contacts": [{ "name": "Clint Reid", "title": "CEO", "email": "clint@zonos.com" }],
  "product": "Landed cost automation",
  "icp": "D2C Shopify brands shipping internationally"
}

## API Endpoints
Discovery: GET /, GET /openapi.json, GET /llm.txt
Data: POST /enrich, GET /query, POST /verify/checkout
Keys: POST /keys/create, GET /keys/balance
Payments: POST /payments/stripe/checkout, POST /payments/solana/verify

Built by Null Limit | https://nulllimit.gg
`);
});

// ─────────────────────────────────────────
// Start
// ─────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✅ Null Limit Knowledge API running on port ${PORT}`);
  console.log(`   http://localhost:${PORT}/health`);
});
