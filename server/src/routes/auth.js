// Authentication routes for employee registration and role-specific login.
import bcrypt from 'bcryptjs';
import express from 'express';
import { supabase } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';
import { signToken } from '../utils/auth.js';

const router = express.Router();
const managerUsername = 'manager@gcu.in';

// Removes sensitive fields before sending a user object to the frontend.
function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    createdAt: user.created_at
  };
}

// Registers employee users only; manager creation is intentionally blocked.
router.post('/register', async (req, res) => {
  const username = String(req.body.username || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  // The predefined manager account is seeded and cannot be created publicly.
  if (username === managerUsername) {
    return res.status(400).json({ message: 'This username is reserved' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  // Store only a bcrypt hash, never the raw password.
  const passwordHash = await bcrypt.hash(password, 10);
  const { data, error } = await supabase
    .from('app_users')
    .insert({ username, password_hash: passwordHash, role: 'employee' })
    .select('id, username, role, created_at')
    .single();

  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Username already exists' });
    }

    return res.status(500).json({ message: 'Registration failed' });
  }

  return res.status(201).json({ user: publicUser(data), token: signToken(data) });
});

// Authenticates one role and returns a JWT.
async function loginForRole(req, res, role) {
  const username = String(req.body.username || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  const { data: user, error } = await supabase
    .from('app_users')
    .select('id, username, password_hash, role, created_at')
    .eq('username', username)
    .single();

  if (error || !user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  if (user.role !== role) {
    return res.status(401).json({ message: 'Invalid credentials for this login page' });
  }

  // Compare the submitted password against the stored bcrypt hash.
  const passwordMatches = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatches) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  return res.json({ user: publicUser(user), token: signToken(user) });
}

// Authenticates an employee and returns a JWT.
router.post('/employee/login', async (req, res) => {
  return loginForRole(req, res, 'employee');
});

// Authenticates the predefined manager and returns a JWT.
router.post('/manager/login', async (req, res) => {
  return loginForRole(req, res, 'manager');
});

// Backward-compatible login endpoint for old clients.
router.post('/login', async (req, res) => {
  const username = String(req.body.username || '').trim().toLowerCase();
  return loginForRole(req, res, username === managerUsername ? 'manager' : 'employee');
});

// Returns the current JWT payload for simple session checks.
router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

export default router;
