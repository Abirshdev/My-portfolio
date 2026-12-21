import React, { useEffect, useRef } from 'react';
import { useMedia, useReducedMotion } from '../utils/useMotion';

// A static layer moves as a unit on the compositor. No WebGL or idle frame loop.
const stars = Array.from({ length: 130 }, (_, i) => ({
  x: (37 + i * 733.13) % 1300,
  y: (73 + 2197 * Math.abs(Math.sin(i * 72.97))) % 850,
  r: i % 11 === 0 ? 1.8 : (i % 5 + 3) / 7,
}));

export default function StarField() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const small = useMedia('(max-width: 720px), (pointer: coarse)');

  useEffect(() => {
    if (small || reduced) return;
    const layer = ref.current;
    const hero = layer.parentElement;
    let frame;
    function move(event) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = hero.getBoundingClientRect();
        layer.style.transform = 'translate3d(' + ((event.clientX / box.width - 0.5) * 25)
          + 'px,' + (((event.clientY - box.top) / box.height - 0.5) * 22) + 'px,0)';
      });
    }
    function reset() {
      cancelAnimationFrame(frame);
      layer.style.removeProperty('transform');
    }
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', reset);
    return () => {
      reset();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', reset);
    };
  }, [reduced, small]);

  return (
    <div className="star-field" aria-hidden="true" ref={ref}>
      <svg viewBox="0 0 1300 850" preserveAspectRatio="none">
        {stars.slice(0, small ? 40 : stars.length).map(({ x, y, r }, i) => (
          <circle key={i} cx={x} cy={y} r={r} opacity={0.25 + i % 6 / 10} />
        ))}
      </svg>
    </div>
  );
}
