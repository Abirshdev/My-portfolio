// Keep the animation optional. A section URL should always take priority.
export function shouldPlayIntro(hash, reduced, saveData) {
  return !reduced && !saveData && (!hash || hash === '#');
}

export const durationMs = 3200;
export const loadLimitMs = 2200;

// Use a square crop across both WebPs and the JPEG. The face is just left
// of center and above the midpoint. Texture coordinates start at bottom left.
export function portraitCrop(width, height) {
  const side = .79 * Math.min(width, height);
  const x = side / width;
  const y = side / height;
  return { repeat: [x, y], offset: [.47 - x / 2, .525 - y / 2] };
}

// Use the same timeline on high refresh rate displays and slow mobile GPUs.
export function introPose(seconds) {
  const t = Math.min(1, Math.max(0, seconds * 1000 / durationMs));
  const arrive = 1 - Math.pow(1 - Math.min(1, t / .66), 3);
  const depart = Math.pow(Math.max(0, (t - .87) / .13), 2);
  return {
    turn: -.47 * (1 - arrive) + .105 * Math.sin(t * 5.6 - 1),
    tilt: -.18 * (1 - arrive) + .06 * Math.sin(t * Math.PI),
    scale: 1 + .22 * arrive + .055 * depart,
    orbit: t * Math.PI * 1.25,
    glint: -1.8 + 3.8 * t,
  };
}
