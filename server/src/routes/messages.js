import express from 'express';
import { supabase, isSupabaseConfigured, localStore } from '../supabase.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// POST /api/messages - Public (Contact form submission)
router.post('/', async (req, res) => {
  try {
    const { name, email, subject = '', message } = req.body || {};
    if (![name, email, subject, message].every(value => typeof value === 'string')) {
      return res.status(400).json({ error: 'Invalid contact fields' });
    }
    const fields = {
      name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim()
    };
    if (!fields.name || !fields.email || !fields.message || fields.name.length > 100 ||
        fields.email.length > 254 || fields.subject.length > 180 || fields.message.length > 5000 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) ||
        [fields.email, fields.name, fields.subject].some(value => /[\r\n]/.test(value))) {
      return res.status(400).json({ error: 'Check your name, email, subject and message' });
    }

    const newMessage = {
      ...fields,
      is_read: false,
      email_sent: false,
      ip_address: req.ip || req.headers['x-forwarded-for'] || '',
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured) {
      const { error } = await supabase.from('contact_messages').insert([newMessage]);
      if (error) throw error;
      return res.status(201).json({ success: true });
    }

    if (process.env.NODE_ENV === 'production') {
      return res.status(503).json({ error: 'Contact inbox is unavailable' });
    }
    newMessage.id = Date.now().toString();
    localStore.contact_messages.unshift(newMessage);
    res.status(201).json({ success: true, local: true });
  } catch (err) {
    console.error('Error saving contact message', err.code || 'storage failure');
    res.status(500).json({ error: 'Failed to submit contact message' });
  }
});

// GET /api/messages - Protected (all roles)
router.get('/', authenticate, async (req, res) => {
  try {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return res.json(data);
    }

    res.json(localStore.contact_messages);
  } catch (err) {
    console.error('Error fetching messages:', err);
    res.status(500).json({ error: 'Failed to retrieve messages' });
  }
});

// PATCH /api/messages/read-all - Protected (admin & superadmin)
router.patch('/read-all', authenticate, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('contact_messages')
        .update({ is_read: true })
        .eq('is_read', false);

      if (error) throw error;
      return res.json({ success: true, message: 'All messages marked as read' });
    }

    localStore.contact_messages.forEach(m => { m.is_read = true; });
    res.json({ success: true, message: 'All messages marked as read' });
  } catch (err) {
    console.error('Error updating all messages:', err);
    res.status(500).json({ error: 'Failed to update messages' });
  }
});

// PATCH /api/messages/:id/read - Protected (admin & superadmin)
router.patch('/:id/read', authenticate, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { is_read } = req.body;

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('contact_messages')
        .update({ is_read: Boolean(is_read) })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return res.json(data);
    }

    const msg = localStore.contact_messages.find(m => m.id === id);
    if (!msg) return res.status(404).json({ error: 'Message not found' });

    msg.is_read = is_read !== undefined ? Boolean(is_read) : !msg.is_read;
    res.json(msg);
  } catch (err) {
    console.error('Error updating message status:', err);
    res.status(500).json({ error: 'Failed to update message' });
  }
});

// DELETE /api/messages/:id - Protected (admin & superadmin)
router.delete('/:id', authenticate, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    const { id } = req.params;

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('contact_messages')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return res.json({ success: true, message: 'Message deleted' });
    }

    localStore.contact_messages = localStore.contact_messages.filter(m => m.id !== id);
    res.json({ success: true, message: 'Message deleted' });
  } catch (err) {
    console.error('Error deleting message:', err);
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

// DELETE /api/messages - Protected (clear all)
router.delete('/', authenticate, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('contact_messages')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // delete all

      if (error) throw error;
      return res.json({ success: true, message: 'All messages cleared' });
    }

    localStore.contact_messages = [];
    res.json({ success: true, message: 'All messages cleared' });
  } catch (err) {
    console.error('Error clearing messages:', err);
    res.status(500).json({ error: 'Failed to clear messages' });
  }
});

export default router;
