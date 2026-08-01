// Shared page frame used by auth, employee, and manager screens.
import { useAuth } from '../context/AuthContext.jsx';
import { useRouter } from '../router/RouterContext.jsx';
import NavLink from './NavLink.jsx';

// Renders the header, role-specific navigation, and page content area.
function Layout({ children }) {
  const { user, logout } = useAuth();
  const { navigate, path } = useRouter();

  // Clears the browser session and returns the user to the login page.
  function handleLogout() {
    const loginPath = user?.role === 'employee' ? '/employee/login' : '/manager/login';
    logout();
    navigate(loginPath);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Employee Leave</p>
          <h1>Management System</h1>
        </div>
        {user ? (
          <div className="topbar-actions">
            <div className="user-profile">
              <div className="avatar">{user.username.charAt(0).toUpperCase()}</div>
              <span className="username">{user.username}</span>
            </div>
            <button className="secondary logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <div className="topbar-actions">
            {path === '/manager/login' || path === '/login' ? (
              <button className="secondary" onClick={() => navigate('/employee/login')}>Employee Login</button>
            ) : (
              <button className="secondary" onClick={() => navigate('/manager/login')}>Manager Login</button>
            )}
          </div>
        )}
      </header>
      {user && (
        <nav className="tabs">
          {user.role === 'employee' && (
            <>
              <NavLink to="/employee">Dashboard</NavLink>
              <NavLink to="/employee/apply">Apply Leave</NavLink>
              <NavLink to="/employee/history">Leave History</NavLink>
            </>
          )}
          {user.role === 'manager' && (
            <>
              <NavLink to="/manager">Leave Requests</NavLink>
              <NavLink to="/manager/employees">Employees</NavLink>
            </>
          )}
        </nav>
      )}
      <main>{children}</main>
    </div>
  );
}

export default Layout;
