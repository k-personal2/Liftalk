/* Pure text helpers for the slang dictionary. No data imports, so the /slang/ page script stays tiny
 * (the cards are pre-rendered; the browser only needs `fold` for the query). */

/** Fold text for search so that width, case, accents, hiragana/katakana and separators don't matter:
 *  "じゃぱう" finds ジャパウ, "blue bird" finds Bluebird day, "apres" finds Après. */
export function fold(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60))
    .replace(/[\s・\-‐–—\/()!?'’.,、。]/g, "")
    .normalize("NFC");
}

/** What a Listen button reads for a term: some voices say "slash" for "/", and brackets only need a pause.
 *  "Chunder / Crud" → "Chunder, Crud", "Apres (Après-ski)" → "Apres, Après-ski". */
export const speakText = (term: string): string =>
  term.replace(/\s*[\/(]\s*/g, ", ").replace(/\s*\)\s*/g, "").trim();
