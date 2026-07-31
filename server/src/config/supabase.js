// Creates the server-side Supabase client used for database and storage access.
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;

// The backend needs the service role key because it performs protected DB/storage work.
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
}

// Storage bucket name is configurable, but defaults to the schema-created bucket.
export const storageBucket = process.env.SUPABASE_STORAGE_BUCKET || 'leave-documents';

// Disable browser-style auth persistence because this client only runs on the server.
export const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});
