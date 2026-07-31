// Manager page for reviewing, approving, and rejecting leave requests.
import { useEffect, useState } from 'react';
import { apiRequest } from '../../api.js';
import DataTable from '../../components/DataTable.jsx';
import Layout from '../../components/Layout.jsx';
import Status from '../../components/Status.jsx';

// Displays all leave requests and owns the approval workflow modal.
function ManagerLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [selected, setSelected] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  // Reloads the full request list after any manager decision.
  async function load() {
    const data = await apiRequest('/manager/leaves');
    setLeaves(data.leaves);
  }

  useEffect(() => {
    // Initial page load fetches the latest manager queue.
    load().catch((err) => setError(err.message));
  }, []);

  // Requests a temporary signed Supabase URL for the uploaded document.
  async function openDocument(row) {
    const data = await apiRequest(`/manager/leaves/${row.id}/document`);
    window.open(data.url, '_blank', 'noopener,noreferrer');
  }

  // Persists the manager's approval/rejection and required remarks.
  async function decide(status) {
    if (!selected) return;
    setError('');

    try {
      await apiRequest(`/manager/leaves/${selected.id}/decision`, {
        method: 'PATCH',
        body: JSON.stringify({ status, remarks })
      });
      setSelected(null);
      setRemarks('');
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Layout>
      <section className="panel">
        <div className="section-head">
          <h2>Leave Requests</h2>
          {error && <p className="error">{error}</p>}
        </div>
        <DataTable
          rows={leaves}
          columns={[
            ['Employee', (row) => row.employee?.username || 'Unknown'],
            ['Dates', (row) => `${row.start_date} to ${row.end_date}`],
            ['Reason', (row) => row.reason],
            ['Status', (row) => <Status value={row.status} />],
            ['Document', (row) => row.document_name ? <button className="small" onClick={() => openDocument(row)}>View</button> : 'None'],
            ['Action', (row) => <button className="small secondary" onClick={() => { setSelected(row); setRemarks(row.manager_remarks || ''); }}>Review</button>]
          ]}
        />
      </section>
      {selected && (
        <div className="modal-backdrop">
          <section className="modal">
            <h3>Review Request</h3>
            <p><strong>{selected.employee?.username}</strong> requested leave from {selected.start_date} to {selected.end_date}.</p>
            <p>{selected.reason}</p>
            <label>
              Remarks
              <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows="4" />
            </label>
            <div className="modal-actions">
              <button className="secondary" onClick={() => setSelected(null)}>Cancel</button>
              <button className="danger" onClick={() => decide('Rejected')}>Reject</button>
              <button onClick={() => decide('Approved')}>Approve</button>
            </div>
          </section>
        </div>
      )}
    </Layout>
  );
}

export default ManagerLeaves;
