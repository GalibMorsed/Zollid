// Demo data seeding script for manager, employees, and sample leave requests.
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

// Uses the service role key because seed data must bypass row-level security.
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const users = [
  { username: 'manager@gcu.in', password: 'Manager@123', role: 'manager' },
  { username: 'employee1', password: 'Employee@123', role: 'employee' },
  { username: 'employee2', password: 'Employee@123', role: 'employee' }
];

// Creates or updates a user with a fresh bcrypt password hash.
async function upsertUser(user) {
  const password_hash = await bcrypt.hash(user.password, 10);
  const { data, error } = await supabase
    .from('app_users')
    .upsert({ username: user.username, password_hash, role: user.role }, { onConflict: 'username' })
    .select('id, username, role')
    .single();

  if (error) throw error;
  return data;
}

// Seeds demo accounts first, then creates sample leave workflow records.
async function main() {
  const saved = {};

  // Store users by username so leave records can reference their generated IDs.
  for (const user of users) {
    const row = await upsertUser(user);
    saved[row.username] = row;
  }

  await supabase.from('leave_requests').insert([
    {
      employee_id: saved.employee1.id,
      reason: 'Family function',
      start_date: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      end_date: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
      status: 'Pending'
    },
    {
      employee_id: saved.employee2.id,
      reason: 'Medical appointment',
      start_date: new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10),
      end_date: new Date(Date.now() - 9 * 86400000).toISOString().slice(0, 10),
      status: 'Approved',
      manager_remarks: 'Approved. Please update the team calendar.',
      decided_by: saved['manager@gcu.in'].id,
      decided_at: new Date().toISOString()
    }
  ]);

  console.log('Seed data ready');
}

// Fail fast with a useful console error if credentials or tables are missing.
main().catch((error) => {
  console.error(error);
  process.exit(1);
});
