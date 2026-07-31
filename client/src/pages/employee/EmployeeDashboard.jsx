// Employee landing page with quick actions and status notifications.
import { useEffect, useState } from 'react';
import { apiRequest } from '../../api.js';
import Layout from '../../components/Layout.jsx';
import Toasts from '../../components/Toasts.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useRouter } from '../../router/RouterContext.jsx';

// Shows the employee welcome view and polls for unread notifications.
function EmployeeDashboard() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    let cancelled = false;

    // Fetches unread approval/rejection messages and shows them as toasts.
    async function loadNotifications() {
      try {
        const data = await apiRequest('/employee/notifications');
        if (!cancelled && data.notifications.length) {
          setToasts(data.notifications);
          setTimeout(() => setToasts([]), 6000);
        }
      } catch {
        setToasts([]);
      }
    }

    // Polling keeps notifications visible even if the manager acts while logged in.
    loadNotifications();
    const timer = setInterval(loadNotifications, 20000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  return (
    <Layout>
      <Toasts items={toasts} />
      <section className="dashboard">
        <p className="eyebrow">Employee Portal</p>
        <h2>Welcome, {user.username}</h2>
        <div className="actions-grid">
          <button onClick={() => navigate('/employee/apply')}>Apply Leave</button>
          <button className="secondary" onClick={() => navigate('/employee/history')}>View Leave History</button>
        </div>
      </section>
    </Layout>
  );
}

export default EmployeeDashboard;
