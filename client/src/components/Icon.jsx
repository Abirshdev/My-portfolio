import React from 'react';

const paths = {
  mail: 'M3 5h18v14H3zM3 5l9 8 9-8',
  send: 'M2 9 22 2l-7 20-4-9-9-4Zm9 4L22 2',
  terminal: 'M4 5l7 7-7 7m9 0h7',
  enter: 'M20 5v10H5m5-5-5 5 5 5',
  copy: 'M9 9h11v12H9zM5 16H3V3h11v2',
  star: 'm12 2 3 6.4 7 1-5 5 1 7-6-3.3-6 3.3 1-7-5-5 7-1Z',
  branch: 'M6 3v13m0 0a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5Zm0-2c7 0 12-2 12-6m0 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 1 0 0 5Z',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  external: 'M6 18 18 6M6 6h12v12',
  down: 'M12 3v17m-6-6 6 6 6-6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  menu: 'M3 7h18M3 17h18',
  close: 'M5 5l14 14M5 19 19 5',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M21 13a9 9 0 1 1-10-10 8 8 0 0 0 10 10Z',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  orbit: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18Z',
  pause: 'M8 5v14m8-14v14',
  play: 'M6 4v16l13-8z',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
};

export default function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
