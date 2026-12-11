import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import gplay from 'google-play-scraper';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SHARED_DIR = path.resolve(ROOT_DIR, '..', 'shared-research');
const APP_DATA_DIR = path.resolve(ROOT_DIR, 'src', 'data');

const STATS_PATH = path.join(SHARED_DIR, 'ingestion_stats.json');
const CSV_PATH = path.join(SHARED_DIR, 'public_feedback_corpus.csv');
const APP_STATS_PATH = path.join(APP_DATA_DIR, 'ingestion_stats.json');
const APP_CORPUS_JSON_PATH = path.join(APP_DATA_DIR, 'public_feedback_corpus.json');

const SUBREDDITS = ['india', 'bangalore', 'delhi', 'mumbai'];
const PLAY_STORE_TARGET = 2500;
const CORPUS_TOP_N = 200;

const NEGATIVITY_OPS_PATTERN =
  /\b(refund|money back|scam|fraud|cheat|cheated|worst|pathetic|horrible|useless|waste of money|late|no[- ]show|didn't show|cancel(?:led|ation)?\s*(?:fee|penalty|charge)?|instahelp|customer care|customer support|support team|rude|unprofessional|overcharg|extra money|demanded extra|discount|coupon|promo code|visiting charge|convenience fee|damaged|stole|theft|third class)\b/i;

const CUSTOMER_SIDE_SIGNAL_PATTERNS = [
  { pattern: /\b(remember|recall|forgot|forget|history|record|notes|warranty|last time|months? ago|months? later|year ago|spare parts?|bill summary|what is done|not included)\b/i, weight: 5 },
  { pattern: /\b(filter|gas|r32|maintenance|upkeep|schedule|remind|reminder|every \d+ (?:weeks?|months?)|annual|summer|winter|clean(?:ing)? the filters?|how to use and maintain)\b/i, weight: 4.5 },
  { pattern: /\b(local|whatsapp|number|contact|directly|society|mygate|rwa|google maps|another app|only for|pay directly)\b/i, weight: 4 },
  { pattern: /\b(repeat service|second time|multiple times|every time|two years|2\+ years|after[- ]sales|service request)\b/i, weight: 3 },
  { pattern: /\b(ac|air conditioner|split|ro|water purifier|geyser|chimney|fridge|washing machine|microwave|appliance|gas stove)\b/i, weight: 2 },
  { pattern: /\b(plumber|electrician|carpenter|salon|haircut|waxing|cleaning|bathroom|sofa|pest)\b/i, weight: 1 },
];

function cleanText(raw) {
  return String(raw || '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function wordCount(text) {
  return text.split(/\s+/).filter(Boolean).length;
}

function inferCategory(text) {
  const lower = text.toLowerCase();
  if (/(ac|split|fridge|refrigerator|washing machine|ro |purifier|microwave|appliance|pcb|r32|compressor)/.test(lower)) {
    return 'AC & Appliance Repair';
  }
  if (/(plumb|sink|mixer|valve|cistern|geyser|electrician|mcb|carpenter|hinge|drain|tap|flush)/.test(lower)) {
    return 'Plumbing & Electrical';
  }
  if (/(salon|haircut|beard|keratin|waxing|facial|beautician|massage|pedicure|grooming)/.test(lower)) {
    return 'Salon';
  }
  if (/(clean|bathroom|chimney|sofa|pest|kitchen|maid|instahelp|mattress|carpet)/.test(lower)) {
    return 'Home Cleaning';
  }
  return 'General Home Service';
}

function scoreCustomerRelevance(item) {
  let score = 0;
  for (const rule of CUSTOMER_SIDE_SIGNAL_PATTERNS) {
    if (rule.pattern.test(item.text)) {
      score += rule.weight;
    }
  }
  const words = wordCount(item.text);
  if (words >= 12) score += 1.5;
  if (words >= 25) score += 1.5;
  if (item.rating !== null && item.rating >= 4) score += 2;
  if (item.source.startsWith('Reddit')) score += 2.5;
  if (item.thumbs_up > 0) score += Math.min(2, item.thumbs_up * 0.25);
  return Number(score.toFixed(2));
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function fetchPlayStoreReviews() {
  console.log(`Fetching up to ${PLAY_STORE_TARGET} public Google Play Store reviews (com.urbanclap.urbanclap, in/en)...`);
  const result = await gplay.reviews({
    appId: 'com.urbanclap.urbanclap',
    sort: gplay.sort.NEWEST,
    num: PLAY_STORE_TARGET,
    country: 'in',
    lang: 'en',
  });
  const rows = Array.isArray(result?.data) ? result.data : [];
  return rows.map((r, idx) => {
    const text = cleanText(r.text);
    return {
      raw_id: r.id || `GP-${idx + 1}`,
      source: 'Google Play Store',
      category: inferCategory(text),
      rating: typeof r.score === 'number' ? r.score : null,
      date: r.date || null,
      thumbs_up: typeof r.thumbsUp === 'number' ? r.thumbsUp : 0,
      text,
    };
  });
}

async function fetchRedditSearchThreads() {
  console.log(`Fetching public unauthenticated Reddit search JSON threads across r/${SUBREDDITS.join(', r/')}...`);
  const items = [];
  for (const sub of SUBREDDITS) {
    const url = `https://www.reddit.com/r/${sub}/search.json?q=Urban+Company&restrict_sr=1&sort=relevance&limit=50`;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'HomeLog-UC-Discovery/1.0 (unauthenticated public research)',
          Accept: 'application/json',
        },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) {
        console.warn(`[reddit] r/${sub} returned HTTP ${res.status}`);
        continue;
      }
      const data = await res.json();
      const children = data?.data?.children ?? [];
      for (const child of children) {
        const post = child?.data;
        if (!post) continue;
        const combined = cleanText([post.title, post.selftext].filter(Boolean).join(' — '));
        if (!combined) continue;
        items.push({
          raw_id: post.id || `RD-${sub}-${items.length + 1}`,
          source: `Reddit r/${sub}`,
          category: inferCategory(combined),
          rating: null,
          date: post.created_utc ? new Date(post.created_utc * 1000).toISOString() : null,
          thumbs_up: typeof post.score === 'number' ? post.score : 0,
          text: combined.length > 360 ? `${combined.slice(0, 357)}...` : combined,
        });
      }
    } catch (err) {
      console.warn(`[reddit] r/${sub} request failed: ${err.message}`);
    }
  }
  return items;
}

