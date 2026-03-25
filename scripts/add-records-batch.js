#!/usr/bin/env node
/**
 * Null Limit — Batch Record Adder
 * Run: node ~/null-limit/api/scripts/add-records-batch.js
 * Adds all new records from March 24 2026 build session
 */

const fs = require('fs');
const path = require('path');

const DATA = path.join(process.env.HOME, 'null-limit', 'api', 'data');

function load(file) {
  return JSON.parse(fs.readFileSync(path.join(DATA, file), 'utf8'));
}
function save(file, data) {
  fs.writeFileSync(path.join(DATA, file), JSON.stringify(data, null, 2));
}
function addIfNew(arr, record, label) {
  if (arr.find(r => r.id === record.id)) {
    console.log(`  ⚠️  Skip — "${record.id}" already exists`);
    return false;
  }
  arr.push(record);
  console.log(`  ✅ Added "${record.id}"`);
  return true;
}

const d2c = load('d2c-brands.json');
const openclaw = load('openclaw-knowledge.json');

console.log('\n┌─────────────────────────────────────────────┐');
console.log('│  Null Limit — Batch Record Import            │');
console.log('│  March 24 2026 Build Session                 │');
console.log('└─────────────────────────────────────────────┘\n');

// ── D2C: Cuts Clothing ────────────────────────────────
console.log('D2C Brands:');
addIfNew(d2c, {
  id: 'cuts-clothing',
  domain: 'cutsclothing.com',
  name: 'Cuts Clothing',
  founder: { name: 'Steven Borrelli', email: 'steven@cutsclothing.com' },
  platform: 'Shopify',
  category: 'mens-apparel',
  ships_to: ['USA', 'Canada', 'UK', 'Australia', 'EU'],
  ships_globally: true,
  revenue_estimate: '$10M-$30M/yr',
  aov: '$80-$150',
  team_size: '50-100',
  funding: 'Funded (Series A)',
  landed_cost_at_checkout: false,
  zonos_fit_score: 9,
  pain_point: 'Premium mens apparel, high AOV — customers hit surprise duties on $80-150 orders internationally. No landed cost tool detected.',
  pitch_angle: 'Your $100+ shirts become $130+ after surprise duties in UK/EU. Zonos shows final cost at checkout — clients see 25-40% lift in international conversion.',
  checkout_verified: false,
  checkout_verified_date: null,
  verification_method: 'manual-research — needs live checkout test',
  tech_stack: ['Shopify', 'Klaviyo', 'Attentive'],
  notes: 'Founded 2016 by Steven Borrelli. For the Sport of Business positioning. Competitor Tommy John raised $20M Oct 2025. Strong international demand.',
  verified: false,
  created_date: '2026-03-24',
  source: 'web-research',
});
save('d2c-brands.json', d2c);

// ── OPENCLAW: 3 new records ───────────────────────────
console.log('\nOpenClaw Knowledge:');

addIfNew(openclaw, {
  id: 'openclaw-bot-full-setup',
  title: 'OpenClaw AI Agent Full Setup Guide (Mewtwo Pattern)',
  category: 'config',
  subcategory: 'installation',
  description: 'Complete verified setup for a production-grade OpenClaw AI agent on M1 MacBook Air. Covers install, Telegram, model fallback chain, security, Docker sandbox, skills.',
  hardware: 'MacBook Air M1 2020, 8GB RAM',
  os: 'macOS Tahoe 26.3',
  node_version: 'v22.22.1 via nvm — always run: nvm use 22',
  openclaw_version: 'v2026.3.13',
  steps: [
    'nvm use 22',
    'npm install -g @openclaw/cli',
    'openclaw configure — set Anthropic API key, model: anthropic/claude-sonnet-4-6',
    'openclaw configure --section web — set Perplexity API key',
    'Connect Telegram: openclaw gateway start, enter pairing code',
    'Install Docker Desktop v29.2.1 for sandbox mode',
    'Set sandbox.mode to { mode: "all" } in openclaw.json',
    'Set groupPolicy: allowlist, allowFrom: [your_telegram_user_id]',
    'Install skills: npx clawhub install gh himalaya n8n summarize session-memory command-logger',
    'openclaw doctor to verify',
  ],
  model_fallback_chain: [
    'anthropic/claude-sonnet-4-6 (primary)',
    'deepseek/deepseek-chat (fallback 1 — wire via openclaw configure --section auth)',
    'google/gemini-2.0-flash (fallback 2 — add baseUrl to models.providers.google)',
  ],
  critical_config_fixes: [
    'models.providers.google needs baseUrl in models.providers NOT auth.profiles',
    'sandbox.mode must be { mode: "all" } not ["all"]',
    'models.providers.deepseek must be nested under models key not root',
    'NEVER edit openclaw.json with nano — use node scripts only',
    'Validate: node -e "JSON.parse(require(\'fs\').readFileSync(process.env.HOME+\'/.openclaw/openclaw.json\',\'utf8\')); console.log(\'valid\')"',
  ],
  common_errors: [
    'JSON5 invalid character — smart quotes from nano. Fix with node script to replace unicode quotes',
    'auth.profiles.google:default.baseUrl Unrecognized key — move baseUrl to models.providers.google',
    'MODULE_NOT_FOUND for playwright — install locally in skill folder not globally',
  ],
  key_commands: [
    'openclaw gateway restart',
    'openclaw status --all',
    'openclaw doctor',
    'openclaw logs --follow',
    'openclaw configure --section auth',
  ],
  billing_tip: 'Enable Anthropic auto-reload: console.anthropic.com → Billing → $20 reload at $5 balance',
  telegram_tip: 'Keep prompts under ~500 chars — long prompts cause errors. Break into chunks.',
  skills_recommended: ['clawhub', 'coding-agent', 'gh', 'himalaya', 'n8n', 'summarize', 'session-memory', 'command-logger'],
  built_date: '2026-03-23',
  built_by: 'dev-Charizard',
  verified: true,
  source: 'live build session',
});

