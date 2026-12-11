#!/usr/bin/env node
/**
 * Scans src/data/** for all YouTube video IDs across formats:
 *   1. CHAPTER_VIDEOS entries: { "id": "<youtubeId>", ... }
 *   2. Direct fields: "youtubeId": "<youtubeId>" / youtubeId: "..."
 *   3. Full YouTube watch/embed/youtu.be/i.ytimg.com URLs
 * Queries YouTube's oEmbed endpoint for each unique ID and writes a report
 * WITHOUT modifying src/data/**.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_OUT_PATH = 'reports/youtube-check.json';
const CONCURRENCY = 6;
const REQUEST_TIMEOUT_MS = 10_000;
const OEMBED_BASE = 'https://www.youtube.com/oembed';

function parseArgs(argv) {
  let outPath = DEFAULT_OUT_PATH;
  let limit = Infinity;
  let failOnBroken = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--out' && argv[i + 1]) {
      outPath = argv[i + 1];
      i += 1;
    } else if (arg === '--limit' && argv[i + 1]) {
      const parsed = Number(argv[i + 1]);
      if (Number.isFinite(parsed) && parsed > 0) limit = parsed;
      i += 1;
    } else if (arg === '--fail-on-broken') {
      failOnBroken = true;
    }
  }
  return { outPath, limit, failOnBroken };
}

function walkFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (/\.(ts|tsx|js|mjs|json)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function addOccurrence(foundMap, id, source) {
  const cleanId = id.trim();
  if (!/^[A-Za-z0-9_-]{11}$/.test(cleanId)) return;
  const existing = foundMap.get(cleanId);
  if (existing) {
    if (!existing.sources.includes(source)) {
      existing.sources.push(source);
    }
  } else {
    foundMap.set(cleanId, { id: cleanId, sources: [source] });
  }
}

export function extractYoutubeIdsFromData(dataDir = 'src/data') {
  const foundMap = new Map();
  const files = walkFiles(dataDir);

  for (const filePath of files) {
    const rel = path.relative(process.cwd(), filePath).replace(/\\/g, '/');
    const content = fs.readFileSync(filePath, 'utf8');

    // Format 1: CHAPTER_VIDEOS block entries -> { "id": "<11-char-id>", ... }
    const chapterVideosMatch = content.match(
      /CHAPTER_VIDEOS[\s\S]*?(?=\nexport const |\nexport function |\n\}\s*;)/
    );
    if (chapterVideosMatch) {
      for (const m of chapterVideosMatch[0].matchAll(
        /["']?id["']?\s*:\s*["']([A-Za-z0-9_-]{11})["']/g
      )) {
        addOccurrence(foundMap, m[1], `${rel}#CHAPTER_VIDEOS.id`);
      }
    }

    // Format 2: Explicit "youtubeId" or "videoId" property on chapters/courses/lessons
    for (const m of content.matchAll(
      /["']?(?:youtubeId|videoId)["']?\s*:\s*["']([A-Za-z0-9_-]{11})["']/g
    )) {
      addOccurrence(foundMap, m[1], `${rel}#youtubeId`);
    }

    // Format 3: Full YouTube / youtu.be / embed / ytimg URLs
    const urlPatterns = [
      /youtube\.com\/watch\?[^"'\s`]*v=([A-Za-z0-9_-]{11})/g,
      /youtu\.be\/([A-Za-z0-9_-]{11})/g,
      /youtube(?:-nocookie)?\.com\/embed\/([A-Za-z0-9_-]{11})/g,
      /i\.ytimg\.com\/vi\/([A-Za-z0-9_-]{11})\//g,
    ];
    for (const pattern of urlPatterns) {
      for (const m of content.matchAll(pattern)) {
        addOccurrence(foundMap, m[1], `${rel}#url`);
      }
    }
  }

  return [...foundMap.values()];
}

async function checkSingleYoutubeId(entry) {
  const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(entry.id)}`;
  const oembedUrl = `${OEMBED_BASE}?url=${encodeURIComponent(watchUrl)}&format=json`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(oembedUrl, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (res.ok) {
      const meta = await res.json().catch(() => null);
      return {
        id: entry.id,
        status: 'ok',
        httpStatus: res.status,
        title: typeof meta?.title === 'string' ? meta.title : undefined,
        author: typeof meta?.author_name === 'string' ? meta.author_name : undefined,
        sources: entry.sources,
      };
    }

    return {
      id: entry.id,
      status:
        res.status === 404 || res.status === 401 || res.status === 403 ? 'unavailable' : 'error',
      httpStatus: res.status,
      sources: entry.sources,
    };
  } catch (err) {
    return {
      id: entry.id,
      status: 'network_error',
      httpStatus: null,
      error: err instanceof Error ? err.message : String(err),
      sources: entry.sources,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIdx = 0;

  async function runWorker() {
    while (true) {
      const idx = nextIdx;
      nextIdx += 1;
      if (idx >= items.length) break;
      results[idx] = await worker(items[idx]);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => runWorker());
  await Promise.all(workers);
  return results;
}

async function main() {
  const { outPath, limit, failOnBroken } = parseArgs(process.argv.slice(2));
  const allEntries = extractYoutubeIdsFromData('src/data');
  const entries = Number.isFinite(limit) ? allEntries.slice(0, limit) : allEntries;

  console.log(
    `Found ${allEntries.length} unique YouTube IDs in src/data (checking ${entries.length})...`
  );
  const results = await runPool(entries, CONCURRENCY, checkSingleYoutubeId);

  const ok = results.filter((r) => r.status === 'ok');
  const unavailable = results.filter((r) => r.status === 'unavailable');
  const errors = results.filter((r) => r.status === 'error' || r.status === 'network_error');

  const report = {
    checkedAt: new Date().toISOString(),
    endpoint: OEMBED_BASE,
    totalUniqueIdsFound: allEntries.length,
    totalChecked: results.length,
    summary: {
      ok: ok.length,
      unavailable: unavailable.length,
      errors: errors.length,
    },
    unavailable,
    errors,
    ok,
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  console.log(
    `YouTube check complete -> ok: ${ok.length}, unavailable: ${unavailable.length}, errors: ${errors.length}`
  );
  console.log(`Report written to ${outPath}`);

  if (failOnBroken && unavailable.length > 0) {
    process.exitCode = 1;
  }
}

const isDirectRun =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
