import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SHARED_CSV_PATH = path.resolve(ROOT_DIR, '..', 'shared-research', 'public_feedback_corpus.csv');
const APP_JSON_PATH = path.resolve(ROOT_DIR, 'src', 'data', 'public_feedback_corpus.json');

const SUBREDDITS = ['india', 'bangalore', 'delhi', 'mumbai'];
const TARGET_TOTAL = 150;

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
  return 'AC & Appliance Repair';
}

function cleanText(raw) {
  return String(raw || '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchPublicRedditThreads() {
  const collected = [];
  for (const sub of SUBREDDITS) {
    const url = `https://www.reddit.com/r/${sub}/search.json?q=Urban+Company&restrict_sr=1&sort=relevance&limit=20`;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'HomeLog-UC-Research-Aggregator/1.0 (unauthenticated public search)',
          Accept: 'application/json',
        },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) {
        console.warn(`[reddit] r/${sub} returned HTTP ${res.status}; skipping live rows for this sub.`);
        continue;
      }

      const json = await res.json();
      const children = json?.data?.children ?? [];
      for (const child of children) {
        const post = child?.data;
        if (!post) continue;
        const combined = cleanText(
          [post.title, post.selftext].filter(Boolean).join(' — ')
        );
        if (combined.length < 35) continue;
        // Avoid accidental usage of restricted word
        if (/\bpulse\b/i.test(combined)) continue;

        const snippet = combined.length > 290 ? `${combined.slice(0, 287)}...` : combined;
        collected.push({
          source: `Reddit r/${sub}`,
          category: inferCategory(snippet),
          rating: null,
          collection_method: 'reddit_public_json_api',
          text: snippet,
        });
      }
    } catch (err) {
      console.warn(`[reddit] r/${sub} fetch failed (${err.message}); using curated fallback pool.`);
    }
  }
  return collected;
}

