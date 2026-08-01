// Shared auth form for role-specific login and employee registration screens.
import { Pencil, Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { apiRequest } from "../api.js";
import Layout from "../components/Layout.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useRouter } from "../router/RouterContext.jsx";

// Reusable auth screen that supports login, registration, and optional demo autofill.
function AuthForm({
  endpoint,
  expectedRole,
  eyebrow,
  title,
  helper,
  demoCredentials,
  submitLabel,
  alternateLabel,
  alternatePath,
}) {
  const { login, user } = useAuth();
  const { navigate } = useRouter();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    // If a logged-in user lands here, send them to the correct portal.
    if (user) navigate(user.role === "manager" ? "/manager" : "/employee");
  }, [user, navigate]);

  // Copies known demo credentials into the controlled input fields.
  function fillDemoCredentials() {
    if (!demoCredentials) return;
    setForm({
      username: demoCredentials.username,
      password: demoCredentials.password,
    });
    setError("");
  }

  // Sends the auth request, stores the returned JWT, and routes by role.
  async function submit(event) {
    event.preventDefault();
    setError("");

    try {
      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(form),
      });

      if (expectedRole && data.user.role !== expectedRole) {
        throw new Error(`Please use the ${data.user.role} login page for this account.`);
      }

      login(data.user, data.token);
      navigate(data.user.role === "manager" ? "/manager" : "/employee");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Layout>
      <section className="auth-panel">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
          {helper && (
            <div className="demo-line">
              <p className="muted">{helper}</p>
              {demoCredentials && (
                <button
                  className="icon-button"
                  type="button"
                  onClick={fillDemoCredentials}
                  title="Fill demo credentials"
                  aria-label="Fill demo credentials"
                >
                  <Pencil size={16} />
                </button>
              )}
            </div>
          )}
        </div>
        <form onSubmit={submit}>
          <label>
            Username
            <input
              autoComplete="username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
          </label>
          <label>
            Password
            <div className="password-field">
              <input
                autoComplete="current-password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? "Hide password" : "Show password"}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          {error && <p className="error">{error}</p>}
          <button>{submitLabel}</button>
        </form>
        <button className="link-button" onClick={() => navigate(alternatePath)}>
          {alternateLabel}
        </button>
      </section>
    </Layout>
  );
}

export default AuthForm;
