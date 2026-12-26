/* The ☆ buttons: phrase stars ([data-fav], numeric ids) and slang stars ([data-slang-fav], string ids).
   Storage lives in lib/favs.ts; this file keeps every star on the page in step and tells pages (FAVS_EVENT) when it changed. */
import { FAVS_EVENT, getFavs, getSlangFavs, setFavs, setSlangFavs } from "../lib/favs";
import { toast } from "./toast";

function paintStar(btn: HTMLButtonElement, on: boolean) {
  btn.setAttribute("aria-pressed", String(on));
  btn.textContent = on ? "★" : "☆";
}

/** Phrase stars ([data-fav], numeric ids) and slang stars ([data-slang-fav], string ids) on the whole page. */
export function paintFavs() {
  const favs = getFavs();
  document.querySelectorAll<HTMLButtonElement>("[data-fav]").forEach((btn) => paintStar(btn, favs.includes(Number(btn.dataset.fav))));
  const slangFavs = getSlangFavs();
  document.querySelectorAll<HTMLButtonElement>("[data-slang-fav]").forEach((btn) => paintStar(btn, slangFavs.includes(btn.dataset.slangFav!)));
}

/** Adds the id if missing, removes it if present; returns whether it is saved now. */
function toggleIn<T>(list: T[], id: T): boolean {
  const i = list.indexOf(id);
  if (i > -1) list.splice(i, 1);
  else list.push(id);
  return i === -1;
}

function afterToggle(saved: boolean) {
  toast(saved ? "保存しました" : "保存を外しました");
  paintFavs();
  document.dispatchEvent(new CustomEvent(FAVS_EVENT));
}

export function toggleFav(id: number) {
  const favs = getFavs();
  const saved = toggleIn(favs, id);
  setFavs(favs);
  afterToggle(saved);
}

export function toggleSlangFav(id: string) {
  const favs = getSlangFavs();
  const saved = toggleIn(favs, id);
  setSlangFavs(favs);
  afterToggle(saved);
}
