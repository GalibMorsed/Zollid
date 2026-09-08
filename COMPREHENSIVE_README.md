# Employee Leave Management System - Complete Technical Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [File Structure and Architecture](#file-structure-and-architecture)
3. [Database Schema and Relationships](#database-schema-and-relationships)
4. [API Endpoints and CRUD Operations](#api-endpoints-and-crud-operations)
5. [Frontend Architecture](#frontend-architecture)
6. [Backend Architecture](#backend-architecture)
7. [Authentication and Authorization Flow](#authentication-and-authorization-flow)
8. [Component Breakdown](#component-breakdown)
9. [Environment Configuration](#environment-configuration)
10. [Data Flow and Connections](#data-flow-and-connections)

---

## Project Overview

This is a full-stack Employee Leave Management System built with:
- **Frontend**: React 18.3.1 + Vite 8.1.5
- **Backend**: Express.js 4.21.0 + Node.js
- **Database**: PostgreSQL via Supabase
- **Storage**: Supabase Storage for document uploads
- **Authentication**: JWT (JSON Web Tokens) with bcryptjs password hashing
- **File Uploads**: Multer for handling multipart form data

### Key Features
- Employee self-registration and login
- Predefined manager account (no public manager registration)
- Role-based access control (RBAC)
- Leave request submission with optional document upload
- Manager leave approval/rejection workflow
- In-app notifications for employees
- Document management with signed URLs

---

## File Structure and Architecture

```
Zollid/
├── client/                          # React Frontend Application
│   ├── src/
│   │   ├── components/              # Reusable UI Components
│   │   │   ├── DataTable.jsx       # Generic table renderer
│   │   │   ├── Layout.jsx          # Main page layout with navigation
│   │   │   ├── NavLink.jsx         # Navigation link component
│   │   │   ├── ProtectedRoute.jsx  # Route guard for authentication
│   │   │   ├── Status.jsx          # Status badge component
│   │   │   └── Toasts.jsx          # Toast notification component
│   │   ├── context/                # React Context providers
│   │   │   └── AuthContext.jsx     # Authentication state management
│   │   ├── pages/                   # Page components
│   │   │   ├── AuthForm.jsx        # Shared authentication form
│   │   │   ├── EmployeeLogin.jsx   # Employee login page
│   │   │   ├── EmployeeRegister.jsx # Employee registration page
│   │   │   ├── ManagerLogin.jsx    # Manager login page
│   │   │   ├── employee/           # Employee-specific pages
│   │   │   │   ├── ApplyLeave.jsx  # Leave application form
│   │   │   │   ├── EmployeeDashboard.jsx # Employee home
│   │   │   │   └── LeaveHistory.jsx # Employee leave history
│   │   │   └── manager/            # Manager-specific pages
│   │   │       ├── Employees.jsx   # Employee list
│   │   │       └── ManagerLeaves.jsx # Leave request management
│   │   ├── router/                 # Custom router implementation
│   │   │   └── RouterContext.jsx   # Client-side routing context
│   │   ├── api.js                  # Centralized API client
│   │   ├── App.jsx                 # Main application component
│   │   ├── main.jsx                # React entry point
│   │   └── styles.css               # Global styles
│   ├── .env                        # Frontend environment variables
│   ├── .env.example                # Environment template
│   ├── index.html                  # HTML template
│   └── package.json                # Frontend dependencies
├── server/                         # Express Backend Application
│   ├── src/
│   │   ├── config/                 # Configuration files
│   │   │   └── supabase.js         # Supabase client configuration
│   │   ├── middleware/             # Express middleware
│   │   │   └── auth.js             # Authentication & authorization middleware
│   │   ├── routes/                 # API route handlers
│   │   │   ├── auth.js             # Authentication endpoints
│   │   │   ├── employee.js         # Employee-specific endpoints
│   │   │   └── manager.js          # Manager-specific endpoints
│   │   ├── utils/                  # Utility functions
│   │   │   └── auth.js             # JWT token utilities
│   │   └── server.js               # Express application entry point
│   ├── api/                        # Vercel deployment entry
│   │   └── index.js                # Serverless handler export
│   ├── scripts/                    # Utility scripts
│   │   └── seed.js                 # Database seeding script
│   ├── .env                        # Backend environment variables
│   ├── .env.example                # Environment template
│   ├── vercel.json                 # Vercel deployment config
│   └── package.json                # Backend dependencies
├── supabase/                        # Database schema
│   └── schema.sql                  # SQL schema and migrations
├── package.json                    # Root package.json with scripts
└── README.md                       # Project documentation
```

---

## Database Schema and Relationships

### Tables Overview

#### 1. `app_users` Table
Stores user accounts with role-based access control.

**Columns:**
- `id` (UUID, Primary Key): Unique user identifier
- `username` (TEXT, Unique): User login identifier (lowercase)
- `password_hash` (TEXT): Bcrypt hashed password (never stored plain text)
- `role` (TEXT): User role - 'employee' or 'manager'
- `created_at` (TIMESTAMP): Account creation timestamp

**Relationships:**
- One-to-many with `leave_requests` (employee_id foreign key)
- One-to-many with `leave_requests` (decided_by foreign key for manager decisions)
- One-to-many with `notifications` (user_id foreign key)

**Constraints:**
- `username` must be unique
- `role` must be either 'employee' or 'manager'
- Manager username 'manager@gcu.in' is reserved and cannot be registered publicly

#### 2. `leave_requests` Table
Stores leave requests submitted by employees.

**Columns:**
- `id` (UUID, Primary Key): Unique request identifier
- `employee_id` (UUID, Foreign Key): References `app_users.id`
- `reason` (TEXT): Leave reason/description
- `start_date` (DATE): Leave start date
- `end_date` (DATE): Leave end date
- `document_path` (TEXT, Nullable): Storage path for uploaded document
- `document_name` (TEXT, Nullable): Original document filename
- `status` (TEXT): Request status - 'Pending', 'Approved', or 'Rejected'
- `manager_remarks` (TEXT, Nullable): Manager's decision comments
- `decided_by` (UUID, Nullable, Foreign Key): References `app_users.id` (manager)
- `decided_at` (TIMESTAMP, Nullable): Decision timestamp
- `created_at` (TIMESTAMP): Request submission timestamp

**Relationships:**
- Many-to-one with `app_users` (employee_id → app_users.id)
- Many-to-one with `app_users` (decided_by → app_users.id)
- One-to-many with `notifications` (leave_request_id foreign key)

**Constraints:**
- `end_date` cannot be before `start_date`
- `status` must be one of: 'Pending', 'Approved', 'Rejected'
- `employee_id` must reference valid user with 'employee' role

#### 3. `notifications` Table
Stores in-app notifications for employees.

**Columns:**
- `id` (UUID, Primary Key): Unique notification identifier
- `user_id` (UUID, Foreign Key): References `app_users.id`
- `leave_request_id` (UUID, Foreign Key): References `leave_requests.id`
- `message` (TEXT): Notification message content
- `is_read` (BOOLEAN): Read status flag
- `created_at` (TIMESTAMP): Notification creation timestamp

**Relationships:**
- Many-to-one with `app_users` (user_id → app_users.id)
- Many-to-one with `leave_requests` (leave_request_id → leave_requests.id)

**Constraints:**
- `is_read` defaults to false
- Notifications are automatically marked as read when fetched

### Storage Bucket

#### `leave-documents` Bucket
Stores uploaded supporting documents for leave requests.

**Structure:**
- Files organized by employee ID: `{employee_id}/{timestamp}-{filename}`
- Public access disabled (requires signed URLs)
- Maximum file size: 5MB
- Supported formats: All file types (validated by backend)

### Row Level Security (RLS) Policies

The schema includes RLS policies to ensure:
- Employees can only view their own leave requests
- Managers can view all leave requests
- Document access requires authentication
- Notifications are user-isolated

---

## API Endpoints and CRUD Operations

### Base URL
- Development: `http://localhost:5050/api`
- Production: Configured via `VITE_API_URL` environment variable

### Authentication Endpoints (`/api/auth`)

#### POST `/api/auth/register`
**Purpose**: Register new employee accounts

**Request Body:**
```json
{
  "username": "employee1",
  "password": "Employee@123"
}
```

**Validation:**
- Username required, trimmed, converted to lowercase
- Password required, minimum 6 characters
- Username cannot be 'manager@gcu.in' (reserved)
- Username must be unique

**Process:**
1. Validate input fields
2. Hash password using bcrypt (salt rounds: 10)
3. Insert into `app_users` table with role='employee'
4. Generate JWT token with user payload
5. Return user data and token

**Response (201 Created):**
```json
{
  "user": {
    "id": "uuid",
    "username": "employee1",
    "role": "employee",
    "createdAt": "2026-08-01T10:00:00Z"
  },
  "token": "jwt_token_string"
}
```

**Error Responses:**
- 400: Invalid input or reserved username
- 409: Username already exists
- 500: Registration failed

---

#### POST `/api/auth/employee/login`
**Purpose**: Authenticate employee users

**Request Body:**
```json
{
  "username": "employee1",
  "password": "Employee@123"
}
```

**Process:**
1. Validate input fields
2. Query `app_users` by username
3. Verify user role is 'employee'
4. Compare password with bcrypt hash
5. Generate JWT token (8-hour expiry)
6. Return user data and token

**Response (200 OK):**
```json
{
  "user": {
    "id": "uuid",
    "username": "employee1",
    "role": "employee",
    "createdAt": "2026-08-01T10:00:00Z"
  },
  "token": "jwt_token_string"
}
```

**Error Responses:**
- 400: Missing credentials
- 401: Invalid credentials or wrong role

---

#### POST `/api/auth/manager/login`
**Purpose**: Authenticate manager users

**Request Body:**
```json
{
  "username": "manager@gcu.in",
  "password": "Manager@123"
}
```

**Process:**
1. Validate input fields
2. Query `app_users` by username
3. Verify user role is 'manager'
4. Compare password with bcrypt hash
5. Generate JWT token (8-hour expiry)
6. Return user data and token

**Response (200 OK):**
```json
{
  "user": {
    "id": "uuid",
    "username": "manager@gcu.in",
    "role": "manager",
    "createdAt": "2026-08-01T10:00:00Z"
  },
  "token": "jwt_token_string"
}
```

**Error Responses:**
- 400: Missing credentials
- 401: Invalid credentials or wrong role

---

#### POST `/api/auth/login`
**Purpose**: Backward-compatible login endpoint

**Process:**
- Automatically routes to employee or manager login based on username
- If username is 'manager@gcu.in' → manager login
- Otherwise → employee login

---

#### GET `/api/auth/me`
**Purpose**: Get current authenticated user

**Authentication**: Required (Bearer token)

**Response (200 OK):**
```json
{
  "user": {
    "id": "uuid",
    "username": "employee1",
    "role": "employee"
  }
}
```

**Error Responses:**
- 401: Invalid or expired token

---

### Employee Endpoints (`/api/employee`)

#### GET `/api/employee/leaves`
**Purpose**: Get current employee's leave history

**Authentication**: Required (Bearer token, employee role)

**Process:**
1. Verify JWT and extract user ID
2. Query `leave_requests` filtered by `employee_id = req.user.id`
3. Order by `created_at` descending
4. Return filtered results

**Response (200 OK):**
```json
{
  "leaves": [
    {
      "id": "uuid",
      "reason": "Family function",
      "start_date": "2026-08-05",
      "end_date": "2026-08-07",
      "document_name": "invitation.pdf",
      "status": "Pending",
      "manager_remarks": null,
      "created_at": "2026-08-01T10:00:00Z"
    }
  ]
}
```

**Error Responses:**
- 401: Invalid/expired token or wrong role
- 500: Database error

---

#### POST `/api/employee/leaves`
**Purpose**: Submit new leave request with optional document

**Authentication**: Required (Bearer token, employee role)

**Request Format**: `multipart/form-data`

**Fields:**
- `reason` (string, required): Leave reason
- `startDate` (string, required): Start date (YYYY-MM-DD)
- `endDate` (string, required): End date (YYYY-MM-DD)
- `document` (file, optional): Supporting document (max 5MB)

**Validation:**
- All required fields present
- End date not before start date
- File size ≤ 5MB if document provided

**Process:**
1. Verify JWT and extract user ID
2. Validate form data
3. If document provided:
   - Sanitize filename (remove special characters)
   - Generate storage path: `{user_id}/{timestamp}-{sanitized_filename}`
   - Upload to Supabase Storage bucket
   - Store path and original filename
4. Insert into `leave_requests` table
5. Return created record

**Response (201 Created):**
```json
{
  "leave": {
    "id": "uuid",
    "reason": "Family function",
    "start_date": "2026-08-05",
    "end_date": "2026-08-07",
    "document_name": "invitation.pdf",
    "status": "Pending",
    "manager_remarks": null,
    "created_at": "2026-08-01T10:00:00Z"
  }
}
```

**Error Responses:**
- 400: Invalid input or date range
- 401: Invalid/expired token or wrong role
- 500: Upload or database error

---

#### GET `/api/employee/notifications`
**Purpose**: Get unread notifications for current employee

**Authentication**: Required (Bearer token, employee role)

**Process:**
1. Verify JWT and extract user ID
2. Query `notifications` filtered by `user_id = req.user.id` and `is_read = false`
3. Order by `created_at` descending
4. Mark fetched notifications as read (update `is_read = true`)
5. Return notifications

**Response (200 OK):**
```json
{
  "notifications": [
    {
      "id": "uuid",
      "message": "Your leave request from 2026-08-05 to 2026-08-07 was approved.",
      "leave_request_id": "uuid",
      "created_at": "2026-08-02T14:30:00Z"
    }
  ]
}
```

**Error Responses:**
- 401: Invalid/expired token or wrong role
- 500: Database error

---

### Manager Endpoints (`/api/manager`)

#### GET `/api/manager/employees`
**Purpose**: Get list of all registered employees

**Authentication**: Required (Bearer token, manager role)

**Process:**
1. Verify JWT and user role is 'manager'
2. Query `app_users` filtered by `role = 'employee'`
3. Order by `created_at` descending
4. Return employee list

**Response (200 OK):**
```json
{
  "employees": [
    {
      "id": "uuid",
      "username": "employee1",
      "created_at": "2026-08-01T10:00:00Z"
    }
  ]
}
```

**Error Responses:**
- 401: Invalid/expired token or wrong role
- 500: Database error

---

#### GET `/api/manager/leaves`
**Purpose**: Get all leave requests with employee information

**Authentication**: Required (Bearer token, manager role)

**Process:**
1. Verify JWT and user role is 'manager'
2. Query `leave_requests` with joined `app_users` data
3. Use Supabase select with foreign key relationship
4. Order by `created_at` descending
5. Return results with employee username

**Response (200 OK):**
```json
{
  "leaves": [
    {
      "id": "uuid",
      "reason": "Family function",
      "start_date": "2026-08-05",
      "end_date": "2026-08-07",
      "document_path": "employee1/1234567890-invitation.pdf",
      "document_name": "invitation.pdf",
      "status": "Pending",
      "manager_remarks": null,
      "created_at": "2026-08-01T10:00:00Z",
      "employee": {
        "id": "uuid",
        "username": "employee1"
      }
    }
  ]
}
```

**Error Responses:**
- 401: Invalid/expired token or wrong role
- 500: Database error

---

#### GET `/api/manager/leaves/:id/document`
**Purpose**: Get signed URL to view leave request document

**Authentication**: Required (Bearer token, manager role)

**Process:**
1. Verify JWT and user role is 'manager'
2. Query `leave_requests` by ID to get `document_path`
3. Generate signed URL from Supabase Storage (5-minute expiry)
4. Return signed URL

**Response (200 OK):**
```json
{
  "url": "https://signed-url-expires-in-5-minutes"
}
```

**Error Responses:**
- 401: Invalid/expired token or wrong role
- 404: Document not found
- 500: URL generation error

---

#### PATCH `/api/manager/leaves/:id/decision`
**Purpose**: Approve or reject leave request

**Authentication**: Required (Bearer token, manager role)

**Request Body:**
```json
{
  "status": "Approved",
  "remarks": "Approved. Please update the team calendar."
}
```

**Validation:**
- Status must be 'Approved' or 'Rejected'
- Remarks are required

**Process:**
1. Verify JWT and user role is 'manager'
2. Validate status and remarks
3. Fetch current leave request to get employee_id
4. Update `leave_requests`:
   - Set `status` to Approved/Rejected
   - Set `manager_remarks`
   - Set `decided_by` to manager's user ID
   - Set `decided_at` to current timestamp
5. Create notification for employee:
   - Link to leave request
   - Include decision message
   - Set `is_read = false`
6. Return updated leave request

**Response (200 OK):**
```json
{
  "leave": {
    "id": "uuid",
    "reason": "Family function",
    "start_date": "2026-08-05",
    "end_date": "2026-08-07",
    "status": "Approved",
    "manager_remarks": "Approved. Please update the team calendar.",
    "created_at": "2026-08-01T10:00:00Z"
  }
}
```

**Error Responses:**
- 400: Invalid status or missing remarks
- 401: Invalid/expired token or wrong role
- 404: Leave request not found
- 500: Database error

---

### Health Check Endpoints

#### GET `/`
**Purpose**: API information endpoint

**Response (200 OK):**
```json
{
  "ok": true,
  "name": "Zollid API",
  "health": "/api/health"
}
```

#### GET `/api/health`
**Purpose**: Health check endpoint

**Response (200 OK):**
```json
{
  "ok": true
}
```

---

## Frontend Architecture

### Application Structure

#### Entry Point (`main.jsx`)
```javascript
// React entry point that mounts the application into index.html
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**Purpose**: Mounts React application to DOM element with id 'root'

---

#### Main Application (`App.jsx`)
```javascript
// App-level route composition for the single-page frontend
```

**Key Functions:**
- **Route Mapping**: Defines path-to-component mappings
- **Path-Based Rendering**: Uses custom router to select components
- **Role-Based Routing**: Different routes for employee vs manager

**Route Configuration:**
```javascript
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
```

**Component Hierarchy:**
```
AppRoot (Provider Wrapper)
└── RouterProvider
    └── AuthProvider
        └── App (Route Selector)
            └── Page Components
```

---

### Custom Router (`RouterContext.jsx`)

**Purpose**: Lightweight client-side router implementation

**Key Features:**
- Browser history integration
- Path state management
- Navigation helper function
- Back/forward button support

**State Management:**
```javascript
const [path, setPath] = useState(window.location.pathname);
```

**Navigation Function:**
```javascript
navigate: (to) => {
  if (window.location.pathname !== to) {
    window.history.pushState({}, '', to);
  }
  setPath(to);
}
```

**Browser Integration:**
- Listens for `popstate` events (back/forward buttons)
- Keeps React state synchronized with browser URL
- No external routing library dependency

---

### Authentication Context (`AuthContext.jsx`)

**Purpose**: Centralized authentication state management

**State:**
```javascript
const [user, setUser] = useState(() => {
  const saved = localStorage.getItem('user');
  return saved ? JSON.parse(saved) : null;
});
```

**Key Functions:**
- **login(user, token)**: Stores user and token in localStorage and state
- **logout()**: Clears localStorage and state
- **Persistence**: Restores user from localStorage on page refresh

**Storage:**
- `localStorage.getItem('user')`: User object
- `localStorage.getItem('token')`: JWT token

**Context API:**
```javascript
const auth = useMemo(() => ({
  user,
  login: (nextUser, token) => { /* ... */ },
  logout: () => { /* ... */ }
}), [user]);
```

---

### API Client (`api.js`)

**Purpose**: Centralized HTTP client for backend communication

**Configuration:**
```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api';
```

**Key Features:**
- Automatic token injection from localStorage
- JSON content-type handling
- FormData support for file uploads
- Error normalization

**Request Process:**
```javascript
export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = new Headers(options.headers || {});

  // Skip Content-Type for FormData (browser sets boundary)
  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Add Authorization header if token exists
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}
```

**Usage Pattern:**
```javascript
// GET request
const data = await apiRequest('/employee/leaves');

// POST request with JSON
const data = await apiRequest('/auth/login', {
  method: 'POST',
  body: JSON.stringify({ username, password })
});

// POST request with FormData (file upload)
const body = new FormData();
body.append('document', file);
const data = await apiRequest('/employee/leaves', { method: 'POST', body });
```

---

### Components Breakdown

#### Layout Component (`Layout.jsx`)
**Purpose**: Shared page layout with header and navigation

**Features:**
- Dynamic header based on authentication state
- Role-specific navigation tabs
- User profile display with avatar
- Logout functionality
- Cross-linking between employee/manager portals

**Header Logic:**
```javascript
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
```

**Navigation Tabs:**
- Employee: Dashboard, Apply Leave, Leave History
- Manager: Leave Requests, Employees

---

#### ProtectedRoute Component (`ProtectedRoute.jsx`)
**Purpose**: Route guard for authentication and authorization

**Logic:**
```javascript
useEffect(() => {
  if (!user) {
    navigate(role === 'employee' ? '/employee/login' : '/manager/login');
  } else if (role && user.role !== role) {
    navigate(user.role === 'manager' ? '/manager' : '/employee');
  }
}, [navigate, role, user]);
```

**Redirection Rules:**
- No user → Redirect to appropriate login page
- Wrong role → Redirect to correct portal
- Valid user and role → Render children

---

#### DataTable Component (`DataTable.jsx`)
**Purpose**: Reusable table renderer for list views

**Props:**
- `rows`: Array of data objects
- `columns`: Array of [label, renderFunction] pairs

**Render Pattern:**
```javascript
columns.map(([label, render]) => <td key={label}>{render(row)}</td>)
```

**Usage Example:**
```javascript
<DataTable
  rows={leaves}
  columns={[
    ['Dates', (row) => `${row.start_date} to ${row.end_date}`],
    ['Reason', (row) => row.reason],
    ['Status', (row) => <Status value={row.status} />]
  ]}
/>
```

---

#### Status Component (`Status.jsx`)
**Purpose**: Display status badges with styling

**Styling:**
```javascript
<span className={`status status-${value.toLowerCase()}`}>{value}</span>
```

**CSS Classes:**
- `status-pending`: Yellow/orange styling
- `status-approved`: Green styling
- `status-rejected`: Red styling

---

#### Toasts Component (`Toasts.jsx`)
**Purpose**: Display temporary notification messages

**Behavior:**
- Auto-dismiss after 6 seconds
- Stacked display for multiple notifications
- Used for employee approval/rejection notifications

---

### Page Components

#### AuthForm Component (`AuthForm.jsx`)
**Purpose**: Shared authentication form for login and registration

**Props:**
- `endpoint`: API endpoint path
- `expectedRole`: Required user role
- `eyebrow`: Small header text
- `title`: Form title
- `helper`: Helper text with demo credentials
- `demoCredentials`: Object with username/password
- `submitLabel`: Button text
- `alternateLabel`: Link text
- `alternatePath`: Link destination

**State:**
```javascript
const [form, setForm] = useState({ username: "", password: "" });
const [error, setError] = useState("");
const [showPassword, setShowPassword] = useState(false);
```

**Key Functions:**
- `fillDemoCredentials()`: Auto-fills demo credentials
- `submit()`: Handles form submission and authentication

**Demo Credential Integration:**
```javascript
{demoCredentials && (
  <button
    className="icon-button"
    type="button"
    onClick={fillDemoCredentials}
    title="Fill demo credentials"
  >
    <Pencil size={16} />
  </button>
)}
```

---

#### EmployeeLogin Component
**Purpose**: Employee-specific login page

**Configuration:**
```javascript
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
```

---

#### EmployeeRegister Component
**Purpose**: Employee self-registration page

**Configuration:**
```javascript
<AuthForm
  endpoint="/auth/register"
  eyebrow="Employee registration"
  title="Create employee account"
  helper="Managers cannot be registered from this page."
  submitLabel="Register employee"
  alternateLabel="Already have an employee account?"
  alternatePath="/employee/login"
/>
```

**Note**: No demo credentials for registration (creates new user)

---

#### ManagerLogin Component
**Purpose**: Manager-specific login page

**Configuration:**
```javascript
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
```

---

#### EmployeeDashboard Component
**Purpose**: Employee landing page with quick actions

**Features:**
- Welcome message with username
- Quick action buttons
- Notification polling (every 20 seconds)
- Toast notification display

**Notification Polling:**
```javascript
useEffect(() => {
  let cancelled = false;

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

  loadNotifications();
  const timer = setInterval(loadNotifications, 20000);

  return () => {
    cancelled = true;
    clearInterval(timer);
  };
}, []);
```

**Actions:**
- Apply Leave → Navigate to `/employee/apply`
- View Leave History → Navigate to `/employee/history`

---

#### ApplyLeave Component
**Purpose**: Leave request submission form

**State:**
```javascript
const [form, setForm] = useState({ 
  reason: '', 
  startDate: '', 
  endDate: '', 
  document: null 
});
const [error, setError] = useState('');
const [saving, setSaving] = useState(false);
```

**Form Fields:**
- Reason (textarea)
- Start Date (date input)
- End Date (date input)
- Supporting Document (file input, optional)

**Submission Process:**
```javascript
async function submit(event) {
  event.preventDefault();
  setError('');
  setSaving(true);

  const body = new FormData();
  body.append('reason', form.reason);
  body.append('startDate', form.startDate);
  body.append('endDate', form.endDate);
  if (form.document) body.append('document', form.document);

  try {
    await apiRequest('/employee/leaves', { method: 'POST', body });
    navigate('/employee/history');
  } catch (err) {
    setError(err.message);
  } finally {
    setSaving(false);
  }
}
```

**Validation:**
- Backend validates required fields
- Backend validates date range
- File size limited to 5MB

---

#### LeaveHistory Component
**Purpose**: Display employee's leave request history

**Data Loading:**
```javascript
useEffect(() => {
  apiRequest('/employee/leaves')
    .then((data) => setLeaves(data.leaves))
    .catch((err) => setError(err.message));
}, []);
```

**Table Columns:**
- Dates: Formatted as "start_date to end_date"
- Reason: Leave reason text
- Status: Status badge component
- Manager Remarks: Shows remarks or "Pending review"

---

#### Employees Component (Manager)
**Purpose**: Display list of all registered employees

**Data Loading:**
```javascript
useEffect(() => {
  apiRequest('/manager/employees')
    .then((data) => setEmployees(data.employees))
    .catch((err) => setError(err.message));
}, []);
```

**Table Columns:**
- Username: Employee username
- Date Joined: Formatted creation date

---

#### ManagerLeaves Component
**Purpose**: Manager interface for reviewing leave requests

**State:**
```javascript
const [leaves, setLeaves] = useState([]);
const [selected, setSelected] = useState(null);  // Selected request for review
const [remarks, setRemarks] = useState('');
const [error, setError] = useState('');
```

**Key Functions:**

1. **load()**: Fetches all leave requests
```javascript
async function load() {
  const data = await apiRequest('/manager/leaves');
  setLeaves(data.leaves);
}
```

2. **openDocument(row)**: Opens document in new tab
```javascript
async function openDocument(row) {
  const data = await apiRequest(`/manager/leaves/${row.id}/document`);
  window.open(data.url, '_blank', 'noopener,noreferrer');
}
```

3. **decide(status)**: Submits approval/rejection decision
```javascript
async function decide(status) {
  if (!selected) return;
  setError('');

  try {
    await apiRequest(`/manager/leaves/${selected.id}/decision`, {
      method: 'PATCH',
      body: JSON.stringify({ status, remarks })
    });
    setSelected(null);
    setRemarks('');
    await load();
  } catch (err) {
    setError(err.message);
  }
}
```

**Table Columns:**
- Employee: Username from joined data
- Dates: Date range
- Reason: Leave reason
- Status: Status badge
- Document: View button or "None"
- Action: Review button

**Review Modal:**
- Shows selected request details
- Textarea for manager remarks
- Approve/Reject/Cancel buttons
- Overlay backdrop

---

## Backend Architecture

### Server Entry Point (`server.js`)

**Purpose**: Express application configuration and startup

**Key Configuration:**
```javascript
const app = express();
const port = process.env.PORT || 5050;
```

**Middleware Setup:**
```javascript
// CORS configuration
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked origin: ${origin}`));
  }
}));

// JSON body parsing
app.use(express.json());
```

**Allowed Origins:**
- `http://localhost:5173` (Vite dev server)
- `https://zollid.vercel.app` (Production frontend)
- Additional origins from `CLIENT_URL` environment variable

**Route Mounting:**
```javascript
app.use('/api/auth', authRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/manager', managerRoutes);
```

**Error Handling:**
```javascript
app.use((err, _req, res, _next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'File must be 5MB or smaller' });
  }
  return res.status(500).json({ message: 'Unexpected server error' });
});
```

**Deployment Support:**
```javascript
if (process.env.VERCEL !== '1') {
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}
```

---

### Supabase Configuration (`config/supabase.js`)

**Purpose**: Server-side Supabase client initialization

**Environment Variables:**
```javascript
const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
```

**Client Creation:**
```javascript
export const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});
```

**Why Service Role Key:**
- Bypasses Row Level Security (RLS)
- Required for server-side operations
- Never exposed to frontend

**Storage Bucket:**
```javascript
export const storageBucket = process.env.SUPABASE_STORAGE_BUCKET || 'leave-documents';
```

---

### JWT Utilities (`utils/auth.js`)

**Purpose**: Token generation and verification

**Configuration:**
```javascript
const jwtSecret = process.env.JWT_SECRET;
```

**Token Signing:**
```javascript
export function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role
    },
    jwtSecret,
    { expiresIn: '8h' }
  );
}
```

**Token Payload:**
- `id`: User UUID
- `username`: User identifier
- `role`: User role ('employee' or 'manager')
- Expiry: 8 hours

**Token Verification:**
```javascript
export function verifyToken(token) {
  return jwt.verify(token, jwtSecret);
}
```

**Error Handling:**
- Throws error if token is invalid or expired
- Used by middleware to protect routes

---

### Authentication Middleware (`middleware/auth.js`)

**Purpose**: Request authentication and authorization

#### requireAuth Middleware
```javascript
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    req.user = verifyToken(token);
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }
}
```

**Process:**
1. Extract Bearer token from Authorization header
2. Verify token using JWT utility
3. Attach decoded user to `req.user`
4. Call next middleware or route handler

**Error Responses:**
- 401: Missing token
- 401: Invalid or expired token

---

#### requireRole Middleware
```javascript
export function requireRole(role) {
  return (req, res, next) => {
    if (req.user?.role !== role) {
      return res.status(403).json({ message: 'Access denied' });
    }
    return next();
  };
}
```

**Process:**
1. Check if `req.user.role` matches required role
2. Allow access if match
3. Deny with 403 if no match

**Usage:**
```javascript
router.use(requireAuth, requireRole('employee'));
```

---

### Route Handlers

#### Authentication Routes (`routes/auth.js`)

**Helper Function:**
```javascript
function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    createdAt: user.created_at
  };
}
```

**Purpose**: Removes sensitive fields (password_hash) before sending to frontend

---

**Registration Flow:**
```javascript
router.post('/register', async (req, res) => {
  // 1. Validate input
  const username = String(req.body.username || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  // 2. Check reserved username
  if (username === managerUsername) {
    return res.status(400).json({ message: 'This username is reserved' });
  }

  // 3. Validate password length
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  // 4. Hash password
  const passwordHash = await bcrypt.hash(password, 10);

  // 5. Insert user
  const { data, error } = await supabase
    .from('app_users')
    .insert({ username, password_hash: passwordHash, role: 'employee' })
    .select('id, username, role, created_at')
    .single();

  // 6. Handle errors
  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Username already exists' });
    }
    return res.status(500).json({ message: 'Registration failed' });
  }

  // 7. Return user and token
  return res.status(201).json({ user: publicUser(data), token: signToken(data) });
});
```

---

**Login Flow:**
```javascript
async function loginForRole(req, res, role) {
  // 1. Validate input
  const username = String(req.body.username || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  // 2. Fetch user
  const { data: user, error } = await supabase
    .from('app_users')
    .select('id, username, password_hash, role, created_at')
    .eq('username', username)
    .single();

  // 3. Verify user exists
  if (error || !user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  // 4. Verify role
  if (user.role !== role) {
    return res.status(401).json({ message: 'Invalid credentials for this login page' });
  }

  // 5. Compare password
  const passwordMatches = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatches) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  // 6. Return user and token
  return res.json({ user: publicUser(user), token: signToken(user) });
}
```

---

#### Employee Routes (`routes/employee.js`)

**File Upload Configuration:**
```javascript
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});
```

**Purpose:**
- Store files in memory (not disk)
- Limit to 5MB
- Pass buffer to Supabase Storage

---

**Leave Submission Flow:**
```javascript
router.post('/leaves', upload.single('document'), async (req, res) => {
  // 1. Validate form data
  const reason = String(req.body.reason || '').trim();
  const startDate = req.body.startDate;
  const endDate = req.body.endDate;

  if (!reason || !startDate || !endDate) {
    return res.status(400).json({ message: 'Reason, start date, and end date are required' });
  }

  if (new Date(endDate) < new Date(startDate)) {
    return res.status(400).json({ message: 'End date cannot be before start date' });
  }

  // 2. Handle document upload
  let documentPath = null;
  let documentName = null;

  if (req.file) {
    documentName = req.file.originalname;
    const safeName = documentName.replace(/[^a-zA-Z0-9._-]/g, '_');
    documentPath = `${req.user.id}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(storageBucket)
      .upload(documentPath, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false
      });

    if (uploadError) {
      return res.status(500).json({ message: 'Document upload failed' });
    }
  }

  // 3. Insert leave request
  const { data, error } = await supabase
    .from('leave_requests')
    .insert({
      employee_id: req.user.id,
      reason,
      start_date: startDate,
      end_date: endDate,
      document_path: documentPath,
      document_name: documentName
    })
    .select('id, reason, start_date, end_date, document_name, status, manager_remarks, created_at')
    .single();

  // 4. Return result
  if (error) {
    return res.status(500).json({ message: 'Unable to submit leave request' });
  }

  return res.status(201).json({ leave: data });
});
```

---

**Notification Flow:**
```javascript
router.get('/notifications', async (req, res) => {
  // 1. Fetch unread notifications
  const { data, error } = await supabase
    .from('notifications')
    .select('id, message, leave_request_id, created_at')
    .eq('user_id', req.user.id)
    .eq('is_read', false)
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ message: 'Unable to load notifications' });
  }

  // 2. Mark as read
  if (data.length > 0) {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .in('id', data.map((item) => item.id));
  }

  // 3. Return notifications
  return res.json({ notifications: data });
});
```

---

#### Manager Routes (`routes/manager.js`)

**Employee List Flow:**
```javascript
router.get('/employees', async (_req, res) => {
  const { data, error } = await supabase
    .from('app_users')
    .select('id, username, created_at')
    .eq('role', 'employee')
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ message: 'Unable to load employees' });
  }

  return res.json({ employees: data });
});
```

---

**Leave Requests with Employee Data:**
```javascript
router.get('/leaves', async (_req, res) => {
  const { data, error } = await supabase
    .from('leave_requests')
    .select(`
      id,
      reason,
      start_date,
      end_date,
      document_path,
      document_name,
      status,
      manager_remarks,
      created_at,
      employee:app_users!leave_requests_employee_id_fkey(id, username)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ message: 'Unable to load leave requests' });
  }

  return res.json({ leaves: data });
});
```

**Supabase Query Syntax:**
- Uses nested select with foreign key relationship
- `employee:app_users!leave_requests_employee_id_fkey` specifies the join
- Returns flattened object with employee data nested

---

**Document URL Generation:**
```javascript
router.get('/leaves/:id/document', async (req, res) => {
  // 1. Fetch document path
  const { data: leave, error } = await supabase
    .from('leave_requests')
    .select('document_path')
    .eq('id', req.params.id)
    .single();

  if (error || !leave?.document_path) {
    return res.status(404).json({ message: 'Document not found' });
  }

  // 2. Generate signed URL (5-minute expiry)
  const { data, error: signedError } = await supabase.storage
    .from(storageBucket)
    .createSignedUrl(leave.document_path, 60 * 5);

  if (signedError) {
    return res.status(500).json({ message: 'Unable to open document' });
  }

  // 3. Return signed URL
  return res.json({ url: data.signedUrl });
});
```

---

**Decision Flow:**
```javascript
router.patch('/leaves/:id/decision', async (req, res) => {
  // 1. Validate input
  const status = String(req.body.status || '').trim();
  const remarks = String(req.body.remarks || '').trim();

  if (!['Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ message: 'Status must be Approved or Rejected' });
  }

  if (!remarks) {
    return res.status(400).json({ message: 'Manager remarks are required' });
  }

  // 2. Fetch current request
  const { data: current, error: currentError } = await supabase
    .from('leave_requests')
    .select('id, employee_id, status')
    .eq('id', req.params.id)
    .single();

  if (currentError || !current) {
    return res.status(404).json({ message: 'Leave request not found' });
  }

  // 3. Update leave request
  const { data: leave, error } = await supabase
    .from('leave_requests')
    .update({
      status,
      manager_remarks: remarks,
      decided_by: req.user.id,
      decided_at: new Date().toISOString()
    })
    .eq('id', req.params.id)
    .select('id, reason, start_date, end_date, status, manager_remarks, created_at')
    .single();

  if (error) {
    return res.status(500).json({ message: 'Unable to update leave request' });
  }

  // 4. Create notification
  await supabase.from('notifications').insert({
    user_id: current.employee_id,
    leave_request_id: current.id,
    message: `Your leave request from ${leave.start_date} to ${leave.end_date} was ${status.toLowerCase()}.`
  });

  // 5. Return updated request
  return res.json({ leave });
});
```

---

### Database Seeding Script (`scripts/seed.js`)

**Purpose**: Populate database with demo data

**Demo Users:**
```javascript
const users = [
  { username: 'manager@gcu.in', password: 'Manager@123', role: 'manager' },
  { username: 'employee1', password: 'Employee@123', role: 'employee' },
  { username: 'employee2', password: 'Employee@123', role: 'employee' }
];
```

**Upsert Function:**
```javascript
async function upsertUser(user) {
  const password_hash = await bcrypt.hash(user.password, 10);
  const { data, error } = await supabase
    .from('app_users')
    .upsert({ username: user.username, password_hash, role: user.role }, { onConflict: 'username' })
    .select('id, username, role')
    .single();

  if (error) throw error;
  return data;
}
```

**Purpose:**
- Creates user if doesn't exist
- Updates user if exists (refreshes password)
- Uses `onConflict: 'username'` to handle duplicates

**Sample Leave Requests:**
```javascript
await supabase.from('leave_requests').insert([
  {
    employee_id: saved.employee1.id,
    reason: 'Family function',
    start_date: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    end_date: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
    status: 'Pending'
  },
  {
    employee_id: saved.employee2.id,
    reason: 'Medical appointment',
    start_date: new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10),
    end_date: new Date(Date.now() - 9 * 86400000).toISOString().slice(0, 10),
    status: 'Approved',
    manager_remarks: 'Approved. Please update the team calendar.',
    decided_by: saved['manager@gcu.in'].id,
    decided_at: new Date().toISOString()
  }
]);
```

**Usage:**
```bash
npm run seed
```

---

## Authentication and Authorization Flow

### Login Flow

1. **User enters credentials** in login form
2. **Frontend validates** basic input requirements
3. **Frontend sends POST request** to `/api/auth/login` or `/api/auth/employee/login` or `/api/auth/manager/login`
4. **Backend receives request** with username and password
5. **Backend queries database** for user by username
6. **Backend verifies role** matches the login endpoint
7. **Backend compares password** using bcrypt.compare()
8. **Backend generates JWT** with user payload (id, username, role)
9. **Backend returns** user object and token
10. **Frontend stores** user in localStorage and token in localStorage
11. **Frontend updates** AuthContext state
12. **Frontend navigates** to appropriate dashboard

### Registration Flow

1. **User enters credentials** in registration form
2. **Frontend validates** basic input requirements
3. **Frontend sends POST request** to `/api/auth/register`
4. **Backend receives request** with username and password
5. **Backend validates** username is not reserved (manager@gcu.in)
6. **Backend validates** password length (minimum 6 characters)
7. **Backend hashes password** using bcrypt (10 salt rounds)
8. **Backend inserts user** into `app_users` table with role='employee'
9. **Backend generates JWT** with user payload
10. **Backend returns** user object and token
11. **Frontend stores** user and token in localStorage
12. **Frontend updates** AuthContext state
13. **Frontend navigates** to employee dashboard

### Protected Route Flow

1. **User navigates** to protected route (e.g., `/employee/apply`)
2. **ProtectedRoute component** checks if user exists in AuthContext
3. **If no user**: Redirects to appropriate login page
4. **If user exists but wrong role**: Redirects to correct portal
5. **If valid user and role**: Renders child component
6. **Child component makes API calls** with stored token
7. **Backend middleware** (`requireAuth`) validates token
8. **Backend middleware** (`requireRole`) verifies role
9. **Backend processes request** and returns data
10. **Frontend displays** data to user

### Logout Flow

1. **User clicks logout button**
2. **Frontend calls** `logout()` from AuthContext
3. **AuthContext clears** user from state
4. **AuthContext removes** user and token from localStorage
5. **Frontend navigates** to login page
6. **Backend token** is now invalid (will fail verification)

---

## Component Breakdown

### Data Flow Diagram

```
User Action
    ↓
Component State Change
    ↓
API Client (api.js)
    ↓
HTTP Request with Bearer Token
    ↓
Express Middleware (auth.js)
    ↓
Route Handler (routes/*.js)
    ↓
Supabase Client (config/supabase.js)
    ↓
PostgreSQL Database / Storage
    ↓
Response Data
    ↓
Component State Update
    ↓
UI Re-render
```

### State Management

**Local Component State:**
- Form inputs (username, password, reason, dates)
- Loading states (saving, loading)
- Error messages
- Modal states (selected request)

**Context State:**
- User authentication (AuthContext)
- Router path (RouterContext)

**Server State:**
- Database records
- Storage files
- JWT tokens (client-side storage)

---

## Environment Configuration

### Root package.json Scripts

```json
{
  "scripts": {
    "install:all": "npm install --prefix server && npm install --prefix client",
    "dev": "concurrently \"npm run dev --prefix server\" \"npm run dev --prefix client\"",
    "build": "npm run build --prefix client",
    "start": "npm start --prefix server",
    "seed": "npm run seed --prefix server"
  }
}
```

**Usage:**
- `npm run install:all`: Install dependencies for both client and server
- `npm run dev`: Start both development servers concurrently
- `npm run build`: Build frontend for production
- `npm run start`: Start production server
- `npm run seed`: Run database seeding script

---

### Client Environment Variables (`.env`)

```env
VITE_API_URL=http://localhost:5050/api
```

**Purpose:**
- Configures API base URL for frontend requests
- Uses Vite's `import.meta.env` for access
- Different URLs for development vs production

---

### Server Environment Variables (`.env`)

```env
PORT=5050
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_STORAGE_BUCKET=leave-documents
```

**Variables:**
- `PORT`: Server port (default: 5050)
- `CLIENT_URL`: Allowed CORS origins (comma-separated)
- `JWT_SECRET`: Secret key for JWT signing/verification
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key (bypasses RLS)
- `SUPABASE_STORAGE_BUCKET`: Storage bucket name for documents

---

## Data Flow and Connections

### Complete Request Lifecycle

#### Example: Employee Submitting Leave Request

1. **User fills form** in ApplyLeave component
2. **Component state updates** with form data
3. **User clicks submit** button
4. **submit() function** creates FormData object
5. **apiRequest()** called with endpoint `/employee/leaves`
6. **API client** adds Bearer token from localStorage
7. **HTTP POST request** sent to backend
8. **Express middleware** (`requireAuth`, `requireRole('employee')`) validates token and role
9. **Multer middleware** processes file upload (if present)
10. **Route handler** validates form data
11. **If file present**: Uploads to Supabase Storage
12. **Supabase client** inserts record into `leave_requests` table
13. **Database returns** created record
14. **Backend responds** with leave data
15. **Frontend receives** response
16. **Frontend navigates** to leave history page
17. **LeaveHistory component** loads user's leave requests
18. **DataTable component** renders leave history

---

#### Example: Manager Approving Leave Request

1. **Manager views** leave requests in ManagerLeaves component
2. **Manager clicks** Review button on a request
3. **Modal opens** with request details
4. **Manager enters** remarks in textarea
5. **Manager clicks** Approve button
6. **decide('Approved')** function called
7. **apiRequest()** called with endpoint `/manager/leaves/:id/decision`
8. **API client** adds Bearer token from localStorage
9. **HTTP PATCH request** sent to backend
10. **Express middleware** validates token and manager role
11. **Route handler** validates status and remarks
12. **Supabase client** fetches current request (to get employee_id)
13. **Supabase client** updates `leave_requests` record:
    - Sets status to 'Approved'
    - Sets manager_remarks
    - Sets decided_by (manager ID)
    - Sets decided_at (timestamp)
14. **Supabase client** inserts notification into `notifications` table:
    - Sets user_id (employee ID)
    - Sets leave_request_id
    - Sets message with decision
    - Sets is_read to false
15. **Backend responds** with updated leave data
16. **Frontend receives** response
17. **Frontend closes** modal and reloads leave list
18. **Employee's dashboard** polls for notifications (every 20 seconds)
19. **Employee sees** toast notification about approval

---

### Database Relationships in Action

**Leave Request with Employee Info:**
```javascript
// Manager endpoint joins tables
const { data } = await supabase
  .from('leave_requests')
  .select(`
    id,
    reason,
    start_date,
    end_date,
    status,
    employee:app_users!leave_requests_employee_id_fkey(id, username)
  `)
```

**Result Structure:**
```json
{
  "id": "uuid",
  "reason": "Family function",
  "start_date": "2026-08-05",
  "end_date": "2026-08-07",
  "status": "Pending",
  "employee": {
    "id": "uuid",
    "username": "employee1"
  }
}
```

---

### Security Considerations

**Password Security:**
- Never stored in plain text
- Hashed with bcrypt (10 salt rounds)
- Comparison done with bcrypt.compare()

**Token Security:**
- JWT with 8-hour expiry
- Stored in localStorage (HTTP-only cookies would be more secure)
- Sent via Authorization header
- Verified on every protected request

**Role-Based Access:**
- Frontend: ProtectedRoute component checks role
- Backend: requireRole middleware verifies role
- Database: RLS policies enforce data isolation

**File Upload Security:**
- File size limited to 5MB
- Filenames sanitized (special characters removed)
- Stored in private Supabase bucket
- Accessed via signed URLs (5-minute expiry)
- Service role key required for server operations

**CORS Configuration:**
- Only allowed origins can access API
- Origins configured via environment variable
- Prevents unauthorized cross-origin requests

---

## Deployment Architecture

### Development Environment
- Frontend: Vite dev server on `http://localhost:5173`
- Backend: Express server on `http://localhost:5050`
- Database: Supabase cloud PostgreSQL
- Storage: Supabase Storage

### Production Environment
- Frontend: Vercel (static build)
- Backend: Vercel (serverless function)
- Database: Supabase cloud PostgreSQL
- Storage: Supabase Storage

**Environment Differences:**
- Production uses deployed URLs
- Production uses environment-specific secrets
- Production backend runs as serverless function
- Production CORS includes deployed frontend URL

---

## Demo Credentials

### Manager Account
- **Username**: `manager@gcu.in`
- **Password**: `Manager@123`
- **Role**: manager
- **Access**: Employee list, leave request management, document review

### Employee Accounts
- **Username**: `employee1`
- **Password**: `Employee@123`
- **Role**: employee
- **Access**: Dashboard, leave application, leave history

- **Username**: `employee2`
- **Password**: `Employee@123`
- **Role**: employee
- **Access**: Dashboard, leave application, leave history

---

## Troubleshooting

### Common Issues

**CORS Errors:**
- Verify `CLIENT_URL` includes your frontend URL
- Check frontend `VITE_API_URL` matches backend URL
- Ensure backend is running

**Authentication Errors:**
- Verify JWT_SECRET is set in backend .env
- Check token is being sent in Authorization header
- Ensure token hasn't expired (8-hour lifetime)

**Database Errors:**
- Verify Supabase credentials are correct
- Check schema.sql has been run in Supabase SQL editor
- Ensure service role key is used (not anon key)

**File Upload Errors:**
- Verify storage bucket exists in Supabase
- Check file size is under 5MB
- Ensure service role key has storage permissions

---

## Summary

This Employee Leave Management System demonstrates:

1. **Full-stack architecture** with React frontend and Express backend
2. **Role-based access control** with JWT authentication
3. **Database relationships** with foreign keys and joins
4. **File upload handling** with Supabase Storage
5. **Real-time notifications** with polling mechanism
6. **Custom routing** without external libraries
7. **Protected API endpoints** with middleware
8. **Form validation** on both frontend and backend
9. **Error handling** throughout the application
10. **Environment configuration** for different deployment scenarios

The system is production-ready with proper security measures, error handling, and user experience considerations.
