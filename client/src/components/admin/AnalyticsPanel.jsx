import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../../utils/api';

export default function AnalyticsPanel() {
  const [data, setData] = useState({
    totalVisitors: 0,
    totalPageViews: 0,
    todayViews: 0,
    contactSends: 0,
    last7Days: [],
    projectClicks: {},
    sectionTime: {},
    sectionViews: {},
    referrers: {},
    journeys: []
  });
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = () => {
    const token = localStorage.getItem('adm_token');
    fetch(getApiUrl('/api/analytics/summary'), {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching analytics:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleReset = async () => {
    if (!window.confirm('Reset ALL analytics data? This cannot be undone.')) return;
    const token = localStorage.getItem('adm_token');
    try {
      await fetch(getApiUrl('/api/analytics/reset'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAnalytics();
      alert('Analytics data reset successfully.');
    } catch (err) {
      alert('Failed to reset analytics.');
    }
  };

  // Last 7 days max
  const maxDayViews = Math.max(...(data.last7Days || []).map(d => d.views), 1);

  // Project clicks sorted
  const sortedClicks = Object.entries(data.projectClicks || {}).sort((a, b) => b[1] - a[1]);
  const maxClicks = Math.max(...sortedClicks.map(e => e[1]), 1);

  return (
    <section className="panel active" id="panel-analytics">
      <div className="panel-header">
        <h3>Analytics Overview</h3>
        <button className="btn-sm btn-danger" onClick={handleReset}>
          Reset Data
        </button>
      </div>

      {/* Stat Cards */}
      <div className="stat-cards">
        <div className="stat-card green">
          <div className="stat-card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div>
            <div className="stat-num">{data.totalVisitors}</div>
            <div className="stat-label">Total Visitors</div>
          </div>
        </div>

        <div className="stat-card blue">
          <div className="stat-card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </div>
          <div>
            <div className="stat-num">{data.totalPageViews}</div>
            <div className="stat-label">Page Views</div>
          </div>
        </div>

        <div className="stat-card orange">
          <div className="stat-card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <div>
            <div className="stat-num">{data.todayViews}</div>
            <div className="stat-label">Today's Views</div>
          </div>
        </div>

        <div className="stat-card purple">
          <div className="stat-card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </div>
          <div>
            <div className="stat-num">{data.contactSends}</div>
            <div className="stat-label">Messages Sent</div>
          </div>
        </div>
      </div>

      {/* Charts row */}
      <div className="charts-row">
        <div className="chart-card">
          <h4>Views — Last 7 Days</h4>
          <div className="bar-chart" id="dailyChart">
            {(data.last7Days || []).length > 0 ? (
              data.last7Days.map((d, i) => {
                const pct = Math.round((d.views / maxDayViews) * 100);
                return (
                  <div key={i} className="bar-col">
                    <span className="bar-val">{d.views}</span>
                    <div className="bar-fill" style={{ height: `${Math.max(pct, 4)}%` }}></div>
                    <span className="bar-label">{d.date ? d.date.slice(5) : ''}</span>
                  </div>
                );
              })
            ) : (
              <p style={{ color: 'var(--text-3)', fontSize: '0.85rem', padding: '1rem' }}>No data yet.</p>
            )}
          </div>
        </div>

        <div className="chart-card">
          <h4>Project Clicks</h4>
          <div className="donut-wrap">
            {sortedClicks.length > 0 ? (
              sortedClicks.map(([name, clicks], i) => {
                const w = Math.round((clicks / maxClicks) * 100);
                return (
                  <div key={i} className="donut-row">
                    <div className="donut-row-header">
                      <span className="donut-row-label">{name}</span>
                      <span className="donut-row-val">{clicks}</span>
                    </div>
                    <div className="donut-bar-track">
                      <div className="donut-bar-fill" style={{ width: `${w}%` }}></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>No project clicks yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Tables row 1 */}
      <div className="tables-row">
        <div className="table-card">
          <h4>Section Time (seconds)</h4>
          <table className="data-table">
            <thead>
              <tr><th>Section</th><th>Time (s)</th></tr>
            </thead>
            <tbody>
              {Object.entries(data.sectionTime || {}).map(([sec, t], i) => (
                <tr key={i}>
                  <td>{sec}</td>
                  <td><strong>{t}s</strong></td>
                </tr>
              ))}
              {Object.keys(data.sectionTime || {}).length === 0 && (
                <tr><td colSpan="2" style={{ textAlign: 'center', color: 'var(--text-3)' }}>No dwell data</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-card">
          <h4>Sections Viewed</h4>
          <table className="data-table">
            <thead>
              <tr><th>Section</th><th>Visitors</th></tr>
            </thead>
            <tbody>
              {Object.entries(data.sectionViews || {}).map(([sec, v], i) => (
                <tr key={i}>
                  <td>{sec}</td>
                  <td><strong>{v}</strong></td>
                </tr>
              ))}
              {Object.keys(data.sectionViews || {}).length === 0 && (
                <tr><td colSpan="2" style={{ textAlign: 'center', color: 'var(--text-3)' }}>No view data</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tables row 2 */}
      <div className="tables-row">
        <div className="table-card">
          <h4>Traffic Sources</h4>
          <table className="data-table">
            <thead>
              <tr><th>Source</th><th>Visits</th></tr>
            </thead>
            <tbody>
              {Object.entries(data.referrers || {}).map(([src, visits], i) => (
                <tr key={i}>
                  <td>{src}</td>
                  <td><strong>{visits}</strong></td>
                </tr>
              ))}
              {Object.keys(data.referrers || {}).length === 0 && (
                <tr><td colSpan="2" style={{ textAlign: 'center', color: 'var(--text-3)' }}>No referrer data</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-card">
          <h4>Recent Visitor Journeys</h4>
          <div className="journeys-list">
            {(data.journeys || []).map((j, i) => (
              <div key={i} className="journey-item">
                <div className="journey-meta">
                  <span className="journey-time">
                    {new Date(j.ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="journey-ref">{j.ref}</span>
                </div>
                <div className="journey-path">
                  {(j.path || []).join(' → ') || 'Direct / Landing'}
                </div>
              </div>
            ))}
            {(data.journeys || []).length === 0 && (
              <p style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>No journey data recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