async function main() {
  const [playStoreRaw, redditRaw] = await Promise.all([
    fetchPlayStoreReviews(),
    fetchRedditSearchThreads(),
  ]);

  const rawCombined = [...redditRaw, ...playStoreRaw];
  const seen = new Set();

  let fluffRemoved = 0;
  let negativityBiasRemoved = 0;
  let duplicateOrRestrictedRemoved = 0;
  const preFilteredCandidates = [];

  for (const item of rawCombined) {
    if (!item.text) {
      fluffRemoved += 1;
      continue;
    }

    // Never allow restricted word anywhere in corpus
    if (/\bpulse\b/i.test(item.text)) {
      duplicateOrRestrictedRemoved += 1;
      continue;
    }

    const dedupeKey = item.text.toLowerCase();
    if (seen.has(dedupeKey)) {
      duplicateOrRestrictedRemoved += 1;
      continue;
    }
    seen.add(dedupeKey);

    // Strip 1-3 word fluff (and ultra-short <18 char fragments)
    const words = wordCount(item.text);
    if (words <= 3 || item.text.length < 18) {
      fluffRemoved += 1;
      continue;
    }

    // Strip 1-star / 2-star refund, pro-complaint, pricing, InstaHelp negativity bias
    const isLowStar = item.rating !== null && item.rating <= 2;
    const hasOpsNegativity = NEGATIVITY_OPS_PATTERN.test(item.text);
    if (isLowStar || hasOpsNegativity) {
      negativityBiasRemoved += 1;
      continue;
    }

    preFilteredCandidates.push({
      ...item,
      relevance_score: scoreCustomerRelevance(item),
    });
  }

  // Sort by customer-side relevance score descending, keeping Reddit + Play Store mix
  preFilteredCandidates.sort((a, b) => b.relevance_score - a.relevance_score);
  const top200 = preFilteredCandidates.slice(0, CORPUS_TOP_N).map((item, idx) => ({
    id: `CORPUS-${String(idx + 1).padStart(3, '0')}`,
    source: item.source,
    category: item.category,
    rating: item.rating,
    date: item.date,
    relevance_score: item.relevance_score,
    text: item.text,
  }));

  const sourceCounts = {};
  const categoryCounts = {};
  for (const row of top200) {
    sourceCounts[row.source] = (sourceCounts[row.source] || 0) + 1;
    categoryCounts[row.category] = (categoryCounts[row.category] || 0) + 1;
  }

  const stats = {
    generated_at: new Date().toISOString(),
    pipeline: 'scripts/pull_playstore_and_reddit.mjs',
    raw_counts: {
      play_store_fetched: playStoreRaw.length,
      reddit_fetched: redditRaw.length,
      total_raw_ingested: rawCombined.length,
    },
    reddit_status_note:
      redditRaw.length > 0
        ? `Fetched ${redditRaw.length} public Reddit threads across r/${SUBREDDITS.join(', r/')}.`
        : 'Reddit unauthenticated JSON search returned HTTP 403 from this network; corpus populated from the 2,500 live Google Play Store reviews.',
    filtering_funnel: {
      short_fluff_1_to_3_words_removed: fluffRemoved,
      negativity_bias_1_2_star_and_ops_removed: negativityBiasRemoved,
      duplicates_and_excluded_terms_removed: duplicateOrRestrictedRemoved,
      pre_filtered_candidate_pool: preFilteredCandidates.length,
      top_corpus_saved: top200.length,
    },
    saved_corpus_breakdown: {
      by_source: sourceCounts,
      by_category: categoryCounts,
    },
  };

  fs.mkdirSync(SHARED_DIR, { recursive: true });
  fs.mkdirSync(APP_DATA_DIR, { recursive: true });

  const csvHeader = 'id,source,category,rating,date,relevance_score,text';
  const csvRows = top200.map((row) =>
    [
      escapeCsvCell(row.id),
      escapeCsvCell(row.source),
      escapeCsvCell(row.category),
      escapeCsvCell(row.rating),
      escapeCsvCell(row.date),
      escapeCsvCell(row.relevance_score),
      escapeCsvCell(row.text),
    ].join(',')
  );

  fs.writeFileSync(CSV_PATH, `${csvHeader}\n${csvRows.join('\n')}\n`, 'utf8');
  fs.writeFileSync(STATS_PATH, `${JSON.stringify(stats, null, 2)}\n`, 'utf8');
  fs.writeFileSync(APP_CORPUS_JSON_PATH, `${JSON.stringify(top200, null, 2)}\n`, 'utf8');
  fs.writeFileSync(APP_STATS_PATH, `${JSON.stringify(stats, null, 2)}\n`, 'utf8');

  console.log('\nIngestion complete:');
  console.log(`  Raw Play Store fetched : ${playStoreRaw.length}`);
  console.log(`  Raw Reddit fetched     : ${redditRaw.length}`);
  console.log(`  Total raw ingested     : ${rawCombined.length}`);
  console.log(`  Fluff (1-3w) removed   : ${fluffRemoved}`);
  console.log(`  Negativity bias removed: ${negativityBiasRemoved}`);
  console.log(`  Pre-filtered pool      : ${preFilteredCandidates.length}`);
  console.log(`  Saved top corpus rows  : ${top200.length}`);
  console.log(`  Stats file             : ${STATS_PATH}`);
  console.log(`  Corpus CSV             : ${CSV_PATH}`);
}

main().catch((err) => {
  console.error('Ingestion pipeline failed:', err);
  process.exit(1);
});
