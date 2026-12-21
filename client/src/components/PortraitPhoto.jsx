import React from 'react';

// Both the hero and intro request the same responsive image.
export default function PortraitPhoto({ name, onLoad, onError }) {
  return (
    <picture>
      <source type="image/webp" srcSet="/portrait-480.webp 480w, /portrait-880.webp 880w"
        sizes="(max-width: 720px) 55vw, 400px" />
      <img src="/profile.jpg" width="880" height="813" alt={name} fetchpriority="high"
        onLoad={onLoad} onError={onError} />
    </picture>
  );
}
