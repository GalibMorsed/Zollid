// App-level route composition for the single-page frontend.
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import EmployeeLogin from './pages/EmployeeLogin.jsx';
import EmployeeRegister from './pages/EmployeeRegister.jsx';
import ManagerLogin from './pages/ManagerLogin.jsx';
import ApplyLeave from './pages/employee/ApplyLeave.jsx';
import EmployeeDashboard from './pages/employee/EmployeeDashboard.jsx';
import LeaveHistory from './pages/employee/LeaveHistory.jsx';
import Employees from './pages/manager/Employees.jsx';
import ManagerLeaves from './pages/manager/ManagerLeaves.jsx';
import { RouterProvider, useRouter } from './router/RouterContext.jsx';

// Selects the current page component from the lightweight router path.
function App() {
  const { path } = useRouter();
  const routes = {
    '/login': <ManagerLogin />,
    '/manager/login': <ManagerLogin />,
    '/employee/login': <EmployeeLogin />,
    '/employee/register': <EmployeeRegister />,
    '/employee': <ProtectedRoute role="employee"><EmployeeDashboard /></ProtectedRoute>,
    '/employee/apply': <ProtectedRoute role="employee"><ApplyLeave /></ProtectedRoute>,
    '/employee/history': <ProtectedRoute role="employee"><LeaveHistory /></ProtectedRoute>,
    '/manager': <ProtectedRoute role="manager"><ManagerLeaves /></ProtectedRoute>,
    '/manager/employees': <ProtectedRoute role="manager"><Employees /></ProtectedRoute>
  };

  if (path === '/') {
    return <ManagerLogin />;
  }

  return routes[path] || <ManagerLogin />;
}

// Wraps the application with shared routing and authentication state.
function AppRoot() {
  return (
    <RouterProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </RouterProvider>
  );
}

export default AppRoot;
