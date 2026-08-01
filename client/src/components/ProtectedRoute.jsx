// Route guard that enforces login and role-based page access.
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useRouter } from '../router/RouterContext.jsx';

// Redirects unauthenticated users and users with the wrong role.
function ProtectedRoute({ role, children }) {
  const { user } = useAuth();
  const { navigate } = useRouter();

  useEffect(() => {
    if (!user) {
      navigate(role === 'employee' ? '/employee/login' : '/manager/login');
    } else if (role && user.role !== role) {
      navigate(user.role === 'manager' ? '/manager' : '/employee');
    }
  }, [navigate, role, user]);

  if (!user || (role && user.role !== role)) return null;

  return children;
}

export default ProtectedRoute;
