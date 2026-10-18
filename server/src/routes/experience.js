import express from 'express';
import { supabase, isSupabaseConfigured, localStore } from '../supabase.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// GET /api/experience - Public
router.get('/', async (req, res) => {
  try {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('experiences')
        .select('*')
        .order('display_order', { ascending: true });

      if (!error && data && data.length > 0) {
        return res.json(data);
      }
    }

    // Return fallback localStore experiences
    const sorted = [...(localStore.experiences || [])].sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    res.json(sorted);
  } catch (err) {
    console.error('Error fetching experiences:', err);
    res.json(localStore.experiences || []);
  }
});

// POST /api/experience - Protected
router.post('/', authenticate, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    const { title, company, period, location, description, tags, status } = req.body;
    if (!title || !company) {
      return res.status(400).json({ error: 'Title and company are required' });
    }

    const newExp = {
      id: Date.now().toString(),
      title,
      company,
      period: period || 'Present',
      location: location || 'Ethiopia',
      description: description || '',
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()) : []),
      status: status || 'active',
      display_order: (localStore.experiences?.length || 0) + 1,
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('experiences')
          .insert([newExp])
          .select()
          .single();
        if (!error && data) return res.status(201).json(data);
      } catch (e) {
        console.warn('Supabase experiences insert fallback:', e.message);
      }
    }

    if (!localStore.experiences) localStore.experiences = [];
    localStore.experiences.push(newExp);

    // Record activity log
    if (localStore.activity_logs) {
      localStore.activity_logs.unshift({
        id: Date.now().toString(),
        action: 'Experience Added',
        user: req.user?.username || 'admin',
        ip: req.ip || '127.0.0.1',
        details: `Added "${title}" at ${company}`,
        created_at: new Date().toISOString()
      });
    }

    res.status(201).json(newExp);
  } catch (err) {
    console.error('Error creating experience:', err);
    res.status(500).json({ error: 'Failed to create experience' });
  }
});

// PUT /api/experience/:id - Protected
router.put('/:id', authenticate, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, company, period, location, description, tags, status, display_order } = req.body;

    const idx = (localStore.experiences || []).findIndex(e => String(e.id) === String(id));
    if (idx !== -1) {
      localStore.experiences[idx] = {
        ...localStore.experiences[idx],
        ...(title && { title }),
        ...(company && { company }),
        ...(period && { period }),
        ...(location && { location }),
        ...(description !== undefined && { description }),
        ...(tags && { tags: Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()) }),
        ...(status && { status }),
        ...(display_order !== undefined && { display_order: Number(display_order) }),
        updated_at: new Date().toISOString()
      };
      return res.json(localStore.experiences[idx]);
    }

    res.status(404).json({ error: 'Experience not found' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update experience' });
  }
});

// DELETE /api/experience/:id - Protected
router.delete('/:id', authenticate, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    const { id } = req.params;
    if (localStore.experiences) {
      localStore.experiences = localStore.experiences.filter(e => String(e.id) !== String(id));
    }
    res.json({ message: 'Experience deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete experience' });
  }
});

export default router;
