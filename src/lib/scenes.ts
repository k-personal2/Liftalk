/* Scene mode core: typed access to scenes/rescue/areas JSON, {slot} replacement per area, and free/season-pass gating.
 * No DOM or Node APIs, so it runs at build time (Astro frontmatter, scripts/gen-audio.ts) and in the browser alike.
 * Importing it ships all three JSON files, Pro content included — see docs/scenes-architecture.md before using it client-side. */
import scenesJson from "../data/scenes.json" with { type: "json" };
import rescueJson from "../data/rescue.json" with { type: "json" };
import areasJson from "../data/areas.json" with { type: "json" };

export type Phase = "boarding" | "background" | "local" | "farewell";
export type SlotName = "food" | "onsen" | "snow" | "run";
export type AreaId = "general" | "niseko" | "hakuba" | "furano" | "zao" | "nozawa";
export type RescueCategoryId = "misheard" | "stuck" | "wrapUp";
/** "season" = paid season pass. Kept as a union so a future tier (e.g. "trial") is a one-line change. */
export type Plan = "free" | "season";

export interface Reply {
  en: string;
  ja: string;
  /** All-purpose reaction the user can say back. */
  reactionEn: string;
  reactionJa: string;
}

export interface Step {
  stepId: string;
  phase: Phase;
  timingLabel: string;
  situationHint: string;
  userPhraseEn: string;
  userPhraseJa: string;
  /** Katakana guide. May contain {slot}, replaced by the candidate's own katakana. */
  phoneticHint: string;
  expectedReplies: Reply[];
  isPro: boolean;
}

export interface Scene {
  sceneId: string;
  slug: string;
  title: string;
  titleEn: string;
  /** Search-facing page title: the situation in the words people search with. */
  seoTitle: string;
  summary: string;
  steps: Step[];
}

export interface RescuePhrase {
  id: string;
  en: string;
  ja: string;
  phoneticHint: string;
  isPro: boolean;
}

export interface RescueCategory {
  categoryId: RescueCategoryId;
  label: string;
  labelEn: string;
  hint: string;
  phrases: RescuePhrase[];
}

export interface SlotCandidate {
  en: string;
  ja: string;
  phoneticHint: string;
  note: string;
}

export interface Area {
  areaId: AreaId;
  name: string;
  nameEn: string;
  isPro: boolean;
  /** Area pages only (not "general"): a short, area-specific lead paragraph. */
  intro?: string;
  /** Slang ids (src/data/slang.json) shown on the area page; checked at build time by lib/slang.ts. */
  slang?: string[];
  slots: Record<SlotName, SlotCandidate[]>;
}

/** Which candidate to use per slot (index into the area's list; wraps around). Missing = first candidate. */
export type SlotPicks = Partial<Record<SlotName, number>>;

export const PHASES = scenesJson.phases as { phase: Phase; timingLabel: string }[];
export const SCENES = scenesJson.scenes as Scene[];
export const RESCUE = rescueJson.categories as RescueCategory[];
export const AREAS = areasJson.areas as Area[];
export const SLOT_NAMES = Object.keys(areasJson.slots) as SlotName[];
export const SLOTS = areasJson.slots as Record<SlotName, { label: string; grammar: string }>;
export const DEFAULT_AREA_ID = areasJson.defaultAreaId as AreaId;

const SLOT_RE = /\{(\w+)\}/g;

/** Slot names used in a text, in order of first appearance. */
export function slotsIn(text: string): SlotName[] {
  return [...new Set([...text.matchAll(SLOT_RE)].map((m) => m[1] as SlotName))];
}

/** Every text of a step that may hold a {slot}, with the candidate field that fills it. */
function stepTexts(step: Step): { text: string; variant: keyof Omit<SlotCandidate, "note"> }[] {
  return [
    { text: step.userPhraseEn, variant: "en" },
    { text: step.userPhraseJa, variant: "ja" },
    { text: step.phoneticHint, variant: "phoneticHint" },
    ...step.expectedReplies.flatMap((r) => [
      { text: r.en, variant: "en" as const },
      { text: r.ja, variant: "ja" as const },
      { text: r.reactionEn, variant: "en" as const },
      { text: r.reactionJa, variant: "ja" as const },
    ]),
  ];
}

