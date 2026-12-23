/* Site-wide behaviour: listen, save, back, toast. Everything else is plain HTML. */
import { FAVS_EVENT, getFavs, getShowZh, getSlangFavs, setFavs, setShowZh, setSlangFavs } from "../lib/favs";

// Apply stylesheets that were preloaded without blocking render (see Layout.astro).
document.querySelectorAll<HTMLLinkElement>("link[data-async-css]").forEach((l) => (l.rel = "stylesheet"));

// Chinese panel on phrase pages: reopen it if the visitor turned it on before.
const zhPanel = document.querySelector<HTMLDetailsElement>("details[data-zh]");
if (zhPanel) {
  zhPanel.open = getShowZh();
  zhPanel.addEventListener("toggle", () => setShowZh(zhPanel.open));
}

const toastEl = document.getElementById("toast")!;
let toastTimer: number | undefined;

export function toast(msg: string) {
  toastEl.textContent = msg;
  toastEl.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove("is-on"), 1500);
}

// Held so the engine can't garbage-collect an utterance while it is still speaking.
let utterance: SpeechSynthesisUtterance | null = null;

// WebKit (iOS 17+): treat page audio like a media player so a tapped "Listen" isn't swallowed by the ambient/ringer route.
const nav = navigator as Navigator & { audioSession?: { type: string } };
if (nav.audioSession) nav.audioSession.type = "playback";

// ?debug: on-screen speech log for checking real devices without a Mac attached.
const debugEl = new URLSearchParams(location.search).has("debug") ? document.createElement("pre") : null;
if (debugEl) {
  debugEl.style.cssText =
    "position:fixed;top:0;left:0;right:0;z-index:99;max-height:45vh;overflow:auto;margin:0;padding:8px;background:#000c;color:#0f0;font:12px/1.4 monospace;white-space:pre-wrap";
  document.body.append(debugEl);
}
function log(msg: string) {
  if (debugEl) debugEl.textContent += `${new Date().toLocaleTimeString()} ${msg}\n`;
}

// Chrome fills the voice list asynchronously and returns [] until then, so a first tap would fall back to the
// system default voice (on macOS that plays through the OS speech output, which can be silent). Load it up front.
if ("speechSynthesis" in window) {
  speechSynthesis.getVoices();
  speechSynthesis.addEventListener?.("voiceschanged", () => speechSynthesis.getVoices());
}

function speak(text: string, lang = "en-US", useDefaultVoice = false) {
  if (!("speechSynthesis" in window)) {
    toast("音声に未対応のブラウザです");
    return;
  }
  const synth = speechSynthesis;
  // getVoices() can be empty until the list loads; only bail out when we know the language is missing.
  const voices = synth.getVoices();
  const norm = (l: string) => l.toLowerCase().replace("_", "-");
  const base = lang.slice(0, 2);
  const matches = voices.filter((v) => norm(v.lang).startsWith(base));
  log(`voices=${voices.length} ${base}=${matches.length} [${matches.slice(0, 4).map((v) => v.name).join(", ")}] session=${nav.audioSession?.type ?? "n/a"} speaking=${synth.speaking} pending=${synth.pending} paused=${synth.paused}`);
  if (voices.length && !matches.length) {
    toast(base === "zh" ? "この端末には中国語の音声がありません" : "この言語の音声がありません");
    return;
  }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.9;
  // Chrome: its own "Google …" voices play through the tab like any other audio, unlike OS voices.
  // iOS's default pick for a bare lang can be a novelty/Eloquence voice that plays silence on the web,
  // so prefer Apple's standard voices there (built-in "compact" first). Otherwise the system default is used.
  const exact = matches.filter((x) => norm(x.lang) === norm(lang));
  let voice = useDefaultVoice ? undefined :
    exact.find((x) => !x.localService && x.name.startsWith("Google")) ??
    exact.find((x) => x.voiceURI.startsWith("com.apple.voice.compact.")) ??
    exact.find((x) => x.voiceURI.startsWith("com.apple.voice.")) ??
    matches.find((x) => x.voiceURI.startsWith("com.apple.voice."));
  if (debugEl) {
    // ?debug&voice=<name or voiceURI>: force one voice to find which ones actually make sound on this device.
    const want = new URLSearchParams(location.search).get("voice");
    if (want) voice = voices.find((x) => x.name === want || x.voiceURI === want) ?? voice;
    log(`voice=${voice ? voice.voiceURI : "(system default)"}${want ? ` (asked "${want}")` : ""}`);
    log(`${lang} voices: ${exact.map((x) => x.voiceURI).join(" | ")}`);
  }
  if (voice) u.voice = voice;
  utterance = u;
  u.onend = () => {
    log("onend");
    if (utterance === u) utterance = null;
  };
  u.onstart = () => log("onstart");
  // "interrupted"/"canceled" are our own cancel(); anything else is worth surfacing.
  u.onerror = (e) => {
    log(`onerror ${e.error}`);
    if (e.error === "interrupted" || e.error === "canceled") return;
    // Google voices are streamed: when offline (or the service fails) retry once with the device's own voice.
    if (u.voice && !u.voice.localService) return speak(text, lang, true);
    toast(`音声を再生できませんでした（${e.error}）`);
  };
  // iOS Safari silently drops an utterance queued in the same tick as cancel(),
  // so only cancel when something is playing, and queue the new one after it settles.
  if (synth.speaking || synth.pending) {
    synth.cancel();
    setTimeout(() => synth.speak(u), 60);
  } else {
    // iOS can leave the queue paused after the tab was backgrounded.
    synth.resume();
    synth.speak(u);
  }
  setTimeout(() => log(`+500ms speaking=${synth.speaking} pending=${synth.pending}`), 500);
  // No "playing" toast: the live region would be read out over the phrase itself. Only failures are announced.
}

// One shared element: a new tap replaces whatever is playing.
let player: HTMLAudioElement | undefined;

/** Play the pre-rendered file when there is one (reliable on iOS, same voice everywhere); otherwise synthesize. */
function listen(text: string, lang: string | undefined, src: string | undefined) {
  if (!src) return speak(text, lang);
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  player ??= new Audio();
  player.src = src;
  player
    .play()
    .then(() => log(`audio ${src}`))
    .catch((err: DOMException) => {
      // AbortError = a newer tap replaced this one; nothing to do.
      if (err.name === "AbortError") return;
      // Missing file (not generated yet) or blocked playback: fall back to the speech engine.
      log(`audio failed ${err.name} → speechSynthesis`);
      speak(text, lang);
    });
}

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

function toggleFav(id: number) {
  const favs = getFavs();
  const saved = toggleIn(favs, id);
  setFavs(favs);
  afterToggle(saved);
}

function toggleSlangFav(id: string) {
  const favs = getSlangFavs();
  const saved = toggleIn(favs, id);
  setSlangFavs(favs);
  afterToggle(saved);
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
