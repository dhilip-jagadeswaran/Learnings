#!/usr/bin/env node
// pick-style.mjs - rank viral tech-video styles for a topic and constraints.
// Reads ../references/styles.json. No dependencies. Non-interactive.

import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const DATA_URL = new URL('../references/styles.json', import.meta.url);
const EXIT_OK = 0;
const EXIT_USAGE = 1;
const EXIT_DATA = 3;

const HELP = `pick-style.mjs - pick a viral tech-video style for a topic

USAGE
  node scripts/pick-style.mjs --topic "<idea>" [options]
  node scripts/pick-style.mjs --list [--json]
  node scripts/pick-style.mjs --help

OPTIONS
  --topic <text>      The video idea, title or keywords (required unless --list)
  --platform <name>   tiktok | reels | shorts | youtube   (long-form + Shorts)
  --energy <level>    low | medium | high
  --face <choice>     yes | no | optional   (can you / do you want to be on camera?)
  --count <n>         Number of picks to return, 1-10 (default: 3)
  --json              Print machine-readable JSON instead of text
  --list              List every style in the catalog
  --help, -h          Show this help

EXIT CODES
  0  success (including --help and --list)
  1  usage error (missing/empty topic, unknown flag, bad value)
  3  catalog data missing or unreadable

EXAMPLES
  node scripts/pick-style.mjs --topic "new AI coding agent launches" --platform youtube --energy high
  node scripts/pick-style.mjs --topic "why the M5 chip matters" --platform reels --face no --count 3 --json
  node scripts/pick-style.mjs --list
`;

const ENERGY_LEVEL = {
  low: 0,
  'medium-low': 0.5,
  medium: 1,
  'medium-high': 1.5,
  high: 2,
};
const ENERGY_FLAG = { low: 0, medium: 1, high: 2 };
const PLATFORMS = new Set(['tiktok', 'reels', 'shorts', 'youtube']);
const FACE_OPTIONS = new Set(['yes', 'no', 'optional']);

function fail(message, code, hint = '') {
  process.stderr.write(`pick-style: ${message}\n`);
  if (hint) process.stderr.write(`${hint}\n`);
  process.exit(code);
}

function parseArgs(argv) {
  const opts = { json: false, list: false, help: false };
  const valued = new Set(['topic', 'platform', 'energy', 'face', 'count']);
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') { opts.help = true; continue; }
    if (arg === '--json') { opts.json = true; continue; }
    if (arg === '--list') { opts.list = true; continue; }
    if (!arg.startsWith('--')) fail(`unexpected argument "${arg}"`, EXIT_USAGE, 'Run with --help for usage.');
    const eq = arg.indexOf('=');
    const key = (eq === -1 ? arg.slice(2) : arg.slice(2, eq));
    if (!valued.has(key)) fail(`unknown option "--${key}"`, EXIT_USAGE, 'Run with --help for usage.');
    let value;
    if (eq !== -1) value = arg.slice(eq + 1);
    else {
      value = argv[++i];
      if (value === undefined || value.startsWith('--')) fail(`option "--${key}" needs a value`, EXIT_USAGE, 'Run with --help for usage.');
    }
    opts[key] = value;
  }
  return opts;
}

function loadCatalog() {
  let raw;
  try { raw = fs.readFileSync(DATA_URL, 'utf8'); }
  catch (err) { fail(`cannot read catalog at ${fileURLToPath(DATA_URL)}: ${err.message}`, EXIT_DATA); }
  let data;
  try { data = JSON.parse(raw); }
  catch (err) { fail(`catalog is not valid JSON: ${err.message}`, EXIT_DATA); }
  if (!Array.isArray(data) || data.length === 0) fail('catalog is empty or not an array', EXIT_DATA);
  for (const item of data) {
    if (!item || typeof item.slug !== 'string' || typeof item.name !== 'string' ||
        !Array.isArray(item.platforms) || !Array.isArray(item.keywords) || !ENERGY_LEVEL.hasOwnProperty(item.energy)) {
      fail(`catalog entry is malformed: ${JSON.stringify(item && item.slug ? item.slug : item).slice(0, 80)}`, EXIT_DATA);
    }
  }
  return data;
}

