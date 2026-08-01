// Manager-only login page with predefined demo credentials.
import AuthForm from "./AuthForm.jsx";

// Passes manager-specific auth endpoint and demo values to the shared form.
function ManagerLogin() {
  return (
    <AuthForm
      endpoint="/auth/login"
      expectedRole="manager"
      eyebrow="Manager access"
      title="Manager login"
      helper="Demo: manager@gcu.in / Manager@123"
      demoCredentials={{ username: "manager@gcu.in", password: "Manager@123" }}
      submitLabel="Login as manager"
      alternateLabel="Employee login"
      alternatePath="/employee/login"
    />
  );
}

export default ManagerLogin;
