// Employee portal routes for leave requests and notifications.
import express from 'express';
import multer from 'multer';
import { storageBucket, supabase } from '../config/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Keep uploaded documents in memory long enough to pass them to Supabase Storage.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

// Every route in this file requires an authenticated employee.
router.use(requireAuth, requireRole('employee'));

// Lists only the leave requests submitted by the logged-in employee.
router.get('/leaves', async (req, res) => {
  const { data, error } = await supabase
    .from('leave_requests')
    .select('id, reason, start_date, end_date, document_name, status, manager_remarks, created_at')
    .eq('employee_id', req.user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ message: 'Unable to load leave history' });
  }

  return res.json({ leaves: data });
});

// Creates a leave request and uploads the optional supporting document.
router.post('/leaves', upload.single('document'), async (req, res) => {
  const reason = String(req.body.reason || '').trim();
  const startDate = req.body.startDate;
  const endDate = req.body.endDate;

  if (!reason || !startDate || !endDate) {
    return res.status(400).json({ message: 'Reason, start date, and end date are required' });
  }

  if (new Date(endDate) < new Date(startDate)) {
    return res.status(400).json({ message: 'End date cannot be before start date' });
  }

  let documentPath = null;
  let documentName = null;

  // Keep Supabase object names predictable and safe for storage paths.
  if (req.file) {
    documentName = req.file.originalname;
    const safeName = documentName.replace(/[^a-zA-Z0-9._-]/g, '_');
    documentPath = `${req.user.id}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(storageBucket)
      .upload(documentPath, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false
      });

    if (uploadError) {
      return res.status(500).json({ message: 'Document upload failed' });
    }
  }

  // The database record stores the uploaded document path for later manager review.
  const { data, error } = await supabase
    .from('leave_requests')
    .insert({
      employee_id: req.user.id,
      reason,
      start_date: startDate,
      end_date: endDate,
      document_path: documentPath,
      document_name: documentName
    })
    .select('id, reason, start_date, end_date, document_name, status, manager_remarks, created_at')
    .single();

  if (error) {
    return res.status(500).json({ message: 'Unable to submit leave request' });
  }

  return res.status(201).json({ leave: data });
});

// Returns unread in-app notifications, then marks them as read.
router.get('/notifications', async (req, res) => {
  const { data, error } = await supabase
    .from('notifications')
    .select('id, message, leave_request_id, created_at')
    .eq('user_id', req.user.id)
    .eq('is_read', false)
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ message: 'Unable to load notifications' });
  }

  // Marking as read prevents the same toast from appearing forever.
  if (data.length > 0) {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .in('id', data.map((item) => item.id));
  }

  return res.json({ notifications: data });
});

export default router;
