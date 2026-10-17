import express from 'express';
import { supabase, isSupabaseConfigured, localStore } from '../supabase.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Helper to get YYYY-MM-DD
function getTodayString(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

// POST /api/analytics/session - Public
router.post('/session', async (req, res) => {
  try {
    const { session_id, referrer, path } = req.body;
    if (!session_id) return res.status(400).json({ error: 'session_id required' });

    const newSession = {
      session_id,
      referrer: referrer || 'direct',
      user_agent: req.headers['user-agent'] || '',
      path: Array.isArray(path) ? path : [],
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured) {
      await supabase.from('analytics_sessions').insert([newSession]);
    } else {
      localStore.analytics_sessions.push(newSession);
      if (localStore.analytics_sessions.length > 500) localStore.analytics_sessions.shift();
    }

    res.status(201).json({ success: true });
  } catch (err) {
    console.error('Error logging session:', err);
    res.status(500).json({ error: 'Failed to log session' });
  }
});

// POST /api/analytics/event - Public
router.post('/event', async (req, res) => {
  try {
    const { session_id, event_type, event_target, duration_seconds } = req.body;
    if (!event_type) return res.status(400).json({ error: 'event_type required' });

    const newEvent = {
      session_id: session_id || null,
      event_type,
      event_target: event_target || null,
      duration_seconds: duration_seconds ? parseInt(duration_seconds, 10) : 0,
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured) {
      await supabase.from('analytics_events').insert([newEvent]);
    } else {
      localStore.analytics_events.push(newEvent);
      if (localStore.analytics_events.length > 2000) localStore.analytics_events.shift();
    }

    res.status(201).json({ success: true });
  } catch (err) {
    console.error('Error logging event:', err);
    res.status(500).json({ error: 'Failed to log event' });
  }
});

// GET /api/analytics/summary - Protected (admin, superadmin, viewer)
router.get('/summary', authenticate, async (req, res) => {
  try {
    const today = getTodayString();

    // Pull events and sessions from either Supabase or localStore
    let events = [];
    let sessions = [];

    if (isSupabaseConfigured) {
      const { data: evData } = await supabase.from('analytics_events').select('*');
      const { data: sessData } = await supabase.from('analytics_sessions').select('*');
      events = evData || [];
      sessions = sessData || [];
    } else {
      events = localStore.analytics_events;
      sessions = localStore.analytics_sessions;
    }

    const totalVisitors = new Set(sessions.map(s => s.session_id)).size || sessions.length || 0;
    const pageviews = events.filter(e => e.event_type === 'pageview');
    const totalPageViews = pageviews.length;
    const todayViews = pageviews.filter(e => getTodayString(new Date(e.created_at)) === today).length;
    const contactSends = events.filter(e => e.event_type === 'contact_submit').length;

    // Last 7 days views calculation
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = getTodayString(d);
      const views = pageviews.filter(e => getTodayString(new Date(e.created_at)) === ds).length;
      last7Days.push({ date: ds, views });
    }

    // Project clicks aggregation
    const projectClicks = {};
    events
      .filter(e => e.event_type === 'project_click' && e.event_target)
      .forEach(e => {
        projectClicks[e.event_target] = (projectClicks[e.event_target] || 0) + 1;
      });

    // Section dwell time aggregation
    const sectionTime = {};
    events
      .filter(e => e.event_type === 'section_dwell' && e.event_target)
      .forEach(e => {
        sectionTime[e.event_target] = (sectionTime[e.event_target] || 0) + (e.duration_seconds || 0);
      });

    // Section views aggregation
    const sectionViews = {};
    sessions.forEach(s => {
      const uniqueInSession = new Set(s.path || []);
      uniqueInSession.forEach(sec => {
        sectionViews[sec] = (sectionViews[sec] || 0) + 1;
      });
    });

    // Referrers aggregation
    const referrers = {};
    sessions.forEach(s => {
      const ref = s.referrer || 'direct';
      referrers[ref] = (referrers[ref] || 0) + 1;
    });

    // Recent visitor journeys
    const journeys = sessions
      .slice(-10)
      .reverse()
      .map(s => ({
        ts: new Date(s.created_at).getTime(),
        ref: s.referrer || 'direct',
        path: s.path || []
      }));

    res.json({
      totalVisitors,
      totalPageViews,
      todayViews,
      contactSends,
      last7Days,
      projectClicks,
      sectionTime,
      sectionViews,
      referrers,
      journeys
    });
  } catch (err) {
    console.error('Error fetching analytics summary:', err);
    res.status(500).json({ error: 'Failed to retrieve analytics' });
  }
});

// POST /api/analytics/reset - Protected (admin & superadmin)
router.post('/reset', authenticate, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    if (isSupabaseConfigured) {
      await supabase.from('analytics_events').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('analytics_sessions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    } else {
      localStore.analytics_events = [];
      localStore.analytics_sessions = [];
    }

    res.json({ success: true, message: 'Analytics data reset' });
  } catch (err) {
    console.error('Error resetting analytics:', err);
    res.status(500).json({ error: 'Failed to reset analytics' });
  }
});

export default router;
