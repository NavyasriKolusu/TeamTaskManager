# Team Task Manager

Full-stack Team Task Manager with Admin/Member role-based access.

## Features

- Signup/Login authentication with JWT
- Admin project creation
- Project team member assignment
- Task creation and assignment
- Task status tracking
- Dashboard with total, completed, pending, overdue, and progress stats
- Admin/Member access control

## Tech Stack

- Frontend: React, Vite, Axios, React Router
- Backend: Node.js, Express
- Database: PostgreSQL

## Local Setup

Backend:

```bash
cd backend
npm install
npm run dev
```

Create `backend/.env`:

```env
PORT=5000
JWT_SECRET=your_secret_key
DB_USER=postgres
DB_HOST=localhost
DB_NAME=team_task_manager
DB_PASSWORD=your_local_postgres_password
DB_PORT=5432
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Default local URLs:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000/api`

## Demo Accounts

- Admin: `navya@gmail.com` / `123456`
- Member: `member1@gmail.com` / `123456`
