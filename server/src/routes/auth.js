import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { supabase, isSupabaseConfigured, localStore } from '../supabase.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

dotenv.config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'portfolio-jwt-secret-abirham-2026-production';

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    let user = null;

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('admin_users')
        .select('*')
        .eq('username', username.trim())
        .single();

      if (error || !data) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const match = await bcrypt.compare(password, data.password_hash);
      if (!match) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      user = { id: data.id, username: data.username, role: data.role };
    } else {
      // Local fallback check
      const found = localStore.admin_users.find(u => u.username === username.trim());
      if (!found) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      // If user has plain password or hash
      const isValid = found.password === password || (found.password_hash && await bcrypt.compare(password, found.password_hash));
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      user = { id: found.id, username: found.username, role: found.role };
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user
    });
  } catch (err) {
    console.error('Error during login:', err);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

// GET /api/auth/me - Protected
router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

// GET /api/auth/users - Protected (superadmin only)
router.get('/users', authenticate, authorizeRoles('superadmin'), async (req, res) => {
  try {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('admin_users')
        .select('id, username, role, created_at')
        .order('created_at', { ascending: true });

      if (error) throw error;
      return res.json(data);
    }

    res.json(localStore.admin_users.map(u => ({
      id: u.id,
      username: u.username,
      role: u.role,
      created_at: u.created_at
    })));
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'Failed to retrieve admin users' });
  }
});

// POST /api/auth/users - Protected (superadmin only)
router.post('/users', authenticate, authorizeRoles('superadmin'), async (req, res) => {
  try {
    const { username, password, role } = req.body;
    if (!username || !password || !role) {
      return res.status(400).json({ error: 'Username, password, and role are required' });
    }

    const password_hash = await bcrypt.hash(password, 10);

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('admin_users')
        .insert([{ username: username.trim(), password_hash, role }])
        .select('id, username, role, created_at')
        .single();

      if (error) throw error;
      return res.status(201).json(data);
    }

    if (localStore.admin_users.some(u => u.username === username.trim())) {
      return res.status(400).json({ error: 'A user with that username already exists' });
    }

    const newUser = {
      id: Date.now().toString(),
      username: username.trim(),
      password_hash,
      password,
      role,
      created_at: new Date().toISOString()
    };
    localStore.admin_users.push(newUser);

    res.status(201).json({ id: newUser.id, username: newUser.username, role: newUser.role, created_at: newUser.created_at });
  } catch (err) {
    console.error('Error creating user:', err);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// DELETE /api/auth/users/:username - Protected (superadmin only)
router.delete('/users/:username', authenticate, authorizeRoles('superadmin'), async (req, res) => {
  try {
    const { username } = req.params;

    if (req.user.username === username) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('admin_users')
        .delete()
        .eq('username', username);

      if (error) throw error;
      return res.json({ success: true, message: 'User deleted' });
    }

    localStore.admin_users = localStore.admin_users.filter(u => u.username !== username);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// POST /api/auth/change-password - Protected
router.post('/change-password', authenticate, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password || new_password.length < 6) {
      return res.status(400).json({ error: 'Valid current password and new password (min 6 chars) required' });
    }

    const username = req.user.username;
    const newHash = await bcrypt.hash(new_password, 10);

    if (isSupabaseConfigured) {
      const { data: user } = await supabase.from('admin_users').select('*').eq('username', username).single();
      const match = await bcrypt.compare(current_password, user.password_hash);
      if (!match) return res.status(400).json({ error: 'Current password is incorrect' });

      await supabase.from('admin_users').update({ password_hash: newHash }).eq('username', username);
      return res.json({ success: true, message: 'Password updated successfully' });
    }

    const u = localStore.admin_users.find(usr => usr.username === username);
    if (!u) return res.status(404).json({ error: 'User not found' });

    const isValid = u.password === current_password || (u.password_hash && await bcrypt.compare(current_password, u.password_hash));
    if (!isValid) return res.status(400).json({ error: 'Current password is incorrect' });

    u.password = new_password;
    u.password_hash = newHash;
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    console.error('Error changing password:', err);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

export default router;
