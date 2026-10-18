import React, { useState, useEffect } from 'react';
import { use3DTilt } from '../utils/use3DTilt';
import { getApiUrl } from '../utils/api';

function BlogCard({ post, index }) {
  const tiltRef = use3DTilt(8);

  const getGradient = (i) => {
    if (i === 0) return 'linear-gradient(135deg, #d4af37, #b8860b)';
    if (i === 1) return 'linear-gradient(135deg, #e5a93c, #996515)';
    return 'linear-gradient(135deg, #f59e0b, #78520a)';
  };

  const getIcon = (i) => {
    if (i === 0) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" style={{ width: '36px', height: '36px' }}>
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
      );
    }
    if (i === 1) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" style={{ width: '36px', height: '36px' }}>
          <rect x="5" y="2" width="14" height="20" rx="2" />
          <line x1="9" y1="7" x2="15" y2="7" />
          <line x1="9" y1="11" x2="15" y2="11" />
          <line x1="9" y1="15" x2="12" y2="15" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" style={{ width: '36px', height: '36px' }}>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4l3 3" />
      </svg>
    );
  };

  return (
    <div ref={tiltRef} className="blog-card">
      <div className="blog-img-wrap">
        <div className="blog-img-placeholder" style={{ background: getGradient(index) }}>
          {getIcon(index)}
        </div>
      </div>
      <div className="blog-content">
        <span className="blog-tag">{post.category}</span>
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
        <div className="blog-meta">
          <span>{post.published_date}</span>
          <span>{post.read_time}</span>
        </div>
      </div>
    </div>
  );
}

export default function Blog() {
  const [posts, setPosts] = useState([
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
  ]);

  useEffect(() => {
    fetch(getApiUrl('/api/blog'))
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length) {
          const unique = Array.from(new Map(data.map(p => [p.title, p])).values());
          setPosts(unique);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section id="blog" className="blog reveal visible">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Insights</span>
          <h2 className="section-title">Latest Articles</h2>
        </div>

        <div className="blog-grid">
          {posts.map((post, i) => (
            <BlogCard key={post.id} post={post} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
