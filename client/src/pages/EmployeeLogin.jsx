// Employee login page with sample employee demo credentials.
import AuthForm from "./AuthForm.jsx";

// Passes employee-specific auth endpoint and demo values to the shared form.
function EmployeeLogin() {
  return (
    <AuthForm
      endpoint="/auth/login"
      expectedRole="employee"
      eyebrow="Employee access"
      title="Employee login"
      helper="Demo: employee1 / Employee@123"
      demoCredentials={{ username: "employee1", password: "Employee@123" }}
      submitLabel="Login as employee"
      alternateLabel="Create employee account"
      alternatePath="/employee/register"
    />
  );
}

export default EmployeeLogin;
