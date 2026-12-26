/* "Listen" buttons: play the pre-rendered file, or fall back to the browser's speech engine.
   Most of the branches below are workarounds for real devices (iOS Safari, Chrome on macOS); see the comments before changing them. */
import { audioPath } from "../lib/audio";
import { toast } from "./toast";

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
export function listen(text: string, lang: string | undefined, src: string | undefined) {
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

/** Point a Listen button ([data-speak]) at new text, e.g. when a page swaps the phrase it shows.
 *  Audio files exist for every phrase or for none (npm run audio), so keep data-audio only if the build set one. */
export function setSpeakText(btn: HTMLElement, text: string) {
  btn.dataset.speak = text;
  if (btn.dataset.audio) btn.dataset.audio = audioPath(text);
}