/* ---------- Validation: runs once on import, so a bad edit fails `astro build` instead of shipping. ---------- */

function assertData() {
  const errors: string[] = [];
  const order = PHASES.map((p) => p.phase).join();
  const stepIds = new Set<string>();

  for (const scene of SCENES) {
    if (!scene.seoTitle) errors.push(`Scene ${scene.sceneId}: seoTitle is required`);
    if (scene.steps.map((s) => s.phase).join() !== order) errors.push(`Scene ${scene.sceneId}: steps must be ${order}`);
    for (const step of scene.steps) {
      if (stepIds.has(step.stepId)) errors.push(`Duplicate stepId ${step.stepId}`);
      stepIds.add(step.stepId);
      const n = step.expectedReplies.length;
      if (n < 2 || n > 3) errors.push(`${step.stepId}: expectedReplies must have 2–3 items (has ${n})`);
      for (const { text } of stepTexts(step)) {
        for (const slot of slotsIn(text)) {
          if (!SLOT_NAMES.includes(slot)) errors.push(`${step.stepId}: unknown slot {${slot}} in "${text}"`);
        }
      }
    }
  }

  for (const area of AREAS) {
    if (area.areaId !== DEFAULT_AREA_ID && !area.intro) errors.push(`Area ${area.areaId}: intro is required for its page`);
    for (const slot of SLOT_NAMES) {
      if (!area.slots[slot]?.length) errors.push(`Area ${area.areaId}: slot "${slot}" needs at least one candidate`);
    }
  }
  if (!AREAS.some((a) => a.areaId === DEFAULT_AREA_ID && !a.isPro)) errors.push(`Default area "${DEFAULT_AREA_ID}" must exist and be free`);

  const phraseIds = new Set<string>();
  for (const cat of RESCUE) {
    if (!cat.phrases.some((p) => !p.isPro)) errors.push(`Rescue ${cat.categoryId}: needs at least one free phrase`);
    for (const p of cat.phrases) {
      if (phraseIds.has(p.id)) errors.push(`Duplicate rescue id ${p.id}`);
      phraseIds.add(p.id);
    }
  }

  if (errors.length) throw new Error(`Scene data is invalid:\n- ${errors.join("\n- ")}`);
}
assertData();

/* ---------- Lookup ---------- */

export const getScene = (sceneId: string): Scene | undefined => SCENES.find((s) => s.sceneId === sceneId);
export const getSceneBySlug = (slug: string): Scene | undefined => SCENES.find((s) => s.slug === slug);
export const getRescue = (id: RescueCategoryId): RescueCategory => RESCUE.find((c) => c.categoryId === id)!;
export const getArea = (id: string): Area => AREAS.find((a) => a.areaId === id) ?? getArea(DEFAULT_AREA_ID);

/** Scenes that have a practice page. Add an id here to publish the next one. */
const PRACTICE_SCENE_IDS = ["01", "02", "03", "04", "05", "06"];
export const PRACTICE_SCENES = SCENES.filter((s) => PRACTICE_SCENE_IDS.includes(s.sceneId));
export const scenesUrl = "/scenes/";
export const sceneUrl = (s: Pick<Scene, "slug">) => `/scenes/${s.slug}/`;

/** Every real area gets a public page (search traffic first); "general" is the area-neutral wording, not a place. */
export const AREA_PAGES = AREAS.filter((a) => a.areaId !== DEFAULT_AREA_ID);
export const areasUrl = "/areas/";
export const areaUrl = (a: Pick<Area, "areaId">) => `/areas/${a.areaId}/`;

/* ---------- Gating ---------- */

/** Off while the site is tested as a free static site: every isPro flag is ignored and nothing is locked.
 *  Turn on only together with the Pro data endpoint (docs/scenes-architecture.md §3). */
