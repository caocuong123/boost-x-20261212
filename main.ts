// Boost X entry helper: checks POSTS.json, then copies it to the output dir.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The grader points these at the bot folder and a fresh output folder.
const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

// A valid entry lists between one and four quote posts on x.com.
const POST_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function fail(message: string): never {
  console.error(`boost-x entry: ${message}`);
  process.exit(1);
}

// Read and parse the posts file from the bot directory.
const sourcePath = join(botDir, "POSTS.json");
if (!existsSync(sourcePath)) fail(`POSTS.json not found in ${botDir}`);
const raw = readFileSync(sourcePath, "utf8");

let data: unknown;
try {
  data = JSON.parse(raw);
} catch {
  fail("POSTS.json is not valid JSON");
}

const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) fail('POSTS.json must contain a "posts" array');
if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1-4 posts, found ${posts.length}`);
}
for (const post of posts) {
  if (typeof post !== "string" || !POST_URL.test(post)) {
    fail(`invalid post URL: ${String(post)}`);
  }
}

// Copy the validated file into the output directory for grading.
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), raw);
console.log(`boost-x entry: copied POSTS.json with ${posts.length} post(s)`);
