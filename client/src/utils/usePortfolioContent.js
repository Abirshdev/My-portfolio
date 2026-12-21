import { useEffect, useState } from 'react';
import { getApiUrl } from './api';
import { buildTimeline, publicReviews } from '../data/resume';

const empty = [];
const posts = [
  {
    id: '1',
    title: 'Building Real-Time Apps with Socket.IO and React',
    category: 'MERN Stack',
    excerpt: 'Learn how to create live, event-driven features like notifications and queue systems using Socket.IO.',
    read_time: '5 min read',
    published_date: 'July 2025'
  },
  {
    id: '2',
    title: 'REST API Best Practices with Node.js & Express',
    category: 'Backend',
    excerpt: 'A guide to designing clean, scalable, and secure REST APIs for modern web applications.',
    read_time: '7 min read',
    published_date: 'June 2025'
  },
  {
    id: '3',
    title: 'Frontend Performance Tips That Actually Matter',
    category: 'Performance',
    excerpt: 'Practical techniques to dramatically speed up your React and Vue.js applications.',
    read_time: '6 min read',
    published_date: 'May 2025'
  }
];

// Both the page and terminal read one copy of each feed, even while offline.
function useFeed(path, fallback, uniqueBy) {
  const [rows, setRows] = useState(fallback);
  useEffect(() => {
    const controller = new AbortController();
    fetch(getApiUrl(path), { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (controller.signal.aborted || !Array.isArray(data) || !data.length) return;
        setRows(uniqueBy ? [...new Map(data.map(row => [row[uniqueBy], row])).values()] : data);
      })
      .catch(() => { /* Keep the bundled content on network errors. */ });
    return () => controller.abort();
  }, [path, fallback, uniqueBy]);
  return rows;
}

export default function usePortfolioContent() {
  return {
    experiences: buildTimeline(useFeed('/api/experience', empty)),
    reviews: publicReviews(useFeed('/api/testimonials', empty, 'author_name')),
    posts: useFeed('/api/blog', posts, 'title'),
  };
}
