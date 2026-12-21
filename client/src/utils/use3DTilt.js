import { useEffect, useRef } from 'react';

export function use3DTilt(strength = 4) {
  const ref = useRef(null);
  useEffect(() => {
    const element = ref.current;
    const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame;
    function reset() {
      cancelAnimationFrame(frame);
      element.style.removeProperty('--rx');
      element.style.removeProperty('--ry');
      element.style.removeProperty('--spot-x');
      element.style.removeProperty('--spot-y');
    }
    function move(event) {
      if (!motion.matches || event.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        element.style.setProperty('--rx', (0.5 - y) * strength * 2 + 'deg');
        element.style.setProperty('--ry', (x - 0.5) * strength * 2 + 'deg');
        element.style.setProperty('--spot-x', x * 100 + '%');
        element.style.setProperty('--spot-y', y * 100 + '%');
      });
    }
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerleave', reset);
    motion.addEventListener('change', reset);
    return () => {
      reset();
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerleave', reset);
      motion.removeEventListener('change', reset);
    };
  }, []);
  return ref;
}