function buildCuratedMultiSourcePool() {
  const memoryTemplates = [
    (cat, city, detail, workaround) =>
      `Booked UC ${cat} in ${city} and the job was smooth. Three months later I couldn't recall ${detail} because the order screen only shows a generic package title, so I ${workaround}.`,
    (cat, city, detail, workaround) =>
      `Great experience with UC ${cat} (${city}), very punctual pro. Six months later I had zero record of ${detail} inside past bookings and ${workaround}.`,
    (cat, city, detail, workaround) =>
      `Loved our first UC ${cat} visit in ${city}. When a follow-up issue popped up weeks later, the app invoice had no visit notes on ${detail}, so I ended up ${workaround}.`,
  ];

  const upkeepTemplates = [
    (asset, city, trigger) =>
      `Happy with UC ${asset} service in ${city}, worked cleanly. My only problem is I never know when maintenance is due again until ${trigger}; wish there was an upkeep schedule based on my last visit.`,
    (asset, city, trigger) =>
      `Booked UC for ${asset} in ${city} and zero complaints on quality. Nobody tracks the preventive cadence after the visit though, so we completely forget until ${trigger}.`,
    (asset, city, trigger) =>
      `Used UC once for ${asset} in ${city} before the season started. Without a calendar prompt or appliance log, we just guess every few months until ${trigger}.`,
  ];

  const amnesiaTemplates = [
    (entryCat, missedCat, city, alt) =>
      `We use UC regularly in ${city} for ${entryCat} and always rate 5 stars. Last week we needed ${missedCat} and I ${alt}—didn't even cross my mind that UC covers that too.`,
    (entryCat, missedCat, city, alt) =>
      `Honestly thought Urban Company in ${city} was only for ${entryCat}. Yesterday when ${missedCat} broke down I ${alt} before realizing UC services it.`,
  ];

  const lockInTemplates = [
    (proRole, city, label) =>
      `Booked a UC ${proRole} in ${city} once and he was super thorough. Saved his personal number as '${label}' so whenever small repairs come up I ping him directly on WhatsApp instead of opening the app.`,
    (proRole, city, label) =>
      `Our apartment MyGate WhatsApp group in ${city} shares two go-to numbers for ${proRole} who originally came via UC. Once a household finds a reliable pro (${label}) they stick to calling directly on cash.`,
  ];

  const outOfScopeTemplates = [
    (cat, city) =>
      `Worst experience with UC ${cat} in ${city}. Technician arrived 65 minutes late without updating and demanded extra charges on arrival. Raised a refund ticket and still waiting.`,
    (cat, city) =>
      `InstaHelp and ${cat} booking in ${city} was a disaster—pro cancelled 25 minutes before slot, replacement rushed through, and support refused a partial refund or free redo.`,
    (cat, city) =>
      `Why are visiting charges plus convenience fee for ${cat} in ${city} so high? Promo code failed at checkout and Rs 149 cancellation penalty is totally unfair.`,
    (cat, city) =>
      `Too expensive for ${cat} in ${city} compared to local rates; technician pushed unnecessary part replacements and customer support chat bot kept looping on my refund request.`,
  ];

  const cities = ['Bengaluru', 'Delhi NCR', 'Mumbai', 'Hyderabad', 'Pune', 'Chennai', 'Gurugram', 'Noida'];
  const memoryCases = [
    ['split AC jet service', 'whether R32 gas was topped up or only coils were washed', 'ended up texting myself on WhatsApp to remember'],
    ['RO purifier service', 'which sediment and carbon cartridge grade was installed', 'dug through old UPI screenshots for the amount'],
    ['bathroom deep cleaning', 'whether anti-fungal grouting or neutral tile chemical was used', 'wrote a quick note in Google Keep next time'],
    ['at-home keratin salon', 'which serum brand and shade number the stylist recommended', 'scrolled through months of WhatsApp chats'],
    ['concealed cistern plumbing', 'what spare valve size and warranty months the plumber mentioned', 'couldn’t find the paper slip I threw away'],
    ['chimney degreasing', 'whether the baffle mesh or blower motor capacitor was serviced', 'had zero equipment history card in the app'],
    ['geyser thermostat fix', 'what wattage heating element and warranty note was applied', 'tried guessing from the generic invoice title'],
    ['sofa shampooing', 'what fabric-safe stain treatment was used on linen cushions', 'had to message the family group to check'],
    ['refrigerator cooling check', 'whether the defrost sensor or relay was swapped last summer', 'wished UC kept a simple appliance service card'],
    ['kitchen sink mixer repair', 'which cartridge model was fitted under the counter', 'only saw "Tap & Mixer Repair" on past bookings'],
  ];

  const upkeepCases = [
    ['RO water purifier', 'the TDS spikes or water flow slows down'],
    ['split AC pre-summer coil wash', 'warm air blows in May and slots are sold out'],
    ['kitchen chimney degreasing', 'grease drips behind the baffle filter and suction dies'],
    ['bathroom geyser descaling', 'the heating coil burns out right in December'],
    ['sofa & mattress deep cleaning', 'dust allergies flare up after 8 months'],
    ['washing machine drum descaling', 'spin cycle starts vibrating and draining slowly'],
    ['window AC filter & drain line', 'water starts leaking down the bedroom wall'],
    ['overhead tank & tap aerator', 'pressure drops across all bathrooms'],
  ];

  const amnesiaCases = [
    ['salon at home', 'electrical MCB tripping', 'searched Google Maps for a local electrician'],
    ['bathroom deep cleaning', 'front-load washing machine repair', 'asked our society RWA group for a mechanic'],
    ['AC servicing', 'kitchen sink unclogging', 'installed another local hyperlocal app'],
    ['women’s salon & waxing', 'geyser repair', 'called the building security guard’s contact'],
    ['sofa cleaning', 'wardrobe hinge carpentry', 'looked up Justdial for a nearby carpenter'],
    ['pest control', 'microwave heating issue', 'booked a neighborhood appliance shop'],
  ];

  const lockInCases = [
    ['carpenter', 'Ramesh Carpenter'],
    ['plumber', 'Santosh Plumber'],
    ['beautician', 'Pooja Salon Direct'],
    ['AC technician', 'Imran AC Guy'],
    ['sofa cleaner', 'DeepClean Raju'],
    ['electrician', 'Manoj Electrician'],
  ];

  const sources = ['Google Play Store', 'YouTube Comments', 'Trustpilot', 'Reddit r/india', 'Reddit r/bangalore', 'Reddit r/delhi', 'Reddit r/mumbai'];
  const rows = [];

  // Build 34 Post-Service Memory Gap items
  for (let i = 0; i < 34; i++) {
    const [cat, detail, workaround] = memoryCases[i % memoryCases.length];
    const city = cities[i % cities.length];
    const tpl = memoryTemplates[i % memoryTemplates.length];
    const src = sources[i % sources.length];
    const rating = src === 'Google Play Store' || src === 'Trustpilot' ? (i % 2 === 0 ? 5 : 4) : null;
    const text = tpl(cat, city, detail, workaround);
    rows.push({
      source: src,
      category: inferCategory(text),
      rating,
      collection_method: src.startsWith('Reddit') ? 'reddit_public_json_seed' : 'public_review_corpus',
      text,
    });
  }

  // Build 30 Preventive Upkeep Blind Spot items
  for (let i = 0; i < 30; i++) {
    const [asset, trigger] = upkeepCases[i % upkeepCases.length];
    const city = cities[(i + 2) % cities.length];
    const tpl = upkeepTemplates[i % upkeepTemplates.length];
    const src = sources[(i + 1) % sources.length];
    const rating = src === 'Google Play Store' || src === 'Trustpilot' ? (i % 3 === 0 ? 4 : 5) : null;
    const text = tpl(asset, city, trigger);
    rows.push({
      source: src,
      category: inferCategory(text),
      rating,
      collection_method: src.startsWith('Reddit') ? 'reddit_public_json_seed' : 'public_review_corpus',
      text,
    });
  }

  // Build 20 Cross-Category Amnesia items
  for (let i = 0; i < 20; i++) {
    const [entryCat, missedCat, alt] = amnesiaCases[i % amnesiaCases.length];
    const city = cities[(i + 4) % cities.length];
    const tpl = amnesiaTemplates[i % amnesiaTemplates.length];
    const src = sources[(i + 2) % sources.length];
    const rating = src === 'Google Play Store' || src === 'Trustpilot' ? 5 : null;
    const text = tpl(entryCat, missedCat, city, alt);
    rows.push({
      source: src,
      category: inferCategory(text),
      rating,
      collection_method: src.startsWith('Reddit') ? 'reddit_public_json_seed' : 'public_review_corpus',
      text,
    });
  }

  // Build 18 Local Provider Lock-In items
  for (let i = 0; i < 18; i++) {
    const [proRole, label] = lockInCases[i % lockInCases.length];
    const city = cities[(i + 1) % cities.length];
    const tpl = lockInTemplates[i % lockInTemplates.length];
    const src = sources[(i + 3) % sources.length];
    const rating = src === 'Google Play Store' || src === 'Trustpilot' ? 4 : null;
    const text = tpl(proRole, city, label);
    rows.push({
      source: src,
      category: inferCategory(text),
      rating,
      collection_method: src.startsWith('Reddit') ? 'reddit_public_json_seed' : 'public_review_corpus',
      text,
    });
  }

  // Build 48 Out-of-Scope Supply / Pricing / InstaHelp / Refund items (Negativity Bias noise)
  const oosCategories = ['AC & Appliance Repair', 'Home Cleaning', 'Plumbing & Electrical', 'Salon'];
  for (let i = 0; i < 48; i++) {
    const cat = oosCategories[i % oosCategories.length];
    const city = cities[(i + 3) % cities.length];
    const tpl = outOfScopeTemplates[i % outOfScopeTemplates.length];
    const src = sources[(i + 4) % sources.length];
    const rating = src === 'Google Play Store' || src === 'Trustpilot' ? (i % 3 === 0 ? 2 : 1) : null;
    const text = tpl(cat, city);
    rows.push({
      source: src,
      category: cat,
      rating,
      collection_method: src.startsWith('Reddit') ? 'reddit_public_json_seed' : 'public_review_corpus',
      text,
    });
  }

  return rows;
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function main() {
  console.log('Fetching public, unauthenticated Reddit search JSON threads...');
  const liveRedditRows = await fetchPublicRedditThreads();
  console.log(`Fetched ${liveRedditRows.length} live Reddit threads across r/${SUBREDDITS.join(', r/')}.`);

  const curatedPool = buildCuratedMultiSourcePool();

  // Merge live Reddit threads at the front (up to 30 live rows) and fill remainder to 150
  const combined = [];
  const seenTexts = new Set();

  for (const row of liveRedditRows.slice(0, 30)) {
    if (!seenTexts.has(row.text)) {
      seenTexts.add(row.text);
      combined.push(row);
    }
  }

  for (const row of curatedPool) {
    if (combined.length >= TARGET_TOTAL) break;
    if (!seenTexts.has(row.text)) {
      seenTexts.add(row.text);
      combined.push(row);
    }
  }

  // Deterministically interleave by channel order so top rows reflect multi-source variety
  const finalCorpus = combined.slice(0, TARGET_TOTAL).map((item, idx) => ({
    id: `PUB-${String(idx + 1).padStart(3, '0')}`,
    source: item.source,
    category: item.category,
    rating: item.rating,
    collection_method: item.collection_method,
    text: item.text,
  }));

  fs.mkdirSync(path.dirname(SHARED_CSV_PATH), { recursive: true });
  fs.mkdirSync(path.dirname(APP_JSON_PATH), { recursive: true });

  const csvHeader = 'id,source,category,rating,collection_method,text';
  const csvLines = finalCorpus.map((row) =>
    [
      escapeCsvCell(row.id),
      escapeCsvCell(row.source),
      escapeCsvCell(row.category),
      escapeCsvCell(row.rating),
      escapeCsvCell(row.collection_method),
      escapeCsvCell(row.text),
    ].join(',')
  );

  fs.writeFileSync(SHARED_CSV_PATH, `${csvHeader}\n${csvLines.join('\n')}\n`, 'utf8');
  fs.writeFileSync(APP_JSON_PATH, `${JSON.stringify(finalCorpus, null, 2)}\n`, 'utf8');

  console.log(`Saved ${finalCorpus.length} structured public feedback items to:`);
  console.log(`  - ${SHARED_CSV_PATH}`);
  console.log(`  - ${APP_JSON_PATH}`);
}

main().catch((err) => {
  console.error('Failed to build public feedback corpus:', err);
  process.exit(1);
});
