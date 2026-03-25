#!/usr/bin/env node
/**
 * Null Limit — Knowledge Base Contribution Tool
 * Usage: node add-record.js --type d2c --interactive
 *        node add-record.js --type company --interactive
 *        node add-record.js --type openclaw --interactive
 */

const readline = require('readline');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const FILES = {
  d2c: path.join(DATA_DIR, 'd2c-brands.json'),
  company: path.join(DATA_DIR, 'companies.json'),
  openclaw: path.join(DATA_DIR, 'openclaw-knowledge.json'),
};

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise(res => rl.question(q, res));

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
}

function loadFile(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { return []; }
}

function saveFile(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

async function addD2C() {
  console.log('\n── D2C Brand ──────────────────────────────────\n');
  const domain       = await ask('Domain (e.g. ugmonk.com): ');
  const founderName  = await ask('Founder name: ');
  const founderEmail = await ask('Founder email: ');
  const platform     = await ask('Platform (Shopify/WooCommerce/other): ');
  const shipsTo      = await ask('Ships to (comma separated, e.g. USA,UK,CA): ');
  const revenue      = await ask('Revenue estimate (e.g. $1M-$3M/yr): ');
  const category     = await ask('Category (e.g. apparel/supplements/pet/desk): ');
  const landedCost   = await ask('Landed cost at checkout? (yes/no/unknown): ');
  let fitScore = null;
  if (landedCost.toLowerCase() === 'no') {
    const score = await ask('Zonos fit score 1-10: ');
    fitScore = parseInt(score) || null;
  }
  const pain         = await ask('Pain point: ');
  const pitchAngle   = await ask('Pitch angle: ');
  const verMethod    = await ask('Verification method (live-checkout/manual/unknown): ');
  const notes        = await ask('Notes (optional): ');

  const record = {
    id: slugify(domain.replace(/\.(com|co|gg|io|net|org).*/, '')),
    domain: domain.trim(),
    name: domain.split('.')[0].charAt(0).toUpperCase() + domain.split('.')[0].slice(1),
    founder: { name: founderName.trim(), email: founderEmail.trim() },
    platform: platform.trim(),
    ships_to: shipsTo.split(',').map(s => s.trim()).filter(Boolean),
    ships_globally: true,
    revenue_estimate: revenue.trim(),
    category: category.trim(),
    landed_cost_at_checkout: landedCost.toLowerCase() === 'yes',
    zonos_fit_score: fitScore,
    pain_point: pain.trim(),
    pitch_angle: pitchAngle.trim(),
    checkout_verified: verMethod.includes('live'),
    checkout_verified_date: verMethod.includes('live') ? new Date().toISOString().split('T')[0] : null,
    verification_method: verMethod.trim(),
    notes: notes.trim(),
    verified: false,
    created_date: new Date().toISOString().split('T')[0],
    source: 'manual',
  };

  return { file: FILES.d2c, record };
}

async function addCompany() {
  console.log('\n── Company / SaaS ──────────────────────────────\n');
  const domain      = await ask('Domain (e.g. zonos.com): ');
  const name        = await ask('Company name: ');
  const type        = await ask('Type (saas/agency/tool/marketplace): ');
  const product     = await ask('Product description: ');
  const contactName = await ask('Key contact name: ');
  const contactTitle = await ask('Contact title: ');
  const contactEmail = await ask('Contact email: ');
  const revenue     = await ask('Revenue estimate: ');
  const teamSize    = await ask('Team size: ');
  const funding     = await ask('Funding (e.g. $69M Series B / Bootstrapped): ');
  const techStack   = await ask('Tech stack (comma separated): ');
  const icp         = await ask('ICP description: ');
  const category    = await ask('Category (e.g. cross-border/payments/logistics): ');
  const notes       = await ask('Notes (optional): ');

  const record = {
    id: slugify(domain.replace(/\.(com|co|gg|io|net|org).*/, '')),
    domain: domain.trim(),
    name: name.trim(),
    type: type.trim(),
    category: category.trim(),
    product: product.trim(),
    contacts: [{
      name: contactName.trim(),
      title: contactTitle.trim(),
      email: contactEmail.trim(),
    }],
    revenue_estimate: revenue.trim(),
    team_size: teamSize.trim(),
    funding: funding.trim(),
    tech_stack: techStack.split(',').map(s => s.trim()).filter(Boolean),
    icp: icp.trim(),
    outreach_status: 'pending',
    notes: notes.trim(),
    verified: false,
    created_date: new Date().toISOString().split('T')[0],
    source: 'manual',
  };

  return { file: FILES.company, record };
}

async function addOpenClaw() {
  console.log('\n── OpenClaw Knowledge ──────────────────────────\n');
  const title       = await ask('Title: ');
  const category    = await ask('Category (skill/config/pattern/tip/fix): ');
  const description = await ask('Description: ');
  const installRaw  = await ask('Install steps (comma separated or "none"): ');
  const usage       = await ask('Usage example: ');
  const notes       = await ask('Notes (optional): ');

  const record = {
    id: slugify(title),
    title: title.trim(),
    category: category.trim(),
    description: description.trim(),
    install_steps: installRaw.toLowerCase() === 'none' ? [] : installRaw.split(',').map(s => s.trim()).filter(Boolean),
    usage: usage.trim(),
    notes: notes.trim(),
    verified: false,
    created_date: new Date().toISOString().split('T')[0],
    built_by: 'dev-Charizard',
    source: 'manual',
  };

  return { file: FILES.openclaw, record };
}

async function main() {
  const args = process.argv.slice(2);
  const typeArg = args[args.indexOf('--type') + 1];
  const interactive = args.includes('--interactive');

  if (!typeArg || !interactive) {
    console.log('\nUsage:');
    console.log('  node add-record.js --type d2c --interactive');
    console.log('  node add-record.js --type company --interactive');
    console.log('  node add-record.js --type openclaw --interactive');
    process.exit(1);
  }

  console.log('\n┌─────────────────────────────────────────────┐');
  console.log('│  Null Limit Knowledge Base — Add Record      │');
  console.log('└─────────────────────────────────────────────┘');

  let result;
  try {
    if (typeArg === 'd2c') result = await addD2C();
    else if (typeArg === 'company') result = await addCompany();
    else if (typeArg === 'openclaw') result = await addOpenClaw();
    else { console.log('Unknown type:', typeArg); process.exit(1); }
  } catch (e) {
    console.error('\nError:', e.message);
    process.exit(1);
  }

  rl.close();

  // Preview
  console.log('\n── Preview ─────────────────────────────────────');
  console.log(JSON.stringify(result.record, null, 2));

  // Confirm
  const confirm = readline.createInterface({ input: process.stdin, output: process.stdout });
  confirm.question('\nSave this record? (y/n): ', (answer) => {
    confirm.close();
    if (answer.toLowerCase() !== 'y') {
      console.log('Cancelled.');
      process.exit(0);
    }

    const existing = loadFile(result.file);

    // Check for duplicate
    const dup = existing.find(r => r.id === result.record.id || r.domain === result.record.domain);
    if (dup) {
      console.log(`\n⚠️  Record with id "${result.record.id}" already exists. Skipping.`);
      process.exit(1);
    }

    existing.push(result.record);
    saveFile(result.file, existing);

    console.log(`\n✅ Added "${result.record.id}" to ${path.basename(result.file)}`);
    console.log(`   Total records: ${existing.length}`);
    process.exit(0);
  });
}

main().catch(e => { console.error(e); process.exit(1); });
