import assert from 'assert';
import fs from 'fs';
import path from 'path';
import {
  computeGeoScore,
  normalizeTargetUrl,
  parseRobotsTxtForBots,
} from '../src/lib/geo-crawler.ts';
import { analyzeGeoWithGemini } from '../src/lib/gemini.ts';

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✅ [PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ❌ [FAIL] ${name}: ${err.message}`);
    failed++;
  }
}

console.log('========================================================');
console.log('🧪 SIGNALRANK AUTOMATED TEST & ENV-DRIFT SUITE');
console.log('========================================================\n');

// 1. URL Normalization
await test('URL Normalization: adds https:// when missing', () => {
  assert.strictEqual(normalizeTargetUrl('example.com'), 'https://example.com/');
});

await test('URL Normalization: rejects empty string', () => {
  assert.throws(() => normalizeTargetUrl('   '));
});

await test('URL Normalization: rejects non-http protocols', () => {
  assert.throws(() => normalizeTargetUrl('ftp://example.com'));
});

// 2. robots.txt AI Bot Parsing
await test('robots.txt: allows all bots when empty', () => {
  const res = parseRobotsTxtForBots('');
  assert.strictEqual(res.length, 4);
  assert.ok(res.every((b) => b.allowed));
});

await test('robots.txt: detects GPTBot Disallow: / while allowing PerplexityBot', () => {
  const txt = `
User-agent: GPTBot
Disallow: /

User-agent: PerplexityBot
Allow: /
`;
  const res = parseRobotsTxtForBots(txt);
  const gpt = res.find((b) => b.bot === 'GPTBot');
  const pplx = res.find((b) => b.bot === 'PerplexityBot');
  assert.strictEqual(gpt?.allowed, false);
  assert.strictEqual(pplx?.allowed, true);
});

await test('robots.txt: handles wildcard Disallow: /', () => {
  const txt = `User-agent: *\nDisallow: /`;
  const res = parseRobotsTxtForBots(txt);
  assert.ok(res.every((b) => !b.allowed));
});

// 3. GEO Score Calculation
await test('GEO Score: unreachable site returns 0', () => {
  const score = computeGeoScore({
    url: 'https://down.example.com',
    domain: 'down.example.com',
    reachable: false,
    httpStatus: 0,
    responseTimeMs: 100,
    title: '',
    description: '',
    h1Count: 0,
    h2Count: 0,
    wordCount: 0,
    hasLlmsTxt: false,
    hasRobotsTxt: false,
    botAccess: [],
    jsonLdTypes: [],
    hasOpenGraph: false,
    hasPricingSignal: false,
    hasComparisonContent: false,
  });
  assert.strictEqual(score, 0);
});

await test('GEO Score: fully compliant site scores 100', () => {
  const score = computeGeoScore({
    url: 'https://perfect.example.com',
    domain: 'perfect.example.com',
    reachable: true,
    httpStatus: 200,
    responseTimeMs: 120,
    title: 'Perfect SaaS Platform',
    description: 'Comprehensive B2B automation platform with transparent pricing.',
    h1Count: 1,
    h2Count: 4,
    wordCount: 900,
    hasLlmsTxt: true,
    hasRobotsTxt: true,
    botAccess: [
      { bot: 'GPTBot', allowed: true, rule: 'Allow: /' },
      { bot: 'PerplexityBot', allowed: true, rule: 'Allow: /' },
      { bot: 'ClaudeBot', allowed: true, rule: 'Allow: /' },
      { bot: 'Google-Extended', allowed: true, rule: 'Allow: /' },
    ],
    jsonLdTypes: ['SoftwareApplication'],
    hasOpenGraph: true,
    hasPricingSignal: true,
    hasComparisonContent: true,
  });
  assert.strictEqual(score, 100);
});

// 4. Gemini Fail-Safe Fallback
await test('Gemini Engine: deterministic fallback works without API key', async () => {
  const target = {
    url: 'https://test-saas.com',
    domain: 'test-saas.com',
    reachable: true,
    httpStatus: 200,
    responseTimeMs: 200,
    title: 'Test SaaS',
    description: 'Test description for B2B buyers',
    h1Count: 1,
    h2Count: 2,
    wordCount: 300,
    hasLlmsTxt: false,
    hasRobotsTxt: true,
    botAccess: [{ bot: 'GPTBot', allowed: false, rule: 'Disallow: /' }],
    jsonLdTypes: [],
    hasOpenGraph: true,
    hasPricingSignal: false,
    hasComparisonContent: false,
    geoScore: 30,
  };
  const result = await analyzeGeoWithGemini(target, [], '');
  assert.ok(result.aiSummaryTr.includes('test-saas.com'));
  assert.ok(result.aiSummaryEn.includes('test-saas.com'));
  assert.ok(result.generatedLlmsTxt.includes('# Test SaaS'));
  assert.ok(result.generatedJsonLd.includes('SoftwareApplication'));
  assert.ok(result.recommendations.length >= 2);
});

// 5. Env-Drift Protection (Every process.env.X in src/ must exist in .env.example)
await test('Env-Drift Check: all process.env keys in src/ are documented in .env.example', () => {
  const envExamplePath = path.join(process.cwd(), '.env.example');
  const envExample = fs.readFileSync(envExamplePath, 'utf8');
  const documentedKeys = new Set(
    envExample
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#') && l.includes('='))
      .map((l) => l.split('=')[0].trim())
  );

  const usedKeys = new Set();
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(entry.name)) {
        const content = fs.readFileSync(full, 'utf8');
        const regex = /process\.env\.([A-Z0-9_]+)/g;
        let m;
        while ((m = regex.exec(content)) !== null) {
          usedKeys.add(m[1]);
        }
      }
    }
  }
  walk(path.join(process.cwd(), 'src'));

  const missing = Array.from(usedKeys).filter((k) => !documentedKeys.has(k));
  assert.strictEqual(missing.length, 0, `Missing in .env.example: ${missing.join(', ')}`);
});

// 6. SQL Idempotency Check
await test('Supabase Schema: every CREATE POLICY is preceded by DROP POLICY IF EXISTS', () => {
  const sql = fs.readFileSync(path.join(process.cwd(), 'supabase', 'schema.sql'), 'utf8');
  const createMatches = [...sql.matchAll(/CREATE POLICY\s+"([^"]+)"/gi)].map((m) => m[1]);
  const dropMatches = [...sql.matchAll(/DROP POLICY IF EXISTS\s+"([^"]+)"/gi)].map((m) => m[1]);
  for (const policyName of createMatches) {
    assert.ok(
      dropMatches.includes(policyName),
      `Policy "${policyName}" missing DROP POLICY IF EXISTS guard`
    );
  }
});

console.log('\n========================================================');
console.log(`📊 RESULTS: ${passed} PASSED, ${failed} FAILED (Total: ${passed + failed})`);
console.log('========================================================');

if (failed > 0) process.exit(1);
