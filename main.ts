import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const postsPath = join(repoDir, "POSTS.json");

// A post address is an X status URL: https://x.com/<handle>/status/<digits>
// (or the same on twitter.com, with an optional www./mobile. prefix, or
// /i/web/status/<digits>), with an optional query string or fragment after it.
const STATUS_URL = /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/(?:i\/web\/status\/\d+|[A-Za-z0-9_]+\/status\/\d+)(?:[?#].*)?$/;

function validate(data) {
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("top level must be an object with a posts array");
  }
  if (!Array.isArray(data.posts)) {
    throw new Error("posts must be an array");
  }
  if (data.posts.length < 1 || data.posts.length > 15) {
    throw new Error(`posts must hold 1 to 15 items, got ${data.posts.length}`);
  }
  const bad = data.posts.findIndex(
    (post) => typeof post !== "string" || !STATUS_URL.test(post),
  );
  if (bad >= 0) {
    throw new Error(
      `posts[${bad}] is not an x.com/twitter.com status URL: ${String(data.posts[bad])}`,
    );
  }
}

try {
  const raw = readFileSync(postsPath, "utf8");
  let data;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    throw new Error(`not valid JSON (${error.message})`);
  }
  validate(data);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "POSTS.json"), raw);
} catch (error) {
  console.error(`makefun-x-reposts-02: invalid POSTS.json: ${error.message}`);
  process.exitCode = 1;
}