export const PAYWALL_ENABLED = false;

/** Content gate. UI-only until Pro data is served from an authenticated endpoint (see docs). */
export const isUnlocked = (item: { isPro: boolean }, plan: Plan): boolean =>
  !PAYWALL_ENABLED || !item.isPro || plan === "season";

/** "free": every step open. "teaser": some steps open. Used for list badges. */
export function sceneTier(scene: Scene): "free" | "teaser" | "pro" {
  const free = scene.steps.filter((s) => !s.isPro).length;
  return free === scene.steps.length ? "free" : free > 0 ? "teaser" : "pro";
}

/** Areas the plan may use; a stored Pro area falls back to the default after the pass expires. */
export const areasFor = (plan: Plan): Area[] => AREAS.filter((a) => isUnlocked(a, plan));
export const effectiveArea = (areaId: string, plan: Plan): Area => {
  const area = getArea(areaId);
  return isUnlocked(area, plan) ? area : getArea(DEFAULT_AREA_ID);
};

/* ---------- Slot replacement ---------- */

export function pickCandidate(area: Area, slot: SlotName, picks: SlotPicks = {}): SlotCandidate {
  const list = area.slots[slot];
  return list[(picks[slot] ?? 0) % list.length];
}

export function fill(text: string, variant: keyof Omit<SlotCandidate, "note">, area: Area, picks: SlotPicks = {}): string {
  return text.replace(SLOT_RE, (_, slot: SlotName) => pickCandidate(area, slot, picks)[variant]);
}

/** The step with every {slot} filled for the area: what the Kanpe and Practice screens render. */
export function resolveStep(step: Step, area: Area, picks: SlotPicks = {}): Step & { slots: SlotName[] } {
  const f = (text: string, v: Parameters<typeof fill>[1]) => fill(text, v, area, picks);
  return {
    ...step,
    userPhraseEn: f(step.userPhraseEn, "en"),
    userPhraseJa: f(step.userPhraseJa, "ja"),
    phoneticHint: f(step.phoneticHint, "phoneticHint"),
    expectedReplies: step.expectedReplies.map((r) => ({
      en: f(r.en, "en"),
      ja: f(r.ja, "ja"),
      reactionEn: f(r.reactionEn, "en"),
      reactionJa: f(r.reactionJa, "ja"),
    })),
    // Lets the UI show "swap" buttons and the candidate's note only where a slot was used.
    slots: [...new Set(stepTexts(step).flatMap(({ text }) => slotsIn(text)))],
  };
}

/* ---------- Audio ---------- */

/** Every English line a Listen button can play, across all areas and candidates.
 *  For scripts/gen-audio.ts (pre-rendered mp3) and the Service Worker precache list. */
export function speakableTexts(scope: { plan: Plan } = { plan: "season" }): string[] {
  const out = new Set<string>();
  const areas = areasFor(scope.plan);
  const add = (text: string) => {
    const slots = slotsIn(text);
    if (!slots.length) return void out.add(text);
    for (const area of areas) {
      // Cartesian product over the slots this text uses (in practice one slot per line).
      let combos: SlotPicks[] = [{}];
      for (const slot of slots) combos = combos.flatMap((c) => area.slots[slot].map((_, i) => ({ ...c, [slot]: i })));
      for (const picks of combos) out.add(fill(text, "en", area, picks));
    }
  };
  for (const scene of SCENES) {
    for (const step of scene.steps) {
      if (!isUnlocked(step, scope.plan)) continue;
      add(step.userPhraseEn);
      for (const r of step.expectedReplies) {
        add(r.en);
        add(r.reactionEn);
      }
    }
  }
  for (const cat of RESCUE) for (const p of cat.phrases) if (isUnlocked(p, scope.plan)) out.add(p.en);
  // Area pages read each local word aloud on its own.
  for (const area of areas) for (const slot of SLOT_NAMES) for (const c of area.slots[slot]) out.add(c.en);
  return [...out];
}
