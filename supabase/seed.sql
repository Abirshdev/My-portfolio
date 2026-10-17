-- ==============================================================================
-- Seed Data for Abirham Demilew Portfolio
-- Preserves 100% of the active portfolio projects, reviews, blog, and identity
-- ==============================================================================

-- Seed Projects
INSERT INTO projects (name, category, description, live_url, github_url, tags, image_url, is_featured, display_order)
VALUES
(
    'Smart Hospital Queue Management',
    'fullstack',
    'Real-time hospital queue system for Ethiopian healthcare. Features queue tracking, department management, doctor/admin dashboards, and SMS notifications.',
    'https://shqms.vercel.app',
    'https://github.com/Abirshdev/SHQMS',
    ARRAY['MongoDB', 'Express.js', 'React', 'Node.js', 'Socket.IO'],
    NULL,
    TRUE,
    1
),
(
    'Campus PC Entry & Exit Monitoring',
    'fullstack',
    'MERN stack app for managing PC entry/exit at Bahir Dar University. Admin auth, student registration, and real-time tracking.',
    'https://campuspcsystem.onrender.com',
    'https://github.com/Abirshdev/CampusPCSystem',
    ARRAY['MongoDB', 'Express.js', 'Node.js', 'JavaScript'],
    '/campuspc.jpg',
    TRUE,
    2
),
(
    'Smart Grocery',
    'fullstack',
    'An intelligent grocery shopping app that helps users manage shopping lists, track items, and streamline their grocery experience with a clean modern UI.',
    'https://smart-grocery-phi.vercel.app/',
    'https://github.com/Abirshdev/SmartGrocery',
    ARRAY['React', 'Node.js', 'MongoDB', 'Vercel'],
    NULL,
    TRUE,
    3
),
(
    'E-Commerce Platform',
    'fullstack',
    'A full-featured online shopping platform with cart, checkout, and payment integration.',
    '#',
    NULL,
    ARRAY['React', 'Node.js', 'MongoDB'],
    NULL,
    FALSE,
    4
),
(
    'Task Management App',
    'fullstack',
    'Collaborative task management tool with real-time updates and team features.',
    '#',
    NULL,
    ARRAY['Vue.js', 'Firebase', 'CSS3'],
    NULL,
    FALSE,
    5
),
(
    'Portfolio Website',
    'frontend',
    'Modern, responsive portfolio with smooth animations, dark mode, analytics, and admin panel.',
    'https://my-portfolio-5amg.onrender.com',
    NULL,
    ARRAY['React', 'Vite', 'Node.js', 'Supabase'],
    NULL,
    FALSE,
    6
)
ON CONFLICT DO NOTHING;

-- Seed Testimonials
INSERT INTO testimonials (author_name, author_role, avatar_initials, rating, content, display_order)
VALUES
(
    'Dr. Rahel T.',
    'Medical Director, BDU Hospital',
    'DR',
    5,
    'Abirham built our hospital queue system from scratch. His attention to real-time features and clean architecture was impressive. The system runs flawlessly.',
    1
),
(
    'Ato Tesfaye M.',
    'IT Department, Bahir Dar University',
    'AT',
    5,
    'Excellent developer with great communication. He delivered the Campus PC monitoring system on time and the code quality was outstanding.',
    2
),
(
    'Solomon A.',
    'Startup Founder, Addis Ababa',
    'SM',
    5,
    'Very skilled and professional. Abirham understands both technical requirements and business needs. Highly recommend for any full stack project.',
    3
)
ON CONFLICT DO NOTHING;

-- Seed Blog Posts
INSERT INTO blog_posts (title, category, excerpt, read_time, published_date, display_order)
VALUES
(
    'Building Real-Time Apps with Socket.IO and React',
    'MERN Stack',
    'Learn how to create live, event-driven features like notifications and queue systems using Socket.IO.',
    '5 min read',
    'July 2025',
    1
),
(
    'REST API Best Practices with Node.js & Express',
    'Backend',
    'A guide to designing clean, scalable, and secure REST APIs for modern web applications.',
    '7 min read',
    'June 2025',
    2
),
(
    'Frontend Performance Tips That Actually Matter',
    'Performance',
    'Practical techniques to dramatically speed up your React and Vue.js applications.',
    '6 min read',
    'May 2025',
    3
)
ON CONFLICT DO NOTHING;

-- Seed Site Settings
INSERT INTO site_settings (key, value)
VALUES
(
    'general',
    '{
        "name": "Abirham Demilew",
        "title": "Full Stack Developer",
        "email": "abirhamdemilew@gmail.com",
        "telegram": "@Abi2013",
        "telegram_url": "https://t.me/Abi2013",
        "github_url": "https://github.com/Abirshdev",
        "linkedin_url": "https://www.linkedin.com/in/abirham-demilew-68b690388",
        "location": "Bahir Dar, Ethiopia",
        "cv_url": "/Abirsh CV.pdf",
        "bio": "I build scalable web applications and bring ideas to life through clean code, intuitive design, and modern technologies."
    }'::jsonb
),
(
    'branding',
    '{
        "profile_photo": "/profile.jpg",
        "favicon": "data:image/svg+xml,%3Csvg xmlns=''http://www.w3.org/2000/svg'' viewBox=''0 0 64 64''%3E%3Crect width=''64'' height=''64'' rx=''14'' fill=''%2316a34a''/%3E%3Ctext x=''32'' y=''44'' font-family=''Arial,Helvetica,sans-serif'' font-size=''30'' font-weight=''bold'' fill=''%23fff'' text-anchor=''middle''%3EAD%3C/text%3E%3C/svg%3E"
    }'::jsonb
)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Seed Default Admin User
-- Password: admin123 (hashed with bcrypt)
INSERT INTO admin_users (username, password_hash, role)
VALUES
(
    'admin',
    '$2b$10$w8uQe9g9xQ3N3qF3k9P1QeJz.m4J0P.y6u8.O4W8gC/f2Q8H.Y3u6', -- bcrypt hash for admin123
    'superadmin'
)
ON CONFLICT (username) DO NOTHING;