function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function keywordHit(topicLower, keyword) {
  const kw = keyword.toLowerCase().trim();
  if (!kw) return false;
  // Word-boundary match, tolerant of a plural on the last word ("laptop" hits "laptops",
  // "app" hits "apps"), while "ai" does not hit "email" or "detail".
  const words = kw.split(/\s+/).map(escapeRegExp);
  let last = words[words.length - 1];
  if (/s$/.test(kw) && kw.length > 3 && !/(ss|us|is)$/.test(kw)) last = last.slice(0, -1);
  if (!/ss$/.test(last)) words[words.length - 1] = last + '(?:s|es)?';
  else words[words.length - 1] = last;
  const re = new RegExp(`(^|[^a-z0-9])${words.join('\\s+')}([^a-z0-9]|$)`, 'i');
  return re.test(topicLower);
}

function keywordWeight(keyword) {
  if (keyword.includes(' ')) return 3;
  if (keyword.length <= 2) return 1; // very short keywords like "ai" are common; avoid over-weighting
  return keyword.length === 3 ? 1.8 : 2.2;
}

function scoreStyles(styles, opts) {
  const topicLower = (opts.topic || '').toLowerCase();
  const results = styles.map((style, index) => {
    let score = 0;
    const why = [];
    const matchedKeywords = [];

    for (const kw of style.keywords) {
      if (topicLower && keywordHit(topicLower, kw)) {
        score += keywordWeight(kw);
        matchedKeywords.push(kw);
      }
    }
    if (matchedKeywords.length) why.push(`matched ${matchedKeywords.map(k => `"${k}"`).join(', ')}`);

    if (opts.platform) {
      if (style.platforms.includes(opts.platform)) { score += 2; why.push(`fits ${opts.platform}`); }
      else { score -= 5; why.push(`not built for ${opts.platform}`); }
    }

    if (opts.energy) {
      const target = ENERGY_FLAG[opts.energy];
      const diff = Math.abs(ENERGY_LEVEL[style.energy] - target);
      if (diff <= 0.5) { score += 1.2; why.push(`energy ${style.energy} is close to ${opts.energy}`); }
      else { score -= 1.8 * diff; why.push(`energy ${style.energy} vs requested ${opts.energy}`); }
    }

    if (opts.face) {
      if (opts.face === 'no') {
        if (style.face === 'required') { score -= 6; why.push('needs on-camera face'); }
        else if (style.face === 'none') { score += 1; why.push('no face needed'); }
        else { why.push('face optional'); }
      } else if (opts.face === 'yes') {
        if (style.face === 'none') { score -= 1.5; why.push('no presenter in this style'); }
        else if (style.face === 'required') { score += 0.5; why.push('built for a presenter'); }
      }
    }

    return { style, index, score: Number(score.toFixed(2)), matchedKeywords, why };
  });

  // Sort by score desc, then catalog order for stable ties.
  results.sort((a, b) => b.score - a.score || a.index - b.index);

  // Greedy diversity pass: each additional pick from an already-used family pays a
  // small penalty, so strong runner-ups can still win without returning one family only.
  const FAMILY_PENALTY = 1.2;
  const limit = Number.isInteger(opts.count) && opts.count > 0 ? opts.count : 3;
  const chosen = [];
  const used = new Set();
  const familyCount = new Map();
  while (chosen.length < limit) {
    let best = null;
    let bestAdjusted = -Infinity;
    for (const r of results) {
      if (used.has(r.index)) continue;
      const adjusted = r.score - FAMILY_PENALTY * (familyCount.get(r.style.family) || 0);
      if (adjusted > bestAdjusted) { best = r; bestAdjusted = adjusted; }
    }
    if (!best) break;
    chosen.push(best);
    used.add(best.index);
    familyCount.set(best.style.family, (familyCount.get(best.style.family) || 0) + 1);
  }
  // Preserve score order among the chosen set.
  chosen.sort((a, b) => b.score - a.score || a.index - b.index);
  return { chosen, anyKeyword: results.some(r => r.matchedKeywords.length > 0) };
}

