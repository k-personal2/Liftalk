/* Build time only (Astro frontmatter): the speech file's URL if `npm run audio` has generated it, else undefined.
   Buttons without data-audio go straight to speechSynthesis, so a missing file never costs a failed fetch
   (on iOS, speech started after that async failure can lose the tap and stay silent). */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { audioPath } from "./audio";

export function audioSrc(text: string, lang?: string): string | undefined {
  const path = audioPath(text, lang);
  return existsSync(join(process.cwd(), "public", path)) ? path : undefined;
}
