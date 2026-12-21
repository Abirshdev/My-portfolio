import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../utils/api';

function BlogCard({ post }) {
  return (
    <div className="blog-card">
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
          {posts.map(post => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