function toPick(r) {
  const f = r.style;
  return {
    slug: f.slug,
    name: f.name,
    family: f.family,
    energy: f.energy,
    face: f.face,
    platforms: f.platforms,
    length: f.length,
    oneLiner: f.oneLiner,
    signature: f.signature,
    score: r.score,
    matchedKeywords: r.matchedKeywords,
    why: r.why,
    read: `references/styles.md#${f.slug}`,
  };
}

function printText(picks, opts, anyKeyword) {
  const out = [];
  out.push(`Topic: ${opts.topic}`);
  out.push(`Filters: platform=${opts.platform || 'any'}, energy=${opts.energy || 'any'}, face=${opts.face || 'any'}`);
  if (!anyKeyword) out.push('Note: no topic keywords matched the catalog; picks are ranked by platform/energy/face fit only.');
  out.push('');
  picks.forEach((p, i) => {
    out.push(`${i + 1}. ${p.name} (${p.slug})  [${p.family} | energy ${p.energy} | face ${p.face} | ${p.length}]`);
    out.push(`   Why: ${p.why.join('; ')}`);
    out.push(`   Style: ${p.oneLiner}`);
    out.push(`   Signature: ${p.signature}`);
    out.push(`   Platforms: ${p.platforms.join(', ')}`);
    out.push(`   Read: ${p.read}`);
    out.push('');
  });
  out.push('Next: read the top pick in references/styles.md and lock its kit before building.');
  process.stdout.write(out.join('\n') + '\n');
}

function printList(styles, json) {
  if (json) { process.stdout.write(JSON.stringify(styles, null, 2) + '\n'); return; }
  const lines = [`${styles.length} styles in catalog:`, ''];
  for (const f of styles) {
    lines.push(`${f.slug.padEnd(22)} ${f.family.padEnd(18)} ${f.energy.padEnd(12)} face:${f.face.padEnd(8)} ${f.platforms.join('/')}`);
    lines.push(`  ${f.name}: ${f.oneLiner}`);
  }
  process.stdout.write(lines.join('\n') + '\n');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) { process.stdout.write(HELP); return; }
  const styles = loadCatalog();
  if (opts.list) { printList(styles, opts.json); return; }

  if (!opts.topic || !opts.topic.trim()) fail('--topic is required (or use --list)', EXIT_USAGE, 'Run with --help for usage.');
  if (opts.platform !== undefined) {
    opts.platform = opts.platform.toLowerCase();
    if (!PLATFORMS.has(opts.platform)) fail(`invalid --platform "${opts.platform}" (use tiktok, reels, shorts or youtube)`, EXIT_USAGE);
  }
  if (opts.energy !== undefined) {
    opts.energy = opts.energy.toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(ENERGY_FLAG, opts.energy)) fail(`invalid --energy "${opts.energy}" (use low, medium or high)`, EXIT_USAGE);
  }
  if (opts.face !== undefined) {
    opts.face = opts.face.toLowerCase();
    if (!FACE_OPTIONS.has(opts.face)) fail(`invalid --face "${opts.face}" (use yes, no or optional)`, EXIT_USAGE);
  }
  let count = 3;
  if (opts.count !== undefined) {
    count = Number(opts.count);
    if (!Number.isInteger(count) || count < 1 || count > 10) fail(`invalid --count "${opts.count}" (use an integer from 1 to 10)`, EXIT_USAGE);
    opts.count = count;
  }

  const { chosen, anyKeyword } = scoreStyles(styles, opts);
  const picks = chosen.slice(0, count).map(toPick);
  if (opts.json) {
    const payload = {
      topic: opts.topic.trim(),
      filters: { platform: opts.platform || null, energy: opts.energy || null, face: opts.face || null, count },
      anyKeywordMatch: anyKeyword,
      picks,
    };
    process.stdout.write(JSON.stringify(payload, null, 2) + '\n');
  } else {
    printText(picks, opts, anyKeyword);
  }
}

main();
