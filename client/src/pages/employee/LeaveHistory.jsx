// Employee page that lists all leave requests submitted by the current user.
import { useEffect, useState } from 'react';
import { apiRequest } from '../../api.js';
import DataTable from '../../components/DataTable.jsx';
import Layout from '../../components/Layout.jsx';
import Status from '../../components/Status.jsx';

// Loads and displays the employee's leave history.
function LeaveHistory() {
  const [leaves, setLeaves] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // The backend filters records by the authenticated employee ID.
    apiRequest('/employee/leaves')
      .then((data) => setLeaves(data.leaves))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <Layout>
      <section className="panel">
        <h2>Leave History</h2>
        {error && <p className="error">{error}</p>}
        <DataTable
          rows={leaves}
          columns={[
            ['Dates', (row) => `${row.start_date} to ${row.end_date}`],
            ['Reason', (row) => row.reason],
            ['Status', (row) => <Status value={row.status} />],
            ['Manager Remarks', (row) => row.manager_remarks || 'Pending review']
          ]}
        />
      </section>
    </Layout>
  );
}

export default LeaveHistory;
