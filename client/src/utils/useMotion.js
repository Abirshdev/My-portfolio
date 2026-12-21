import { useEffect, useState } from 'react';

export function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');

export function useInView(ref, rootMargin = '0px') {
  const [visible, setVisible] = useState(!('IntersectionObserver' in window));
  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return visible;
}

export function useReveals(ref) {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !('IntersectionObserver' in window)) return;
    const items = ref.current.querySelectorAll('main > section:not(#home)');
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.remove('pending-reveal');
        observer.unobserve(target);
      }
    }, { rootMargin: '0px 0px 30px' });
    items.forEach(item => {
      if (item.getBoundingClientRect().top > window.innerHeight) {
        item.classList.add('pending-reveal');
        observer.observe(item);
      }
    });
    return () => {
      observer.disconnect();
      items.forEach(item => item.classList.remove('pending-reveal'));
    };
  }, [ref, reduced]);
}
