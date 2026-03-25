#!/usr/bin/env node
/**
 * Add Aeye Technical Breakdown to Null Limit Knowledge Base
 * Run: node ~/null-limit/api/scripts/add-aeye-record.js
 */

const fs = require('fs');
const path = require('path');

const DATA = path.join(process.env.HOME, 'null-limit', 'api', 'data');
const openclawFile = path.join(DATA, 'openclaw-knowledge.json');

const openclaw = JSON.parse(fs.readFileSync(openclawFile, 'utf8'));

const aeyeRecord = {
  id: 'aeye-app-full-technical-breakdown',
  title: 'Aeye — Full Technical Architecture & Build Breakdown',
  category: 'pattern',
  subcategory: 'app-development',
  description: 'Complete technical documentation for Aeye — a pixel art AI companion app with Solana token integration. Built solo by dev-Charizard. Covers React Native architecture, character rendering, personality imprinting, procedural markings, emotion system, state management, Solana integration, and web app renderer.',
  project: {
    name: 'Aeye',
    tagline: 'aeye not ai',
    domain: 'aeyenotai.com',
    app_url: 'app.aeyenotai.com',
    repo: 'github.com/dev-Charizard/aeye-web-app',
    built_by: 'Vitoshi / dev-Charizard',
    type: 'React Native mobile app + React/Vite web app + Solana token',
  },
  tech_stack: {
    mobile: {
      framework: 'React Native 0.74.5',
      sdk: 'Expo SDK 54',
      node_version: 'v20.20.0 via NVM (NOT v22 — use nvm use 20 for Aeye)',
      key_packages: [
        'react-native-reanimated ~4.1.1',
        'react-native-worklets 0.5.1 (pinned)',
        'react-native-svg (pixel rendering)',
        '@react-navigation/native',
        '@solana/web3.js (planned)',
      ],
      config_flags: [
        'experiments.newArchEnabled: false in app.json (bridgeless mode off)',
        'babel.config.js must include reanimated plugin',
      ],
    },
    web: {
      framework: 'React + Vite',
      deployment: 'Vercel (auto-deploy on push to main)',
      renderer: 'GBA-style custom pixel renderer',
      key_files: ['Renderer.js', 'AeyeCharacter.js', 'useLinkSystem.js'],
    },
    blockchain: {
      chain: 'Solana',
      token: '$AEYE',
      token_ca: 'FPa8RuS6samSxzw7YhdpSDxMLmZeQXQHuoS2hZvUpump',
      burn_mint: 'B2SCBvBNq3TEz2JNK4uuo731qZKW5UDUYGJ7hSqRpump',
      rpc_provider: 'Helius',
      launched_on: 'pump.fun',
    },
  },
  dev_environment_setup: {
    critical_note: 'Always use nvm use 20 for Aeye work. nvm use 22 is for OpenClaw/Mewtwo only.',
    problems_solved: [
      'Node v24 incompatible with Metro — fix: nvm use 20',
      'Expo SDK 49 vs Expo Go SDK 54 mismatch — fix: full package.json rewrite',
      'RN 0.75+ New Architecture breaks Expo Go — fix: newArchEnabled: false in app.json',
      'react-native-worklets version mismatch JS 0.7.4 vs native 0.5.1 — fix: pin to 0.5.1',
      'EMFILE too many open files — fix: install Watchman',
      'Missing constants.js — created from scratch with DEFAULT_PERSONALITY, INTERACTION_THRESHOLD, WORD_PAIRS, EYE_THEMES, ANIM',
      'Folder structure mismatch — created proper src/ directory structure',
    ],
  },
  app_architecture: {
    screens: [
      'WakeScreen — boot screen, signal detected text, [approach] CTA',
      'ImprintScreen — personality calibration via word pair choices',
      'HomeScreen — main chat + animated pixel character + progress bar',
      'LoadingScreen — loading states',
    ],
    file_structure: {
      'src/context/AeyeContext.js': 'Global state, personality, interactions',
      'src/screens/': 'WakeScreen, ImprintScreen, HomeScreen, LoadingScreen',
      'src/components/AeyeCharacter.js': 'Pixel art character v3',
      'src/utils/speech.js': 'Response generation logic',
      'src/constants.js': 'DEFAULT_PERSONALITY, EYE_THEMES, ANIM, WORD_PAIRS',
      'App.js': 'Navigation setup, font loading, splash screen',
    },
  },
  character_rendering: {
    system: 'react-native-svg with individual Rect elements on 32x32 grid',
    pixel_size_calc: 'P = size / 32 (default size 220) — fully resolution-independent',
    pixel_data_format: '[row, col] tuples. Eyes: [row, col, layer] where 3=outline, 4=iris, 5=pupil, 6=specular',
    render_layers: [
      'Layer 1: Radial glow (SVG RadialGradient behind eye)',
      'Layer 2: Left arm (Animated.View shoulder pivot)',
      'Layer 3: Right arm',
      'Layer 4: Left leg',
      'Layer 5: Right leg',
      'Layer 6: Head + torso + tribal markings',
      'Layer 7: Eye pixels (emotion-reactive iris color)',
      'Layer 8: Blink overlay',
    ],
    limb_system: 'Shoulder pivot system — each limb is Animated.View positioned at joint, SVG drawn outward so rotation pivots from joint not center',
    v3_changes: [
      'Arms extended 2px outward each side (cols 5-11 left, 20-26 right)',
      'ARM_L_SVG_COLS and ARM_R_SVG_COLS updated from 6 to 8',
      'Iris color changes per emotion (EMOTION_EYE_TINT map)',
      'Leg rotation animation added (legLRot, legRRot shared values)',
      'Emotion tint applied to eye iris + hand pixels + foot pixels simultaneously',
    ],
  },
  personality_system: {
    description: 'Five-dimensional trait vector [0.0-1.0] shaped by interactions',
    traits: ['warmth', 'humor', 'intensity', 'mystery', 'curiosity'],
    default: 'all traits initialize at 0.5',
    shift_mechanisms: [
      'Word pair selection in ImprintScreen (+0.2 per pair)',
      'Sentiment analysis of user messages',
      'Session frequency (multiple daily sessions increase intensity + curiosity)',
    ],
    imprinting_phases: [
      'Phase 0-1 (0-10 interactions): Dormant/emerging',
      'Phase 2 (10-20): Developing',
      'Phase 3 (20-30): Crystallizing',
      'Phase 4 (30+): Fully imprinted',
    ],
    sentiment_analysis: 'Client-side only. POSITIVE_WORDS and NEGATIVE_WORDS lists. Net score drives personality nudges. No external API needed.',
  },
  tribal_marking_system: {
    description: 'Procedurally generated per user from numeric seed stored in AsyncStorage. Same seed = same markings forever.',
    rng: 'Linear congruential generator (LCG): s = (s * 1664525 + 1013904223) & 0xffffffff',
    marking_types: ['geometric', 'organic', 'angular', 'scattered'],
    rules: [
      '3 to 6 marking groups per seed',
      'Body zone constraints prevent edge placements',
      'Hard filter removes marks in eye region (rows 7-13, cols 9-22)',
      'Max 55% opacity — subtle tattoo aesthetic',
      'Marking color matches current emotion tint',
    ],
  },
  emotion_animations: {
    emotions_supported: ['idle', 'happy', 'excited', 'sad', 'angry', 'curious', 'sleepy', 'dancing', 'kicking'],
    animation_lib: 'react-native-reanimated v4 — useSharedValue + useAnimatedStyle',
    blink_system: 'Recursive setTimeout loop. Faster blink at higher phases. Only triggers during idle eye state.',
    eye_color_per_emotion: true,
    full_body_color_reaction: true,
  },
  state_management: {
    solution: 'React Context API (AeyeContext) + AsyncStorage',
    persistence_key: '@aeye_state',
    state_shape: {
      interactionCount: 'number',
      personality: 'object {warmth, humor, intensity, mystery, curiosity}',
      sessionCount: 'number',
      isImprinted: 'boolean',
      isFirstLaunch: 'boolean',
      messages: 'array [{id, role, text, sentiment, timestamp}]',
      markingSeed: 'number (permanent)',
    },
    write_strategy: 'useEffect watching all state vars writes on every change',
  },
  solana_integration: {
    token: '$AEYE',
    status: 'token live on pump.fun, wallet connection in development',
    burn_executed: '71M tokens burned via custom browser tool (Helius RPC + vanilla JS)',
    planned: [
      'Solana Web3.js wallet connection in mobile app',
      'aeyeBalance from Helius RPC stored in AeyeContext',
      'Feature tier gating by $AEYE balance',
      'Advanced personality features, accessories, exclusive palettes unlocked by balance',
    ],
  },
  web_app: {
    url: 'app.aeyenotai.com',
    repo: 'dev-Charizard/aeye-web-app',
    stack: 'React + Vite, deployed Vercel',
    renderer: 'GBA-style pixel renderer (different from React Native SVG system)',
    known_issues: [
      'renderFrame in Renderer.js not reaching drawAeye — character invisible despite game loop running',
      'Green tint on fallback rectangle art',
      'Non-blocking error in useLinkSystem.js',
      'Solana wallet wiring to aeyeBalance not connected',
    ],
    debug_tools: 'Chrome MCP tools: javascript_tool, read_console_messages, computer/screenshot. Use fetch("/src/...") inside javascript_tool for source inspection.',
  },
  claude_api_integration: {
    status: 'planned — architecture designed, not yet implemented',
    system_prompt_template: 'Dynamic from personality state: traits, phase, behavioral instructions',
    example_system_prompt: 'You are Aeye. warmth=X, humor=X, intensity=X. Phase N. Speak in short direct fragments. You are not a generic AI.',
  },
  social_content_generators: {
    visual_identity: {
      bg: 'Deep black',
      palettes: ['phosphor neon green', 'magenta/purple glitch'],
      fonts: ['VT323', 'JetBrains Mono'],
      effects: ['CRT scanlines', 'corner brackets', 'hooded pixel art character with large oval eye'],
    },
    generators_built: [
      'Countdown video generator',
      'Connection Established reveal posts',
      'Dev log video slides',
      'Transmission video (encrypted-signal aesthetic)',
      'Burn announcement animation',
      'Twitter announcement cards',
    ],
  },
  roadmap: {
    near_term: [
      'Claude API integration with dynamic personality system prompts',
      'Solana wallet + $AEYE balance gating',
      'App Store submission (iOS)',
      'Fix web app renderFrame/drawAeye pipeline',
    ],
    medium_term: [
      'Accessory store with autonomous shopping behavior',
      'Aeye-to-Aeye link system',
      'Body marking diversity via $AEYE balance tiers',
      'Side profile + walk cycle animations',
      'Push notifications — Aeye reaches out proactively',
    ],
    long_term: [
      'Standalone Aeye hardware device (Tamagotchi-style)',
      'Full on-chain personality storage',
      'Governance for $AEYE holders',
      'Aeye-to-Aeye social graph',
    ],
  },
  links: {
    marketing_site: 'aeyenotai.com',
    app: 'app.aeyenotai.com',
    token: 'pump.fun/coin/FPa8RuS6samSxzw7YhdpSDxMLmZeQXQHuoS2hZvUpump',
    twitter: 'x.com/aeyenotai',
    builder_twitter: 'x.com/vitoshi',
  },
  verified: true,
  created_date: '2026-03-24',
  source: 'aeye_technical_breakdown.docx — proprietary documentation',
  built_by: 'dev-Charizard',
};

if (openclaw.find(r => r.id === aeyeRecord.id)) {
  console.log(`⚠️  "${aeyeRecord.id}" already exists — skipping`);
  process.exit(0);
}

openclaw.push(aeyeRecord);
fs.writeFileSync(openclawFile, JSON.stringify(openclaw, null, 2));

console.log('\n┌─────────────────────────────────────────────┐');
console.log('│  Null Limit Knowledge Base — Record Added    │');
console.log('└─────────────────────────────────────────────┘');
console.log(`✅ Added: "${aeyeRecord.title}"`);
console.log(`   openclaw-knowledge.json: ${openclaw.length} total records`);
console.log('\nAeye technical breakdown is now queryable via the API.');
console.log('Try: POST /enrich { url: "aeyenotai.com" }');