addIfNew(openclaw, {
  id: 'null-limit-api-build',
  title: 'Null Limit Knowledge API — Full Build Pattern',
  category: 'pattern',
  subcategory: 'api-development',
  description: 'Complete pattern for a pay-per-call Knowledge API: Node.js/Express, Stripe, Solana USDC/SOL, API key credits, Playwright checkout verification, JSON knowledge base.',
  stack: ['Node.js 22', 'Express', 'Stripe SDK', '@solana/web3.js', 'Playwright', 'uuid'],
  location: '~/null-limit/api/',
  endpoints: [
    'GET /health — no auth, record counts',
    'POST /enrich — 1 credit, domain lookup',
    'GET /query — 1 credit, filter by domain/score',
    'POST /verify/checkout — 3 credits, live Playwright test',
    'POST /keys/create — free, create key after payment',
    'GET /keys/balance — free, credits remaining',
    'POST /payments/stripe/checkout — Stripe URL',
    'POST /payments/stripe/webhook — payment.completed handler',
    'POST /payments/solana/verify — USDC/SOL verify + key',
    'GET /payments/quote — free, agent pricing discovery',
    'GET /openapi.json — OpenAPI 3.0 spec',
    'GET /llm.txt — plain text for LLMs',
  ],
  payment_model: {
    stripe: { starter: '$9/100cr', pro: '$35/500cr', scale: '$99/2000cr' },
    usdc: { starter: '9 USDC', pro: '35 USDC', scale: '99 USDC' },
    sol: { starter: '0.045 SOL', pro: '0.175 SOL', scale: '0.495 SOL' },
    aeye_token: 'discounted rate — v2',
  },
  auth_pattern: 'x-api-key header → api-keys.json lookup → deduct credits → 402 if zero',
  stripe_price_ids: {
    starter: 'price_1TEQNXLwVC7zarkZmaZHZZca',
    pro: 'price_1TEQQLLwVC7zarkZ1Jso5sWK',
    scale: 'price_1TEQRcLwVC7zarkZ7t2upmMgT',
  },
  solana_config: {
    usdc_mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    aeye_mint: 'B2SCBvBNq3TEz2JNK4uuo731qZKW5UDUYGJ7hSqRpump',
    rpc: 'https://api.mainnet-beta.solana.com',
  },
  agent_native_features: [
    'GET /payments/quote returns wallet + prices for autonomous agents',
    'Agents pay USDC/SOL and get key without human',
    'x402 protocol planned for v2',
    '401 response includes get_key instructions',
  ],
  knowledge_base_files: ['companies.json', 'd2c-brands.json', 'openclaw-knowledge.json', 'api-keys.json'],
  deployment: 'Vercel — api.nulllimit.gg',
  github_repo: 'dev-Charizard/null-limit-api',
  built_date: '2026-03-24',
  built_by: 'dev-Charizard',
  verified: true,
  source: 'live build session',
});

addIfNew(openclaw, {
  id: 'nulllimit-gg-website',
  title: 'nulllimit.gg Website — Design System & Build Pattern',
  category: 'pattern',
  subcategory: 'web-development',
  description: 'Design system for nulllimit.gg. Dark brutalist aesthetic, JetBrains Mono + Syne, custom cursor, grain overlay, scanlines, scroll reveal. Vercel + GitHub auto-deploy.',
  domain: 'nulllimit.gg',
  repo: 'github.com/dev-Charizard/nulllimit-gg',
  deployment: 'Vercel auto-deploy on push to main',
  pages: ['index.html (/)', 'leads.html (/leads)', 'agents.html (/agents)', 'work.html (/work)', 'api.html (/api)'],
  design_system: {
    fonts: ['JetBrains Mono (mono, nav, code)', 'Syne (headings, display)'],
    colors: { black: '#090909', g900: '#111111', g800: '#1a1a1a', g700: '#242424', g600: '#333333', g400: '#666666', g200: '#aaaaaa', white: '#f5f5f0' },
    effects: [
      'grain overlay — SVG fractalNoise, opacity 0.35',
      'scanlines — repeating-linear-gradient 4px',
      'custom cursor — 6px dot + 32px lagging ring at 0.12 lerp',
      'ring expands to 48px on hover over links/buttons',
      'scroll reveal — IntersectionObserver threshold 0.15',
    ],
  },
  nav_links: ['About', 'Projects', 'Leads', 'Agents', 'API', 'Contact'],
  vercel_config: 'vercel.json with cleanUrls: true',
  cursor_fix_note: 'Cursor JS must be copied to EVERY page — not just index.html',
  built_date: '2026-03-01',
  built_by: 'dev-Charizard',
  verified: true,
  source: 'live build session',
});

save('openclaw-knowledge.json', openclaw);

// ── SUMMARY ───────────────────────────────────────────
const companies = load('companies.json');
console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('DONE');
console.log(`  companies.json:          ${companies.length} records`);
console.log(`  d2c-brands.json:         ${d2c.length} records`);
console.log(`  openclaw-knowledge.json: ${openclaw.length} records`);
console.log(`  TOTAL:                   ${companies.length + d2c.length + openclaw.length} records`);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
