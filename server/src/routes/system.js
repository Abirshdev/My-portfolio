import express from 'express';
import { supabase, isSupabaseConfigured, localStore } from '../supabase.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// GET /api/system/activity-logs - Protected
router.get('/activity-logs', authenticate, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  res.json(localStore.activity_logs || []);
});

// GET /api/system/export - Full JSON Backup (Protected)
router.get('/export', authenticate, authorizeRoles('superadmin'), async (req, res) => {
  try {
    let backupData = {
      version: '2.0.0',
      exported_at: new Date().toISOString(),
      projects: localStore.projects,
      experiences: localStore.experiences,
      navigation: localStore.navigation_items,
      testimonials: localStore.testimonials,
      blog_posts: localStore.blog_posts,
      settings: localStore.site_settings
    };

    if (isSupabaseConfigured) {
      try {
        const { data: dbProjects } = await supabase.from('projects').select('*');
        if (dbProjects) backupData.projects = dbProjects;

        const { data: dbTestimonials } = await supabase.from('testimonials').select('*');
        if (dbTestimonials) backupData.testimonials = dbTestimonials;

        const { data: dbBlogs } = await supabase.from('blog_posts').select('*');
        if (dbBlogs) backupData.blog_posts = dbBlogs;
      } catch (e) {
        console.warn('Supabase export fallback:', e.message);
      }
    }

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=abirham-portfolio-backup-${Date.now()}.json`);
    res.json(backupData);
  } catch (err) {
    res.status(500).json({ error: 'Failed to export portfolio backup' });
  }
});

// POST /api/system/import - Restore from Backup (Protected)
router.post('/import', authenticate, authorizeRoles('superadmin'), async (req, res) => {
  try {
    const { backup } = req.body;
    if (!backup || typeof backup !== 'object') {
      return res.status(400).json({ error: 'Valid backup JSON is required' });
    }

    if (Array.isArray(backup.projects)) localStore.projects = backup.projects;
    if (Array.isArray(backup.experiences)) localStore.experiences = backup.experiences;
    if (Array.isArray(backup.navigation)) localStore.navigation_items = backup.navigation;
    if (Array.isArray(backup.testimonials)) localStore.testimonials = backup.testimonials;
    if (backup.settings) localStore.site_settings = backup.settings;

    if (localStore.activity_logs) {
      localStore.activity_logs.unshift({
        id: Date.now().toString(),
        action: 'System Restore',
        user: req.user?.username || 'admin',
        ip: req.ip || '127.0.0.1',
        details: 'Imported portfolio configuration from JSON backup',
        created_at: new Date().toISOString()
      });
    }

    res.json({ message: 'Backup restored successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to import backup' });
  }
});

export default router;
