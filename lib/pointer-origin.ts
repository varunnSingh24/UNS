/**
 * Remembers where the visitor last pressed (or which control they last activated from the keyboard), so a
 * dialog or viewer that opens in response can grow out of that spot rather than out of nowhere.
 */
let last: { x: number; y: number; at: number } | null = null;
let installed = false;

function install() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  window.addEventListener(
    "pointerdown",
    (e) => {
      last = { x: e.clientX, y: e.clientY, at: performance.now() };
    },
    { capture: true, passive: true }
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const el = document.activeElement;
      if (!(el instanceof HTMLElement) || el === document.body) return;
      const r = el.getBoundingClientRect();
      last = { x: r.left + r.width / 2, y: r.top + r.height / 2, at: performance.now() };
    },
    { capture: true }
  );
}

install();

/** The last press, if it happened within `maxAge` milliseconds. */
export function recentOrigin(maxAge = 1500) {
  install();
  if (!last || performance.now() - last.at > maxAge) return null;
  return { x: last.x, y: last.y };
}

/**
 * Callback ref for an element that animates in with `scale`: points its transform-origin at the last press.
 * The centre is measured from the box as drawn (a scale around the default centre doesn't move it) and the
 * size from offsetWidth/Height, which ignore transforms, so the result is right even mid-animation.
 */
export function originFromLastPress(el: HTMLElement | null) {
  if (!el) return;
  const o = recentOrigin();
  if (!o) return;
  // Measure around the default centre; an origin left by an earlier call would skew the box.
  el.style.transformOrigin = "";
  const r = el.getBoundingClientRect();
  const left = r.left + r.width / 2 - el.offsetWidth / 2;
  const top = r.top + r.height / 2 - el.offsetHeight / 2;
  el.style.transformOrigin = `${Math.round(o.x - left)}px ${Math.round(o.y - top)}px`;
}
