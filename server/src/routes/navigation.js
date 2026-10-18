import express from 'express';
import { localStore } from '../supabase.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// GET /api/navigation - Public
router.get('/', (req, res) => {
  const items = [...(localStore.navigation_items || [])].sort((a, b) => a.order - b.order);
  res.json(items);
});

// POST /api/navigation - Protected
router.post('/', authenticate, authorizeRoles('admin', 'superadmin'), (req, res) => {
  const { title, section_id, url } = req.body;
  if (!title || !url) {
    return res.status(400).json({ error: 'Title and URL are required' });
  }

  const newItem = {
    id: Date.now().toString(),
    title,
    section_id: section_id || title.toLowerCase().replace(/\s+/g, '-'),
    url,
    order: (localStore.navigation_items?.length || 0),
    is_visible: true,
    is_active: false
  };

  if (!localStore.navigation_items) localStore.navigation_items = [];
  localStore.navigation_items.push(newItem);
  res.status(201).json(newItem);
});

// PUT /api/navigation - Bulk update or reorder
router.put('/', authenticate, authorizeRoles('admin', 'superadmin'), (req, res) => {
  const { items } = req.body;
  if (Array.isArray(items)) {
    localStore.navigation_items = items;
    return res.json({ message: 'Navigation updated successfully', items });
  }
  res.status(400).json({ error: 'Items array is required' });
});

// PUT /api/navigation/:id/toggle - Toggle visibility
router.patch('/:id/toggle', authenticate, authorizeRoles('admin', 'superadmin'), (req, res) => {
  const { id } = req.params;
  const item = (localStore.navigation_items || []).find(i => String(i.id) === String(id));
  if (item) {
    item.is_visible = !item.is_visible;
    return res.json(item);
  }
  res.status(404).json({ error: 'Item not found' });
});

// DELETE /api/navigation/:id
router.delete('/:id', authenticate, authorizeRoles('admin', 'superadmin'), (req, res) => {
  const { id } = req.params;
  localStore.navigation_items = (localStore.navigation_items || []).filter(i => String(i.id) !== String(id));
  res.json({ message: 'Item deleted' });
});

export default router;
