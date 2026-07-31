// Manager portal routes for employees, leave review, documents, and decisions.
import express from 'express';
import { storageBucket, supabase } from '../config/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Every route in this file is available only to the predefined manager account.
router.use(requireAuth, requireRole('manager'));

// Lists registered employees for the manager portal.
router.get('/employees', async (_req, res) => {
  const { data, error } = await supabase
    .from('app_users')
    .select('id, username, created_at')
    .eq('role', 'employee')
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ message: 'Unable to load employees' });
  }

  return res.json({ employees: data });
});

// Lists all leave requests with the submitting employee username attached.
router.get('/leaves', async (_req, res) => {
  const { data, error } = await supabase
    .from('leave_requests')
    .select(`
      id,
      reason,
      start_date,
      end_date,
      document_path,
      document_name,
      status,
      manager_remarks,
      created_at,
      employee:app_users!leave_requests_employee_id_fkey(id, username)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ message: 'Unable to load leave requests' });
  }

  return res.json({ leaves: data });
});

// Creates a short-lived signed URL so private documents can be reviewed safely.
router.get('/leaves/:id/document', async (req, res) => {
  const { data: leave, error } = await supabase
    .from('leave_requests')
    .select('document_path')
    .eq('id', req.params.id)
    .single();

  if (error || !leave?.document_path) {
    return res.status(404).json({ message: 'Document not found' });
  }

  const { data, error: signedError } = await supabase.storage
    .from(storageBucket)
    .createSignedUrl(leave.document_path, 60 * 5);

  if (signedError) {
    return res.status(500).json({ message: 'Unable to open document' });
  }

  return res.json({ url: data.signedUrl });
});

// Approves or rejects a leave request and records required manager remarks.
router.patch('/leaves/:id/decision', async (req, res) => {
  const status = String(req.body.status || '').trim();
  const remarks = String(req.body.remarks || '').trim();

  if (!['Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ message: 'Status must be Approved or Rejected' });
  }

  if (!remarks) {
    return res.status(400).json({ message: 'Manager remarks are required' });
  }

  // Fetch the current request first so we know which employee to notify.
  const { data: current, error: currentError } = await supabase
    .from('leave_requests')
    .select('id, employee_id, status')
    .eq('id', req.params.id)
    .single();

  if (currentError || !current) {
    return res.status(404).json({ message: 'Leave request not found' });
  }

  // Update the approval state and keep an audit trail of who decided it.
  const { data: leave, error } = await supabase
    .from('leave_requests')
    .update({
      status,
      manager_remarks: remarks,
      decided_by: req.user.id,
      decided_at: new Date().toISOString()
    })
    .eq('id', req.params.id)
    .select('id, reason, start_date, end_date, status, manager_remarks, created_at')
    .single();

  if (error) {
    return res.status(500).json({ message: 'Unable to update leave request' });
  }

  // Create an unread notification that the employee dashboard will show as a toast.
  await supabase.from('notifications').insert({
    user_id: current.employee_id,
    leave_request_id: current.id,
    message: `Your leave request from ${leave.start_date} to ${leave.end_date} was ${status.toLowerCase()}.`
  });

  return res.json({ leave });
});

export default router;
