import React from 'react';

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

export default function Blog({ posts }) {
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
