import express from 'express';
import { supabase, isSupabaseConfigured, localStore } from '../supabase.js';

const router = express.Router();

// GET /api/blog - Public
router.get('/', async (req, res) => {
  try {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      return res.json(data);
    }

    res.json(localStore.blog_posts);
  } catch (err) {
    console.error('Error fetching blog posts:', err);
    res.status(500).json({ error: 'Failed to retrieve blog posts' });
  }
});

export default router;
