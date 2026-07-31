// Manager page for viewing all registered employee accounts.
import { useEffect, useState } from 'react';
import { apiRequest } from '../../api.js';
import DataTable from '../../components/DataTable.jsx';
import Layout from '../../components/Layout.jsx';

// Loads basic employee profile data for the manager portal.
function Employees() {
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // Only employee-role users are returned by this manager endpoint.
    apiRequest('/manager/employees')
      .then((data) => setEmployees(data.employees))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <Layout>
      <section className="panel">
        <h2>Registered Employees</h2>
        {error && <p className="error">{error}</p>}
        <DataTable
          rows={employees}
          columns={[
            ['Username', (row) => row.username],
            ['Date Joined', (row) => new Date(row.created_at).toLocaleDateString()]
          ]}
        />
      </section>
    </Layout>
  );
}

export default Employees;
