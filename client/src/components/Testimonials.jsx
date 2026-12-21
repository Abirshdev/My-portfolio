import React from 'react';

function TestimonialCard({ item }) {

  return (
    <div className="testimonial-card">
      {Number.isInteger(item.rating) && item.rating > 0 && item.rating <= 5 &&
        <div className="testimonial-stars" role="img" aria-label={item.rating + ' out of 5 stars'}>
          {'★'.repeat(item.rating)}
        </div>}
      <p className="testimonial-text">"{item.content}"</p>
      <div className="testimonial-author">
        <div className="testimonial-avatar">{item.avatar_initials}</div>
        <div>
          <strong>{item.author_name}</strong>
          <span>{item.author_role}</span>
        </div>
      </div>
    </div>
  );
}

export default function Testimonials({ reviews }) {
  return (
    <section id="testimonials" className="testimonials reveal visible">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Reviews</span>
          <h2 className="section-title">What People Say</h2>
        </div>

        <div className="testimonials-grid">
          {reviews.map(item => (
            <TestimonialCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
