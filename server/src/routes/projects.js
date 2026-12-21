import express from 'express';
import { supabase, isSupabaseConfigured, localStore } from '../supabase.js';
import { validStatus, withStatus, writeProject } from '../projectStatus.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// GET /api/projects - Public
router.get('/', async (req, res) => {
  try {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      return res.json(data.map(withStatus));
    }

    // Fallback to local store
    const sorted = [...localStore.projects].sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    res.json(sorted.map(withStatus));
  } catch (err) {
    console.error('Error fetching projects:', err);
    res.status(500).json({ error: 'Failed to retrieve projects' });
  }
});

// POST /api/projects - Protected (admin & superadmin)
router.post('/', authenticate, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    const { name, category, description, live_url, github_url, tags, image_url, is_featured, status } = req.body || {};
    if (status !== undefined && !validStatus(status)) {
      return res.status(400).json({ error: 'Status must be live or in_progress' });
    }

    if (!name || !category || !description) {
      return res.status(400).json({ error: 'Name, category, and description are required' });
    }

    const newProject = {
      name,
      category,
      description,
      live_url: live_url || null,
      github_url: github_url || null,
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()) : []),
      image_url: image_url || null,
      is_featured: Boolean(is_featured),
      status: withStatus({ status, live_url }).status,
      display_order: localStore.projects.length + 1,
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured) {
      const { data, error, migrationRequired } = await writeProject(
        values => supabase.from('projects').insert([values]).select().single(), newProject
      );
      if (migrationRequired) return res.status(409).json({ error: 'Project status migration required' });

      if (error) throw error;
      return res.status(201).json(withStatus(data));
    }

    newProject.id = Date.now().toString();
    localStore.projects.push(newProject);
    res.status(201).json(newProject);
  } catch (err) {
    console.error('Error creating project:', err);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// PUT /api/projects/:id - Protected
router.put('/:id', authenticate, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, description, live_url, github_url, tags, image_url, is_featured, status } = req.body || {};
    if (status !== undefined && !validStatus(status)) {
      return res.status(400).json({ error: 'Status must be live or in_progress' });
    }

    const updates = {
      ...(name && { name }),
      ...(category && { category }),
      ...(description && { description }),
      ...(status !== undefined && { status }),
      ...(live_url !== undefined && { live_url: live_url || null }),
      ...(github_url !== undefined && { github_url: github_url || null }),
      ...(tags !== undefined && { tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()) : []) }),
      ...(image_url !== undefined && { image_url: image_url || null }),
      ...(is_featured !== undefined && { is_featured: Boolean(is_featured) }),
      updated_at: new Date().toISOString()
    };

    if (isSupabaseConfigured) {
      const { data, error, migrationRequired } = await writeProject(
        values => supabase.from('projects').update(values).eq('id', id).select().single(), updates
      );
      if (migrationRequired) return res.status(409).json({ error: 'Project status migration required' });

      if (error) throw error;
      return res.json(withStatus(data));
    }

    const index = localStore.projects.findIndex(p => p.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Project not found' });
    }

    localStore.projects[index] = { ...localStore.projects[index], ...updates };
    res.json(withStatus(localStore.projects[index]));
  } catch (err) {
    console.error('Error updating project:', err);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

// DELETE /api/projects/:id - Protected
router.delete('/:id', authenticate, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    const { id } = req.params;

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return res.json({ success: true, message: 'Project deleted' });
    }

    localStore.projects = localStore.projects.filter(p => p.id !== id);
    res.json({ success: true, message: 'Project deleted' });
  } catch (err) {
    console.error('Error deleting project:', err);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

export default router;
