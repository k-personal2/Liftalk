import { CATEGORIES, PHRASES, type Category, type Phrase } from "../data/phrases";

/** Minimum `detail` for a phrase page to be indexed. Anything shorter fails the build instead of silently staying noindex. */
export const PHRASE_DETAIL_MIN = { sceneChars: 60, dialogLines: 2 };

for (const p of PHRASES) {
  const d = p.detail;
  if (!d) continue;
  const problems = [
    [...d.scene].length < PHRASE_DETAIL_MIN.sceneChars && `scene は${PHRASE_DETAIL_MIN.sceneChars}字以上`,
    d.dialog.length < PHRASE_DETAIL_MIN.dialogLines && `dialog は${PHRASE_DETAIL_MIN.dialogLines}行以上`,
    !d.dialog.some((l) => l.who === "them") && "dialog に相手（them）の行が必要",
  ].filter(Boolean);
  if (problems.length) throw new Error(`Phrase ${p.id} の detail が足りません: ${problems.join("、")}`);
}

/** Phrase pages are indexed (and in the sitemap) only once they carry a `detail`; the thin ones stay noindex. */
export const isIndexable = (p: Pick<Phrase, "detail">): boolean => p.detail !== undefined;

export const getCategory = (id: string): Category =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];

export const getPhrase = (id: number): Phrase | undefined =>
  PHRASES.find((p) => p.id === id);

export const phrasesIn = (catId: string): Phrase[] =>
  PHRASES.filter((p) => p.cat === catId);

export const phraseUrl = (p: Pick<Phrase, "id">) => `/phrase/${p.id}/`;
export const categoryUrl = (c: Pick<Category, "id">) => `/category/${c.id}/`;
export const searchUrl = (q: string) => `/search/?q=${encodeURIComponent(q)}`;

/** Matches English, Japanese, category names and tags (tags also match when contained in the query). */
export function searchPhrases(q: string): Phrase[] {
  const raw = q.trim();
  if (!raw) return [];
  const s = raw.toLowerCase();
  return PHRASES.filter((p) => {
    const c = getCategory(p.cat);
    return (
      p.en.toLowerCase().includes(s) ||
      p.ja.includes(raw) ||
      c.name.toLowerCase().includes(s) ||
      c.ja.includes(raw) ||
      p.tags.some((t) => {
        const tl = t.toLowerCase();
        return tl.includes(s) || s.includes(tl);
      })
    );
  });
}

/** Pairs each Han character in `zh` with its pinyin syllable for <ruby>; punctuation passes through.
 *  Throws at build time if the counts drift apart, so a bad edit can never ship misaligned ruby. */
export function zhRuby(p: Pick<Phrase, "id" | "zh" | "pinyin">): { text: string; rt?: string }[] {
  const syllables = p.pinyin.split(/\s+/);
  let i = 0;
  const tokens = [...p.zh].map((ch) => (/\p{Script=Han}/u.test(ch) ? { text: ch, rt: syllables[i++] } : { text: ch }));
  if (i !== syllables.length || tokens.some((t) => t.rt === undefined && /\p{Script=Han}/u.test(t.text))) {
    throw new Error(`Phrase ${p.id}: ${i} Han characters but ${syllables.length} pinyin syllables`);
  }
  return tokens;
}

/** First N phrases form the Study deck. */
export const STUDY_POOL = PHRASES.slice(0, 12);

/** Level shown like a piste sign: shape + colour + word (never colour alone). */
export const LEVELS: Record<string, { cls: "green" | "red" | "black"; ja: string }> = {
  Beginner: { cls: "green", ja: "初級" },
  Intermediate: { cls: "red", ja: "中級" },
  Advanced: { cls: "black", ja: "上級" },
};
export const levelOf = (level: string) => LEVELS[level] ?? LEVELS.Beginner;

/** Today's phrase: one per calendar day (visitor's local date), the same for everyone on that date,
 *  plus the next few phrases for "More for today". */
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const MORE_TODAY = 6;
export function todayInfo(d = new Date()) {
  const y = d.getFullYear(), m = d.getMonth() + 1, dd = d.getDate();
  const pad = (n: number) => String(n).padStart(2, "0");
  const index = Math.floor(Date.UTC(y, m - 1, dd) / 86400000) % PHRASES.length;
  return {
    index,
    phrase: PHRASES[index],
    more: Array.from({ length: MORE_TODAY }, (_, k) => PHRASES[(index + k + 1) % PHRASES.length]),
    date: `${m}.${pad(dd)}`,
    day: DAYS[d.getDay()],
    iso: `${y}-${pad(m)}-${pad(dd)}`,
  };
}
