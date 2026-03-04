# HRMS Lite

A lightweight Human Resource Management System for managing employee records and daily attendance.

## Project Overview

HRMS Lite includes two core modules:

- Employee Management: add, list, and delete employees.
- Attendance Management: mark attendance (Present/Absent), view records, and filter by date.

The system is built for a single admin user (no authentication), with strong validation, meaningful error handling, and a clean responsive UI.

## Tech Stack

- Frontend: React + TypeScript + Vite + React Router
- Backend: FastAPI + Pydantic
- MongoDB Atlas (NoSQL, cloud-hosted)
- Deployment target:
  - Frontend: Vercel (preview deployment)
  - Backend: Render (web service)

## Repository Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── config.py
│   │   ├── db.py
│   │   ├── dependencies.py
│   │   ├── errors.py
│   │   ├── main.py
│   │   └── models.py
│   ├── api/
│   │   └── index.py
│   ├── .env.example
│   ├── requirements.txt
│   └── vercel.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── app/
│   │   ├── components/ui/
│   │   ├── features/attendance/
│   │   ├── features/employees/
│   │   ├── layout/
│   │   └── types/
│   ├── .env.example
│   └── package.json
└── render.yaml
```

## Features Implemented

### Employee Management

- Add employee with:
  - Employee ID (unique)
  - Full Name
  - Email Address (validated)
  - Department
- View all active employees
- Delete employee (soft delete)

### Attendance Management

- Mark attendance by employee and date
- Status options: Present / Absent
- Upsert behavior for duplicate date entries (same employee + same date updates status)
- View attendance records
- Bonus: filter attendance by `employeeId`, `fromDate`, and `toDate`

## API Endpoints

- `GET /health`
- `GET /api/dashboard`
- `POST /api/employees`
- `GET /api/employees?includeDeleted=false`
- `DELETE /api/employees/{employeeId}`
- `POST /api/attendance`
- `GET /api/attendance?employeeId=&fromDate=&toDate=`
- `GET /api/employees/{employeeId}/attendance?fromDate=&toDate=`

### Error Format

```json
{
  "error": {
    "code": "SOME_CODE",
    "message": "Readable message",
    "details": {}
  }
}
```

## Local Setup

### 1. Backend

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
```

Create `.env` in `backend` using `.env.example`:

```env
APP_NAME=HRMS Lite API
ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/
DB_NAME=hrms_lite
CORS_ORIGINS=http://localhost:5173
```

Run backend:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend

```bash
cd frontend
npm install
```

Create `.env` in `frontend` using `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Run frontend:

```bash
npm run dev
```

Build frontend:

```bash
npm run build
```

## Deployment

### Backend on Render

**Option A – Blueprint (recommended):**

1. Go to [dashboard.render.com](https://dashboard.render.com) → **New → Blueprint**
2. Connect your GitHub repo (`Employee-Management-CRUD-App`)
3. Render auto-detects `render.yaml` and creates the service
4. Set the following environment variables in the Render dashboard:

| Variable | Value |
|---|---|
| `MONGODB_URI` | `mongodb+srv://shashank98as_db_user:<pass>@cluster0.ji1fevn.mongodb.net/?appName=Cluster0` |
| `CORS_ORIGINS` | Your Vercel frontend URL (set after Vercel deploy) |

**Option B – Manual web service:**

- Runtime: Python, Root Directory: `backend`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Health Check Path: `/health`

---

### Frontend on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) → Import `Employee-Management-CRUD-App`
2. Set **Root Directory** to `frontend`
3. Framework Preset: **Vite**
4. Add environment variable:

| Variable | Value |
|---|---|
| `VITE_API_BASE_URL` | Your Render backend URL (e.g. `https://hrms-lite-backend.onrender.com`) |

5. Deploy — Vercel detects `frontend/vercel.json` and handles SPA routing automatically

---

### GitHub Actions (auto-deploy on push to `main`)

After both services are set up, add these secrets to your GitHub repo
(**Settings → Secrets → Actions**):

| Secret | Where to get it |
|---|---|
| `RENDER_API_KEY` | Render Dashboard → Account Settings → API Keys |
| `RENDER_SERVICE_ID` | Render service URL: `srv-xxxxxxxx` |
| `VITE_API_BASE_URL` | Your Render backend public URL |
| `VERCEL_TOKEN` | Vercel Dashboard → Settings → Tokens |
| `VERCEL_ORG_ID` | Vercel project settings → General |
| `VERCEL_PROJECT_ID` | Vercel project settings → General |

Every push to `main` will then auto-deploy backend to Render and frontend to Vercel.

## Validation and Error Handling

- Required field validation on both frontend and backend
- Email validation (client + server)
- Duplicate employee handling with `409`
- Date/status validation for attendance
- Invalid date range handling (`fromDate > toDate`)
- Structured API error responses and proper HTTP codes

## Assumptions and Limitations

- Single admin user, no authentication
- Employee delete is soft delete (`is_deleted=true`)
- Employee IDs are never reused
- Attendance history is retained after employee deletion
- Cannot mark attendance for deleted employees
- Unique email is enforced at database level

## Submission Checklist

- [ ] Live frontend URL (Vercel)
- [ ] Live backend URL (Render)
- [ ] GitHub repository URL
- [ ] README with setup/deployment details
