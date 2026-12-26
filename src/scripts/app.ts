/* Site-wide behaviour, loaded on every page by Layout.astro. Everything else is plain HTML.
   The pieces live in their own modules (toast, speech, favs-ui); this file wires them to the page. */
import { getShowZh, setShowZh } from "../lib/favs";
import { paintFavs, toggleFav, toggleSlangFav } from "./favs-ui";
import { listen } from "./speech";

// Apply stylesheets that were preloaded without blocking render (see Layout.astro).
document.querySelectorAll<HTMLLinkElement>("link[data-async-css]").forEach((l) => (l.rel = "stylesheet"));

// Chinese panel on phrase pages: reopen it if the visitor turned it on before.
const zhPanel = document.querySelector<HTMLDetailsElement>("details[data-zh]");
if (zhPanel) {
  zhPanel.open = getShowZh();
  zhPanel.addEventListener("toggle", () => setShowZh(zhPanel.open));
}

document.addEventListener("click", (e) => {
  const target = e.target as Element;
  let el: HTMLElement | null;
  if ((el = target.closest<HTMLElement>("[data-speak]"))) {
    listen(el.dataset.speak!, el.dataset.speakLang, el.dataset.audio);
  } else if ((el = target.closest<HTMLElement>("[data-fav]"))) {
    toggleFav(Number(el.dataset.fav));
  } else if ((el = target.closest<HTMLElement>("[data-slang-fav]"))) {
    toggleSlangFav(el.dataset.slangFav!);
  } else if (target.closest("[data-back]")) {
    // Go back when we came from this site; otherwise follow the link to home.
    // Compare origins exactly: a prefix match would also accept e.g. liftalk.pages.dev.example.com.
    if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) {
      e.preventDefault();
      history.back();
    }
  }
});

paintFavs();
