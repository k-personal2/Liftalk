/* Pre-rendered speech files in public/audio/. Named by a hash of language + text, so editing a phrase
   points it at a new file (and the generator can prune the old one). No imports: the generator script loads this directly. */
export function audioPath(text: string, lang = "en-US"): string {
  // FNV-1a, 32-bit: tiny, deterministic, plenty for a few hundred short phrases.
  let h = 0x811c9dc5;
  for (const ch of `${lang}\n${text}`) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `/audio/${lang}/${h.toString(16).padStart(8, "0")}.mp3`;
}
