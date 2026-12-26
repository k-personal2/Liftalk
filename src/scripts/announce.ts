/** Screen-reader announcements for live filtering: write to a role="status" element only once typing pauses,
 *  so each keystroke doesn't trigger a new announcement. Returns a function to call on every change. */
export function createAnnouncer(el: HTMLElement, delay = 500): (message: string) => void {
  let timer: number | undefined;
  return (message) => {
    clearTimeout(timer);
    timer = window.setTimeout(() => (el.textContent = message), delay);
  };
}
