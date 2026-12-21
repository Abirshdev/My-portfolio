// Keep the animation optional. A section URL should always take priority.
export function shouldPlayIntro(hash, reduced, saveData) {
  return !reduced && !saveData && (!hash || hash === '#');
}

export const durationMs = 3200;
export const loadLimitMs = 2200;

// Use the same timeline on high refresh rate displays and slow mobile GPUs.
export function introPose(seconds) {
  const t = Math.min(1, Math.max(0, seconds * 1000 / durationMs));
  const arrive = 1 - Math.pow(1 - Math.min(1, t / .66), 3);
  const depart = Math.pow(Math.max(0, (t - .87) / .13), 2);
  return {
    turn: -1.47 * (1 - arrive) + .16 * Math.sin(t * 5.6 - 1),
    tilt: -.46 * (1 - arrive) + .1 * Math.sin(t * Math.PI),
    scale: .62 + .38 * arrive + .14 * depart,
    orbit: t * Math.PI * 1.25,
    glint: -1.8 + 3.8 * t,
  };
}
