# Abirham Demilew — Portfolio Rebuild (React + Node.js + Express + Supabase)

Modernized, full-stack implementation of [Abirham Demilew's Portfolio](https://my-portfolio-5amg.onrender.com). Rebuilt from vanilla static files into a robust, scalable architecture powered by **React 18 + Vite**, **Node.js + Express**, and **Supabase (PostgreSQL)** while preserving 100% of the original identity, colors, design, and 3D interactions.

---

## 🏗 Architecture Overview

```
My Portifolio/
├── client/                     # Frontend (React 18, Vite, React Router 6)
│   ├── public/                 # Static assets (profile.jpg, campuspc.jpg, Abirsh CV.pdf)
│   ├── src/
│   │   ├── components/         # Modular public portfolio components (Navbar, Hero, About, etc.)
│   │   │   └── admin/          # Admin portal components (Analytics, Messages, Projects, Users, Settings)
│   │   ├── context/            # React ThemeContext (Dark/Light mode)
│   │   ├── pages/              # PublicPortfolio.jsx and AdminPage.jsx
│   │   ├── styles/             # Exact brand CSS (portfolio.css, admin.css)
│   │   └── utils/              # 3D Tilt hook, analytics tracker
│   ├── index.html              # Vite entrypoint with SEO meta tags
│   └── vite.config.js          # Vite config with /api reverse proxy
│
├── server/                     # Backend API (Node.js, Express, Supabase Client)
│   ├── src/
│   │   ├── middleware/         # JWT authentication & Role-Based Access Control (RBAC)
│   │   ├── routes/             # REST endpoints (projects, messages, analytics, auth, settings)
│   │   ├── supabase.js         # Supabase client + local persistent fallback store
│   │   └── server.js           # Express app listening on port 5000
│   ├── .env                    # Environment variables
│   └── package.json            # Server dependencies
│
└── supabase/                   # Database scripts
    ├── schema.sql              # PostgreSQL tables, RLS policies, indexes
    └── seed.sql                # Initial data (all 6 projects, reviews, blog posts, admin user)
```

---

## 🚀 Quick Start (Local Development)

### 1. Start the Express Backend Server
In your terminal:
```bash
npm run dev:server
```
The server will start on `http://localhost:5000`.

### 2. Start the React Frontend Application
In a second terminal:
```bash
npm run dev:client
```
The client will start on `http://localhost:3000`.

Open your browser to:
- **Public Portfolio:** `http://localhost:3000`
- **Admin Dashboard:** `http://localhost:3000/admin`

---

## 🔐 Default Admin Credentials

- **URL:** `http://localhost:3000/admin`
- **Username:** `admin`
- **Password:** `admin123`
- **Role:** Super Admin (Full permissions: Analytics, Messages, Projects, User Management, Settings)

---

## 🗄 Connecting Your Live Supabase Project

The backend is built with smart fallback capability: it runs locally with full data out-of-the-box, and automatically connects to your live PostgreSQL database once you enter your Supabase keys:

1. Create a free project at [supabase.com](https://supabase.com).
2. In the Supabase Dashboard, go to the **SQL Editor**.
3. Copy and run the contents of `supabase/schema.sql` to generate all tables and security policies.
4. Run `supabase/seed.sql` to populate your portfolio projects, reviews, articles, and settings.
5. In the Supabase dashboard, go to **Project Settings -> API** and copy your **Project URL** and **service_role key** (or anon key).
6. Open `server/.env` and paste your keys:
   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
   ```
7. Restart the server (`npm run dev:server`). You will see:
   `[Database] Connected to Supabase PostgreSQL at: https://your-project.supabase.co`

---

## ✨ Features Preserved & Upgraded

| Feature | Original Implementation | Rebuilt Full-Stack Implementation |
| :--- | :--- | :--- |
| **Identity & Branding** | Green `#16a34a` color palette, dark mode | Preserved 100% in React with smooth ThemeContext |
| **3D Animations** | CSS 3D tech cube & card tilt math | Rebuilt into native React hooks (`use3DTilt`) and CSS |
| **Projects Gallery** | Hardcoded in HTML, manual edits | Dynamic from Supabase / Express API with category filters |
| **Contact Inquiries** | Saved only to visitor's browser | Persisted directly to PostgreSQL and viewable in Admin inbox |
| **Admin Panel** | Insecure client-side Base64 auth | Secure JWT & Bcrypt with RBAC (Super Admin, Admin, Viewer) |
| **Analytics** | Isolated per visitor in `localStorage` | Centralized visitor tracking, dwell times, and 7-day charts |
