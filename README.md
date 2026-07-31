# Employee Leave Management System

A full-stack Employee Leave Management System built from the project brief using React, Node.js, Express.js, JWT authentication, and Supabase for PostgreSQL data plus supporting-document storage.

## Features

- Employee username/password registration and login
- Predefined manager login only, with no public manager creation
- Protected employee and manager routes
- Employee dashboard, leave application form, and leave history
- Supporting document upload through the backend to Supabase Storage
- Manager employee list and leave request review workflow
- Approve/reject requests with required remarks
- In-app employee toast notifications after approval or rejection
- Supabase schema with tables, indexes, constraints, RLS policies, storage bucket, and sample data

## Demo Credentials

- Manager username: `manager@gcu.in`
- Manager password: `Manager@123`
- Sample employee username: `employee1`
- Sample employee password: `Employee@123`

## Architecture

- `client/`: React + Vite single-page app.
- `server/`: Express API with JWT auth, role checks, validation, uploads, and Supabase queries.
- `supabase/schema.sql`: Database schema, storage bucket setup, RLS policies, and seed data.

The backend owns authentication and authorization. Supabase is used as the relational database and file storage provider through the service-role key on the server only.

## Setup

1. Create a Supabase project.
2. Open the Supabase SQL editor and run `supabase/schema.sql`.
3. Create environment files:

`server/.env`

```env
PORT=5000
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_STORAGE_BUCKET=leave-documents
```

`client/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

4. Install dependencies:

```bash
npm install
npm run install:all
```

5. Optionally refresh demo data from Node:

```bash
npm run seed
```

6. Start development servers:

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

## Deployment Notes

- Deploy `client/` to Vercel or Netlify.
- Deploy `server/` to Render, Railway, or another Node host.
- Set `CLIENT_URL` to the deployed frontend URL.
- Set `VITE_API_URL` to the deployed backend API URL ending in `/api`.
- Keep `SUPABASE_SERVICE_ROLE_KEY` only on the backend host.
