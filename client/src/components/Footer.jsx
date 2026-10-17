import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="logo-icon">AD</span>
            <span>Abirham Demilew</span>
          </div>

          <p className="footer-copy">
            &copy; {currentYear} Abirham Demilew. All rights reserved.
          </p>

          <Link to="/admin" className="admin-link" title="Admin Panel">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px' }}>
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
