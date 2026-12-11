// Entry program for boost-x-daily-20261210-2000 (Node 22, standard library only).
//
// The entry itself is the four quote posts listed in POSTS.json, made from
// @sjwlowic on X, each quoting a different one of @makefunai's newest posts
// and carrying @makefunai, a make.fun link and the play code in its own
// words; each quoted make.fun post is liked from the same account. The house
// reads POSTS.json from this repository and the posts' reposts, quotes and
// likes from X, so all this program has to do is hand POSTS.json over: it
// validates the list, copies it to the output directory and exits 0.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POST_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
const parsed = JSON.parse(raw) as { posts?: unknown };
const posts = parsed.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error('POSTS.json must name between 1 and 4 posts');
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== 'string' || !POST_URL.test(post)) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
}
if (new Set(posts).size !== posts.length) {
  console.error('POSTS.json names the same post twice');
  process.exit(1);
}
const handles = new Set(posts.map((post) => (post as string).split('/')[3].toLowerCase()));
if (handles.size !== 1) {
  console.error('all posts must come from one X account');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), raw);
console.log(`handed over ${posts.length} posts:`);
for (const post of posts) console.log(`  ${post}`);
