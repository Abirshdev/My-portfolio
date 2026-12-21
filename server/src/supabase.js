import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import dotenv from 'dotenv';
dotenv.config();

// Polyfill global WebSocket for Node.js < 22
if (typeof globalThis.WebSocket === 'undefined') {
  globalThis.WebSocket = ws;
}

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseKey &&
  supabaseKey.trim().length > 0 &&
  !supabaseUrl.includes('your-project')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false
      },
      realtime: {
        transport: ws
      }
    })
  : null;

if (isSupabaseConfigured) {
  console.log('[Database] Connected to Supabase PostgreSQL at:', supabaseUrl);
} else {
  console.log('[Database] Supabase credentials not detected or placeholder. Running with persistent local fallback data store.');
}

// Initial seed data preserving 100% of the live portfolio
export const localStore = {
  projects: [
    {
      id: '1',
      name: 'Smart Hospital Queue Management',
      category: 'fullstack',
      description: 'Real-time hospital queue system for Ethiopian healthcare. Features queue tracking, department management, doctor/admin dashboards, and SMS notifications.',
      live_url: 'https://shqms.vercel.app',
      github_url: 'https://github.com/Abirshdev/SHQMS',
      tags: ['MongoDB', 'Express.js', 'React', 'Node.js', 'Socket.IO'],
      image_url: null,
      is_featured: true,
      status: 'live',
      display_order: 1,
      created_at: new Date('2025-05-01').toISOString()
    },
    {
      id: '2',
      name: 'Campus PC Entry & Exit Monitoring',
      category: 'fullstack',
      description: 'MERN stack app for managing PC entry/exit at Bahir Dar University. Admin auth, student registration, and real-time tracking.',
      live_url: 'https://campuspcsystem.onrender.com',
      github_url: 'https://github.com/Abirshdev/CampusPCSystem',
      tags: ['MongoDB', 'Express.js', 'Node.js', 'JavaScript'],
      image_url: '/campuspc.jpg',
      is_featured: true,
      status: 'live',
      display_order: 2,
      created_at: new Date('2025-04-20').toISOString()
    },
    {
      id: '3',
      name: 'Smart Grocery',
      category: 'fullstack',
      description: 'An intelligent grocery shopping app that helps users manage shopping lists, track items, and streamline their grocery experience with a clean modern UI.',
      live_url: 'https://smart-grocery-phi.vercel.app/',
      github_url: 'https://github.com/Abirshdev/SmartGrocery',
      tags: ['React', 'Node.js', 'MongoDB', 'Vercel'],
      image_url: null,
      is_featured: true,
      status: 'live',
      display_order: 3,
      created_at: new Date('2025-06-10').toISOString()
    },
    {
      id: '4',
      name: 'E-Commerce Platform',
      category: 'fullstack',
      description: 'A full-featured online shopping platform with cart, checkout, and payment integration.',
      live_url: '#',
      github_url: null,
      tags: ['React', 'Node.js', 'MongoDB'],
      image_url: null,
      is_featured: false,
      status: 'in_progress',
      display_order: 4,
      created_at: new Date('2025-03-15').toISOString()
    },
    {
      id: '5',
      name: 'Task Management App',
      category: 'fullstack',
      description: 'Collaborative task management tool with real-time updates and team features.',
      live_url: '#',
      github_url: null,
      tags: ['Vue.js', 'Firebase', 'CSS3'],
      image_url: null,
      is_featured: false,
      status: 'in_progress',
      display_order: 5,
      created_at: new Date('2025-02-10').toISOString()
    }
  ],
  testimonials: [
    {
      id: '1',
      author_name: 'Dr. Rahel T.',
      author_role: 'Medical Director, BDU Hospital',
      avatar_initials: 'DR',
      rating: 5,
      content: 'Abirham built our hospital queue system from scratch. His attention to real-time features and clean architecture was impressive. The system runs flawlessly.',
      display_order: 1
    },
    {
      id: '2',
      author_name: 'Ato Tesfaye M.',
      author_role: 'IT Department, Bahir Dar University',
      avatar_initials: 'AT',
      rating: 5,
      content: 'Excellent developer with great communication. He delivered the Campus PC monitoring system on time and the code quality was outstanding.',
      display_order: 2
    },
    {
      id: '3',
      author_name: 'Solomon A.',
      author_role: 'Startup Founder, Addis Ababa',
      avatar_initials: 'SM',
      rating: 5,
      content: 'Very skilled and professional. Abirham understands both technical requirements and business needs. Highly recommend for any full stack project.',
      display_order: 3
    }
  ],
  blog_posts: [
    {
      id: '1',
      title: 'Building Real-Time Apps with Socket.IO and React',
      category: 'MERN Stack',
      excerpt: 'Learn how to create live, event-driven features like notifications and queue systems using Socket.IO.',
      read_time: '5 min read',
      published_date: 'July 2025',
      display_order: 1
    },
    {
      id: '2',
      title: 'REST API Best Practices with Node.js & Express',
      category: 'Backend',
      excerpt: 'A guide to designing clean, scalable, and secure REST APIs for modern web applications.',
      read_time: '7 min read',
      published_date: 'June 2025',
      display_order: 2
    },
    {
      id: '3',
      title: 'Frontend Performance Tips That Actually Matter',
      category: 'Performance',
      excerpt: 'Practical techniques to dramatically speed up your React and Vue.js applications.',
      read_time: '6 min read',
      published_date: 'May 2025',
      display_order: 3
    }
  ],
  contact_messages: [],
  analytics_sessions: [],
  analytics_events: [],
  site_settings: {
    general: {
      name: 'Abirham Demilew',
      title: 'Full Stack Developer',
      email: 'abirhamdemilew@gmail.com',
      telegram: '@Abi2013',
      telegram_url: 'https://t.me/Abi2013',
      github_url: 'https://github.com/Abirshdev',
      linkedin_url: 'https://www.linkedin.com/in/abirham-demilew-68b690388',
      location: 'Bahir Dar, Ethiopia',
      cv_url: '/Abirsh CV.pdf',
      bio: 'I build scalable web applications and bring ideas to life through clean code, intuitive design, and modern technologies.'
    },
    branding: {
      profile_photo: '/profile.jpg',
      favicon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23d4af37'/%3E%3Ctext x='32' y='44' font-family='Arial,Helvetica,sans-serif' font-size='30' font-weight='bold' fill='%23ffffff' text-anchor='middle'%3EAD%3C/text%3E%3C/svg%3E"
    }
  },
  experiences: [
    {
      id: '1',
      title: 'Full Stack Lead Developer',
      company: 'Smart Hospital Queue Management (SHQMS)',
      period: '2024 - Present',
      location: 'Bahir Dar, Ethiopia',
      description: 'Architected and built real-time healthcare queue management system. Developed live doctor and patient dashboards, triage routing, and automated SMS queue notifications.',
      tags: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.IO'],
      status: 'active',
      display_order: 1
    },
    {
      id: '2',
      title: 'Full Stack Software Engineer',
      company: 'Campus PC Monitoring System',
      period: '2023 - 2024',
      location: 'Bahir Dar University',
      description: 'Engineered student PC check-in/check-out security tracking system. Built role-based access for gatekeepers, automated barcode validation, and real-time audit logs.',
      tags: ['MongoDB', 'Express', 'React', 'Node.js', 'Tailwind CSS'],
      status: 'completed',
      display_order: 2
    },
    {
      id: '3',
      title: 'MERN Stack & Mobile Web Specialist',
      company: 'Smart Grocery Solutions',
      period: '2023 - 2024',
      location: 'Freelance / Remote',
      description: 'Designed and deployed intelligent grocery shopping and inventory tracking application with instant budget calculations, offline cart persistence, and clean UI.',
      tags: ['React', 'Node.js', 'MongoDB', 'Vercel'],
      status: 'completed',
      display_order: 3
    }
  ],
  navigation_items: [
    { id: '1', title: 'Home', section_id: 'home', url: '#home', order: 0, is_visible: true, is_active: true },
    { id: '2', title: 'About', section_id: 'about', url: '#about', order: 1, is_visible: true, is_active: false },
    { id: '3', title: 'Experience', section_id: 'experience', url: '#experience', order: 2, is_visible: true, is_active: false },
    { id: '4', title: 'Projects', section_id: 'projects', url: '#projects', order: 3, is_visible: true, is_active: false },
    { id: '5', title: 'Skills', section_id: 'skills', url: '#skills', order: 4, is_visible: true, is_active: false },
    { id: '6', title: 'Reviews', section_id: 'testimonials', url: '#testimonials', order: 5, is_visible: true, is_active: false },
    { id: '7', title: 'Blog', section_id: 'blog', url: '#blog', order: 6, is_visible: true, is_active: false },
    { id: '8', title: 'Contact', section_id: 'contact', url: '#contact', order: 7, is_visible: true, is_active: false }
  ],
  activity_logs: [
    { id: '1', action: 'User Login', user: 'admin', ip: '127.0.0.1', details: 'Admin logged in successfully', created_at: new Date().toISOString() },
    { id: '2', action: 'Portfolio Rebuild', user: 'system', ip: '127.0.0.1', details: 'Upgraded to Gold & White luxury theme and purged old portfolio', created_at: new Date(Date.now() - 3600000).toISOString() },
    { id: '3', action: 'Deduplication', user: 'system', ip: '127.0.0.1', details: 'Cleaned redundant projects and reviews in database', created_at: new Date(Date.now() - 7200000).toISOString() }
  ],
  admin_users: [
    {
      id: '1',
      username: 'admin',
      password: 'admin123',
      role: 'superadmin',
      created_at: new Date().toISOString()
    }
  ]
};
