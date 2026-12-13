/* Renders every "Listen" text to public/audio/<lang>/<hash>.mp3 with Google Cloud Text-to-Speech.
 *
 *   npm run audio            # create only missing files, delete files no phrase uses any more
 *   npm run audio -- --force # re-render everything (e.g. after changing the voice)
 *
 * Needs GOOGLE_TTS_API_KEY in .env (see .env.example). Files are committed, so the Cloudflare build never calls the API.
 * Runs on Node 24+ directly (built-in TypeScript type stripping), no extra dependencies. */
import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { PHRASES } from "../src/data/phrases.ts";
import { RESCUE as SLANG_RESCUE, SLANG } from "../src/lib/slang.ts";
import { speakText } from "../src/lib/slang-text.ts";
import { audioPath } from "../src/lib/audio.ts";
import { speakableTexts } from "../src/lib/scenes.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");
const AUDIO_DIR = join(PUBLIC, "audio");
const FORCE = process.argv.includes("--force");

// Site lang → Google voice. Override with env vars to try other voices without editing code.
const VOICES: Record<string, { languageCode: string; name: string }> = {
  "en-US": { languageCode: "en-US", name: process.env.TTS_VOICE_EN || "en-US-Neural2-F" },
  "zh-CN": { languageCode: "cmn-CN", name: process.env.TTS_VOICE_ZH || "cmn-CN-Wavenet-A" },
};
// Slightly slower than normal so learners can catch each word (matches the old speechSynthesis rate).
const SPEAKING_RATE = 0.9;

// Every text a Listen button can play: phrase English + Chinese, slang terms/examples/replies, scene/rescue lines (every area variant), area words.
const items = new Map<string, { text: string; lang: string }>();
const add = (text: string, lang: string) => {
  const path = audioPath(text, lang);
  const prev = items.get(path);
  if (prev && prev.text !== text) throw new Error(`Hash collision: "${prev.text}" and "${text}" → ${path}`);
  items.set(path, { text, lang });
};
for (const p of PHRASES) {
  add(p.en, "en-US");
  add(p.zh, "zh-CN");
}
for (const s of SLANG) {
  add(speakText(s.term), "en-US");
  add(s.exampleEn, "en-US");
  add(s.replyEn, "en-US");
}
add(SLANG_RESCUE.phraseEn, "en-US");
for (const t of speakableTexts()) add(t, "en-US");

const exists = (f: string) => stat(f).then(() => true, () => false);
const fileOf = (path: string) => join(PUBLIC, path);

const todo: [string, { text: string; lang: string }][] = [];
for (const entry of items) if (FORCE || !(await exists(fileOf(entry[0])))) todo.push(entry);

const key = process.env.GOOGLE_TTS_API_KEY;
if (todo.length && !key) {
  console.error(`${todo.length} file(s) to render, but GOOGLE_TTS_API_KEY is not set. Add it to .env (see .env.example).`);
  process.exit(1);
}

async function synthesize(text: string, lang: string): Promise<Buffer> {
  const res = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
    method: "POST",
    // Key in a header, not the URL, so it never lands in logs or shell history.
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key! },
    body: JSON.stringify({
      input: { text },
      voice: VOICES[lang],
      audioConfig: { audioEncoding: "MP3", speakingRate: SPEAKING_RATE },
    }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  const { audioContent } = (await res.json()) as { audioContent: string };
  return Buffer.from(audioContent, "base64");
}

// A few requests at a time: fast enough, well under the API's per-minute quota.
let done = 0;
const queue = [...todo];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let job; (job = queue.shift()); ) {
      const [path, { text, lang }] = job;
      const out = fileOf(path);
      await mkdir(dirname(out), { recursive: true });
      await writeFile(out, await synthesize(text, lang));
      console.log(`[${++done}/${todo.length}] ${lang} ${text}`);
    }
  }),
);

// Drop files whose text was edited or removed, so stale audio never ships.
let pruned = 0;
for (const lang of await readdir(AUDIO_DIR).catch(() => [] as string[])) {
  for (const name of await readdir(join(AUDIO_DIR, lang))) {
    const path = "/" + relative(PUBLIC, join(AUDIO_DIR, lang, name)).split("\\").join("/");
    if (!items.has(path)) {
      await rm(fileOf(path));
      pruned++;
    }
  }
}

console.log(`Done: ${done} rendered, ${items.size - done} already up to date, ${pruned} stale removed.`);
