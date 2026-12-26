/* The one toast at the bottom of the screen (#toast in Layout.astro, a polite live region). */
const toastEl = document.getElementById("toast")!;
let toastTimer: number | undefined;

export function toast(msg: string) {
  toastEl.textContent = msg;
  toastEl.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove("is-on"), 1500);
}
