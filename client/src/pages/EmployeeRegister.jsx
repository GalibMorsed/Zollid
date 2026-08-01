// Employee self-registration page.
import AuthForm from './AuthForm.jsx';

// Registration intentionally has no demo autofill because it creates a new user.
function EmployeeRegister() {
  return (
    <AuthForm
      endpoint="/auth/register"
      eyebrow="Employee registration"
      title="Create employee account"
      helper="Managers cannot be registered from this page."
      submitLabel="Register employee"
      alternateLabel="Already have an employee account?"
      alternatePath="/employee/login"
    />
  );
}

export default EmployeeRegister;
