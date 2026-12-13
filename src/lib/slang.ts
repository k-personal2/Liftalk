/* Slang dictionary (/slang/): typed access to src/data/slang.json and its links to phrases.
 * Build time only (Astro frontmatter, scripts/gen-audio.ts): importing it ships the whole JSON, so page scripts use slang-text.ts.
 * Imports carry .ts so Node can load this file directly for the audio generator. */
import data from "../data/slang.json" with { type: "json" };
import { PHRASES, type Phrase } from "../data/phrases.ts";
import { fold } from "./slang-text.ts";
import { AREAS, DEFAULT_AREA_ID, PRACTICE_SCENES, getArea, resolveStep, type Area, type Scene } from "./scenes.ts";

export type SlangCategoryId = "snow" | "riding" | "gear_body" | "vibe";

export interface Slang {
  /** Its own page (/slang/send-it/), its anchor on /slang/ and the key saved in favourites: keep it stable. */
  id: string;
  term: string;
  /** Katakana guide to the pronunciation. */
  phonetic: string;
  category: SlangCategoryId;
  meaningJa: string;
  literalMeaning: string;
  exampleEn: string;
  exampleJa: string;
  replyEn: string;
  replyJa: string;
  /** Case-insensitive RegExp source finding phrases that use the term; those phrases link here and vice versa. */
  match?: string;
}

export const SLANG_CATEGORIES = data.categoryList as { id: "all" | SlangCategoryId; label: string }[];
export const SLANG = data.slangs as Slang[];
export const RESCUE = data.rescueTip;

// Fail the build on a bad edit rather than shipping a card that can't be filtered or linked.
const ids = new Set<string>();
for (const s of SLANG) {
  if (!/^[a-z0-9-]+$/.test(s.id) || ids.has(s.id)) throw new Error(`slang.json: bad or duplicate id "${s.id}"`);
  if (!SLANG_CATEGORIES.some((c) => c.id === s.category)) throw new Error(`slang.json: ${s.id} has unknown category "${s.category}"`);
  ids.add(s.id);
}

export const SLANG_PATH = "/slang/";
/** The term's own page: one URL per term so "JAPOW 意味" can land on a page about JAPOW. */
export const slangUrl = (s: Pick<Slang, "id">) => `${SLANG_PATH}${s.id}/`;
export const getSlang = (id: string): Slang | undefined => SLANG.find((s) => s.id === id);
/** Other terms in the same category, for "more like this" links. */
export const relatedSlang = (s: Slang, n = 6): Slang[] => SLANG.filter((x) => x.category === s.category && x.id !== s.id).slice(0, n);
export const slangCategoryLabel = (id: SlangCategoryId) => SLANG_CATEGORIES.find((c) => c.id === id)!.label;

/** Text the search box is matched against (English spelling, katakana reading, meaning), pre-folded at build time. */
export const searchKey = (s: Slang) => fold([s.term, s.phonetic, s.meaningJa, s.literalMeaning].join("|"));

const MATCHERS = SLANG.flatMap((s) => (s.match ? [{ slang: s, re: new RegExp(s.match, "i") }] : []));

/** Phrases that use a slang term, and the terms used in a phrase. */
export const phrasesUsing = (s: Slang): Phrase[] => {
  const m = MATCHERS.find((x) => x.slang === s);
  return m ? PHRASES.filter((p) => m.re.test(p.en)) : [];
};
export const termsIn = (p: Phrase): Slang[] => MATCHERS.filter((m) => m.re.test(p.en)).map((m) => m.slang);

/* ---------- Links between the dictionary, the gondola scenes and the area pages ---------- */

/** Every English line of a scene as its practice page shows it (area-neutral wording). */
function sceneEnglish(scene: Scene): string {
  const area = getArea(DEFAULT_AREA_ID);
  return scene.steps
    .map((st) => resolveStep(st, area))
    .flatMap((st) => [st.userPhraseEn, ...st.expectedReplies.flatMap((r) => [r.en, r.reactionEn])])
    .join("\n");
}
const SCENE_TERMS = new Map(PRACTICE_SCENES.map((sc) => [sc.sceneId, MATCHERS.filter((m) => m.re.test(sceneEnglish(sc))).map((m) => m.slang)]));

/** Slang heard in a scene's conversation, and the published scenes where a term comes up. */
export const slangInScene = (scene: Scene): Slang[] => SCENE_TERMS.get(scene.sceneId) ?? [];
export const scenesUsing = (s: Slang): Scene[] => PRACTICE_SCENES.filter((sc) => slangInScene(sc).includes(s));

/** Slang listed on an area page. Unknown ids fail the build. */
export function slangForArea(area: Area): Slang[] {
  return (area.slang ?? []).map((id) => {
    const s = getSlang(id);
    if (!s) throw new Error(`areas.json: ${area.areaId} lists unknown slang "${id}"`);
    return s;
  });
}
/** Areas whose page lists the term. */
export const areasWithSlang = (s: Slang): Area[] => AREAS.filter((a) => a.slang?.includes(s.id));
// Check every area's list once at load, not only when its page happens to render.
AREAS.forEach(slangForArea);
