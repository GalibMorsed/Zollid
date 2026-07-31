// Employee page for creating a new leave request with an optional document.
import { useState } from 'react';
import { apiRequest } from '../../api.js';
import Layout from '../../components/Layout.jsx';
import { useRouter } from '../../router/RouterContext.jsx';

// Collects leave details and sends them as multipart form data.
function ApplyLeave() {
  const { navigate } = useRouter();
  const [form, setForm] = useState({ reason: '', startDate: '', endDate: '', document: null });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Builds FormData so the uploaded file reaches the backend as a real file.
  async function submit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);

    const body = new FormData();
    body.append('reason', form.reason);
    body.append('startDate', form.startDate);
    body.append('endDate', form.endDate);
    if (form.document) body.append('document', form.document);

    try {
      await apiRequest('/employee/leaves', { method: 'POST', body });
      navigate('/employee/history');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Layout>
      <section className="panel">
        <h2>Apply Leave</h2>
        <form className="grid-form" onSubmit={submit}>
          <label className="wide">
            Leave Reason
            <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows="4" />
          </label>
          <label>
            Start Date
            <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </label>
          <label>
            End Date
            <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </label>
          <label className="wide">
            Supporting Document
            <input type="file" onChange={(e) => setForm({ ...form, document: e.target.files[0] })} />
          </label>
          {error && <p className="error wide">{error}</p>}
          <button disabled={saving}>{saving ? 'Submitting...' : 'Submit Leave Request'}</button>
        </form>
      </section>
    </Layout>
  );
}

export default ApplyLeave;
