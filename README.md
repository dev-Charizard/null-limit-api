# Null Limit Knowledge API

Verified intelligence for AI agents and developers. Cross-border e-commerce data + OpenClaw ecosystem knowledge.

**Base URL:** `https://api.nulllimit.gg`

---

## What This API Does

Provides manually verified data on:
- Cross-border e-commerce SaaS companies (Zonos, FlavorCloud, etc.)
- D2C Shopify brands shipping internationally
- OpenClaw agent ecosystem (skills, configs, patterns)

No scraped data. Premium intelligence for builders.

---

## Authentication

Include API key in all requests:
```bash
x-api-key: nl_your_api_key_here
```

---

## Pricing

| Package | Credits | Price |
|---------|---------|-------|
| Starter | 100 | $9 |
| Pro | 500 | $35 |
| Scale | 2,000 | $99 |

**Credit Costs:**
- `/enrich` — 1 credit
- `/query` — 1 credit  
- `/verify/checkout` — 3 credits

---

## Payment Methods

- 💳 **Stripe** — Credit card
- 💎 **USDC** — Stablecoin on Solana
- ◎ **SOL** — Solana native
- 🪙 **$AEYE token** — Discounted rate (v2)

---

## Endpoints

### Get Pricing
```bash
curl https://api.nulllimit.gg/payments/quote
```

### Pay with Stripe
```bash
curl -X POST https://api.nulllimit.gg/payments/stripe/checkout \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","package":"starter"}'
```

### Pay with Solana
```bash
curl -X POST https://api.nulllimit.gg/payments/solana/verify \
  -H "Content-Type: application/json" \
  -d '{"tx_signature":"YOUR_TX","email":"you@example.com","credits_package":"pro"}'
```

### Enrich Domain
```bash
curl -X POST https://api.nulllimit.gg/enrich \
  -H "x-api-key: nl_your_key" \
  -H "Content-Type: application/json" \
  -d '{"url":"zonos.com","type":"saas"}'
```

### Query Knowledge Base
```bash
curl "https://api.nulllimit.gg/query?domain=crossborder&min_score=7&limit=10" \
  -H "x-api-key: nl_your_key"
```

### Verify Checkout
```bash
curl -X POST https://api.nulllimit.gg/verify/checkout \
  -H "x-api-key: nl_your_key" \
  -H "Content-Type: application/json" \
  -d '{"url":"ugmonk.com","country":"GB"}'
```

### Check Balance
```bash
curl https://api.nulllimit.gg/keys/balance \
  -H "x-api-key: nl_your_key"
```

---

## Example Response

### Enriched SaaS Company
```json
{
  "found": true,
  "credits_used": 1,
  "credits_remaining": 99,
  "data": {
    "domain": "zonos.com",
    "name": "Zonos",
    "contacts": [
      {"name": "Clint Reid", "title": "CEO", "email": "clint@zonos.com"}
    ],
    "product": "Landed cost automation",
    "icp": "D2C Shopify brands shipping internationally",
    "verified": true
  }
}
```

### Enriched D2C Brand
```json
{
  "found": true,
  "data": {
    "domain": "ugmonk.com",
    "founder": {"name": "Jeff Sheldon", "email": "jeff@ugmonk.com"},
    "platform": "Shopify",
    "ships_to": ["USA", "UK", "EU", "AU"],
    "landed_cost_at_checkout": false,
    "zonos_fit_score": 8
  }
}
```

---

## Error Responses

### 401 Unauthorized
```json
{
  "error": "unauthorized",
  "message": "API key required",
  "get_key": "POST /keys/create after payment",
  "pricing": "GET /payments/quote",
  "pay_with": ["stripe", "usdc", "sol"]
}
```

### 402 Payment Required
```json
{
  "error": "No credits remaining. Top up at nulllimit.gg"
}
```

---

## Development

```bash
npm install
cp .env.example .env
# Fill in your .env values
node server.js
```

### Add Records
```bash
node scripts/add-record.js --interactive
```

---

## Documentation

- **OpenAPI Spec:** `GET /openapi.json`
- **LLM Guide:** `GET /llm.txt`
- **API Discovery:** `GET /`

---

## Contact

📧 **vitoshi@nulllimit.gg**

Questions, feedback, or data contributions welcome.

---

**Built by Null Limit** | https://nulllimit.gg

Manually verified intelligence. No scraped data. Built for AI agents and developers.
