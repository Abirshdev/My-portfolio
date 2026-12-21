import { useEffect, useState } from 'react';
import { getApiUrl } from './api';

const experiences = [
  {
    id: '1',
    title: 'Full Stack Lead Developer',
    company: 'Smart Hospital Queue Management (SHQMS)',
    period: '2024 - Present',
    location: 'Bahir Dar, Ethiopia',
    description: 'Architected and built a real-time healthcare queue management platform for Ethiopian regional hospitals. Developed live doctor and triage dashboards, automated SMS patient notifications, and queue routing reducing average wait times by 40%.',
    tags: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.IO']
  },
  {
    id: '2',
    title: 'Full Stack Software Engineer',
    company: 'Campus PC Monitoring System',
    period: '2023 - 2024',
    location: 'Bahir Dar University',
    description: 'Engineered student PC check-in/check-out security tracking system for university campus gates. Implemented barcode validation, role-based authorization for security officers, and real-time audit logging.',
    tags: ['MongoDB', 'Express', 'React', 'Node.js', 'Tailwind CSS']
  },
  {
    id: '3',
    title: 'MERN Stack & Mobile Web Specialist',
    company: 'Smart Grocery Solutions',
    period: '2023 - 2024',
    location: 'Freelance / Remote',
    description: 'Designed and deployed intelligent grocery shopping and inventory tracking application with instant budget calculations, offline cart persistence, and clean UI.',
    tags: ['React', 'Node.js', 'MongoDB', 'Vercel']
  }
];

const reviews = [
  {
    id: '1',
    author_name: 'Dr. Rahel T.',
    author_role: 'Medical Director, BDU Hospital',
    avatar_initials: 'DR',
    rating: 5,
    content: 'Abirham built our hospital queue system from scratch. His attention to real-time features and clean architecture was impressive. The system runs flawlessly.'
  },
  {
    id: '2',
    author_name: 'Ato Tesfaye M.',
    author_role: 'IT Department, Bahir Dar University',
    avatar_initials: 'AT',
    rating: 5,
    content: 'Excellent developer with great communication. He delivered the Campus PC monitoring system on time and the code quality was outstanding.'
  },
  {
    id: '3',
    author_name: 'Solomon A.',
    author_role: 'Startup Founder, Addis Ababa',
    avatar_initials: 'SM',
    rating: 5,
    content: 'Very skilled and professional. Abirham understands both technical requirements and business needs. Highly recommend for any full stack project.'
  }
];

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
    experiences: useFeed('/api/experience', experiences),
    reviews: useFeed('/api/testimonials', reviews, 'author_name'),
    posts: useFeed('/api/blog', posts, 'title'),
  };
}
