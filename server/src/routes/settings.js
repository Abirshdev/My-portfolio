import express from 'express';
import { supabase, isSupabaseConfigured, localStore } from '../supabase.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// GET /api/settings - Public
router.get('/', async (req, res) => {
  try {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('site_settings').select('*');
      if (error) throw error;
      const settingsMap = {};
      data.forEach(item => { settingsMap[item.key] = item.value; });
      return res.json(settingsMap);
    }

    res.json(localStore.site_settings);
  } catch (err) {
    console.error('Error fetching settings:', err);
    res.status(500).json({ error: 'Failed to retrieve settings' });
  }
});

// PUT /api/settings/:key - Protected (admin & superadmin)
router.put('/:key', authenticate, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    const { key } = req.params;
    const value = req.body;

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('site_settings')
        .upsert({ key, value, updated_at: new Date().toISOString() })
        .select()
        .single();

      if (error) throw error;
      return res.json(data);
    }

    localStore.site_settings[key] = { ...(localStore.site_settings[key] || {}), ...value };
    res.json({ key, value: localStore.site_settings[key] });
  } catch (err) {
    console.error('Error updating settings:', err);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;
