// Login and employee registration screen.
import { useEffect, useState } from 'react';
import { apiRequest } from '../api.js';
import Layout from '../components/Layout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useRouter } from '../router/RouterContext.jsx';

// Handles both login and employee self-registration.
function Login() {
  const { login, user } = useAuth();
  const { navigate } = useRouter();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    // Already-authenticated users should go directly to their portal.
    if (user) navigate(user.role === 'manager' ? '/manager' : '/employee');
  }, [user, navigate]);

  // Calls the matching auth endpoint and stores the returned session.
  async function submit(event) {
    event.preventDefault();
    setError('');

    try {
      const data = await apiRequest(`/auth/${mode === 'login' ? 'login' : 'register'}`, {
        method: 'POST',
        body: JSON.stringify(form)
      });
      login(data.user, data.token);
      navigate(data.user.role === 'manager' ? '/manager' : '/employee');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Layout>
      <section className="auth-panel">
        <div>
          <p className="eyebrow">Secure access</p>
          <h2>{mode === 'login' ? 'Sign in' : 'Create employee account'}</h2>
          <p className="muted">Manager demo: manager@gcu.in / Manager@123</p>
        </div>
        <form onSubmit={submit}>
          <label>
            Username
            <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          </label>
          <label>
            Password
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </label>
          {error && <p className="error">{error}</p>}
          <button>{mode === 'login' ? 'Login' : 'Register'}</button>
        </form>
        <button className="link-button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'Need an employee account?' : 'Already have an account?'}
        </button>
      </section>
    </Layout>
  );
}

export default Login;
