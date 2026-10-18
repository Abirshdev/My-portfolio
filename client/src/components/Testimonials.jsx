import React, { useState, useEffect } from 'react';
import { use3DTilt } from '../utils/use3DTilt';
import { getApiUrl } from '../utils/api';

function TestimonialCard({ item }) {
  const tiltRef = use3DTilt(8);

  return (
    <div ref={tiltRef} className="testimonial-card">
      <div className="testimonial-stars">
        {'★'.repeat(item.rating || 5)}
      </div>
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

export default function Testimonials() {
  const [reviews, setReviews] = useState([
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
  ]);

  useEffect(() => {
    fetch(getApiUrl('/api/testimonials'))
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length) {
          const unique = Array.from(new Map(data.map(t => [t.author_name, t])).values());
          setReviews(unique);
        }
      })
      .catch(() => {});
  }, []);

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
