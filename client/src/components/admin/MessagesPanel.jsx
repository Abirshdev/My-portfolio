import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../../utils/api';

export default function MessagesPanel({ canManage = true, onUnreadChange }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = () => {
    const token = localStorage.getItem('adm_token');
    fetch(getApiUrl('/api/messages'), {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(data => {
        setMessages(data);
        const unread = (data || []).filter(m => !m.is_read).length;
        if (onUnreadChange) onUnreadChange(unread);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching messages:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleToggleRead = async (id, currentStatus) => {
    const token = localStorage.getItem('adm_token');
    try {
      await fetch(getApiUrl(`/api/messages/${id}/read`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ is_read: !currentStatus })
      });
      fetchMessages();
    } catch (err) {
      alert('Failed to update message.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    const token = localStorage.getItem('adm_token');
    try {
      await fetch(getApiUrl(`/api/messages/${id}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchMessages();
    } catch (err) {
      alert('Failed to delete message.');
    }
  };

  const handleMarkAllRead = async () => {
    const token = localStorage.getItem('adm_token');
    try {
      await fetch(getApiUrl('/api/messages/read-all'), {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchMessages();
    } catch (err) {
      alert('Failed to mark all as read.');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Delete ALL messages? This cannot be undone.')) return;
    const token = localStorage.getItem('adm_token');
    try {
      await fetch(getApiUrl('/api/messages'), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchMessages();
    } catch (err) {
      alert('Failed to clear messages.');
    }
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <section className="panel active" id="panel-messages">
      <div className="panel-header">
        <h3>Contact Messages</h3>
        {canManage && (
          <div className="panel-header-actions">
            <button className="btn-sm btn-outline" onClick={handleMarkAllRead}>
              Mark All Read
            </button>
            <button className="btn-sm btn-danger" onClick={handleClearAll}>
              Clear All
            </button>
          </div>
        )}
      </div>

      <div className="messages-wrap">
        {messages.length === 0 ? (
          <p className="empty-state">No messages yet.</p>
        ) : (
          messages.map(msg => (
            <div
              key={msg.id}
              className={`message-card ${msg.is_read ? '' : 'unread'}`}
            >
              <div className="message-header">
                <span className="message-sender">
                  {!msg.is_read && <span className="unread-dot"></span>}
                  {msg.name || 'Anonymous'}
                </span>
                <div className="message-meta">
                  <span>{msg.email}</span>
                  <span>&middot;</span>
                  <span>{formatDate(msg.created_at)}</span>
                </div>
              </div>

              {msg.subject && <div className="message-subject">{msg.subject}</div>}
              <div className="message-body">{msg.message}</div>

              {canManage && (
                <div className="message-actions">
                  <button
                    className="btn-sm btn-icon btn-read"
                    title={msg.is_read ? 'Mark Unread' : 'Mark Read'}
                    onClick={() => handleToggleRead(msg.id, msg.is_read)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      {msg.is_read ? (
                        <path d="M3 12l5 5L20 7" />
                      ) : (
                        <>
                          <circle cx="12" cy="12" r="10" />
                          <path d="M12 8v4l3 3" />
                        </>
                      )}
                    </svg>
                  </button>

                  <button
                    className="btn-sm btn-icon btn-delete"
                    title="Delete"
                    onClick={() => handleDelete(msg.id)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      <path d="M9 6V4h6v2" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
