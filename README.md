# Team Task Manager

A full-stack web app for managing projects, teams, and tasks with role-based access for Admin and Member users.

## Features

- User authentication with signup and login
- JWT-based protected REST APIs
- Admin and Member role-based access control
- Project creation and project listing
- Team/member assignment to projects
- Task creation and assignment
- Task status tracking: `pending`, `in-progress`, `completed`
- Member dashboard for assigned work
- Admin dashboard for project and task overview
- Dashboard statistics for total, completed, pending, overdue tasks, and progress percentage

## Role Access

### Admin

- Create projects
- View all projects
- Assign members to projects
- Remove members from projects
- Create tasks
- Assign tasks to members
- View all tasks
- Update any task status
- View full dashboard statistics

### Member

- Login to the app
- View projects
- View only assigned tasks
- Update status for assigned tasks
- View member dashboard

## Tech Stack

### Frontend

- React
- Vite
- React Router
- Axios

### Backend

- Node.js
- Express.js
- PostgreSQL
- JWT
- bcrypt

### Deployment

- Frontend: Vercel
- Backend: Render
- Database: Supabase PostgreSQL

## Project Structure

```txt
TeamTaskManager/
  backend/
    config/
    controllers/
    middleware/
    routes/
    server.js
  frontend/
    src/
      components/
      pages/
      services/
```

## Local Setup

### Prerequisites

- Node.js
- PostgreSQL
- Git

### Backend Setup

```bash
cd backend
npm install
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

Start backend:

```bash
npm run dev
```

Backend runs on:

```txt
http://localhost:5000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```txt
http://localhost:5173
```

Optional frontend env file `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Database Tables

Run this SQL in PostgreSQL or Supabase SQL Editor:

```sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE,
  password TEXT,
  role TEXT DEFAULT 'member'
);

CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  title TEXT,
  description TEXT,
  created_by INTEGER REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  title TEXT,
  status TEXT DEFAULT 'pending',
  due_date DATE,
  project_id INTEGER REFERENCES projects(id),
  assigned_to INTEGER REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS project_members (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(project_id, user_id)
);
```

## API Endpoints

### Auth

```txt
POST /api/auth/signup
POST /api/auth/login
```

### Users

```txt
GET /api/users
```

Admin only.

### Projects

```txt
GET /api/projects
POST /api/projects
GET /api/projects/:id/members
POST /api/projects/:id/members
DELETE /api/projects/:id/members/:userId
```

Project creation and team assignment are Admin only.

### Tasks

```txt
GET /api/tasks
POST /api/tasks
PUT /api/tasks/:id
```

Admin can create and update all tasks. Members can view and update only their assigned tasks.

## Demo Accounts

Create these accounts using the signup API after setting up the database:

### Admin

```json
{
  "name": "Navya",
  "email": "navya@gmail.com",
  "password": "123456",
  "role": "admin"
}
```

### Member

```json
{
  "name": "Member One",
  "email": "member1@gmail.com",
  "password": "123456",
  "role": "member"
}
```

## Deployment Guide

### Database: Supabase

1. Create a Supabase project.
2. Open SQL Editor.
3. Run the database table SQL from this README.
4. Copy the PostgreSQL connection string.

### Backend: Render

Deploy the `backend` folder as a Render Web Service.

Settings:

```txt
Root Directory: backend
Build Command: npm install
Start Command: npm start
```

Environment variables:

```env
DATABASE_URL=your_supabase_connection_string
JWT_SECRET=your_secret_key
NODE_ENV=production
```

### Frontend: Vercel

Deploy the `frontend` folder as a Vite project.

Settings:

```txt
Root Directory: frontend
Build Command: npm run build
Output Directory: dist
```

Environment variable:

```env
VITE_API_URL=https://your-render-backend-url/api
```

## Demo Flow

1. Login as Admin.
2. View dashboard statistics.
3. Create a project.
4. Assign a member to the project.
5. Create a task and assign it to the member.
6. Update task status.
7. Logout.
8. Login as Member.
9. View assigned task.
10. Update assigned task status.

## Repository

```txt
https://github.com/NavyasriKolusu/TeamTaskManager
```
