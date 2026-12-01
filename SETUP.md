# Setup Instructions - Question Tracker

Complete setup and testing guide for the Question Tracker application.

---

## Table of Contents

1. [System Requirements](#system-requirements)
2. [Database Setup](#database-setup)
3. [Backend Setup](#backend-setup)
4. [Frontend Setup](#frontend-setup)
5. [Running the Application](#running-the-application)
6. [Testing Admin Features](#testing-admin-features)
7. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Minimum
- Python 3.12 or higher
- Node.js 16+ and npm 8+
- 500MB disk space
- 2GB RAM

### Operating Systems
- macOS 10.14+
- Ubuntu 18.04+
- Windows 10+

---

## Database Setup

### Initialize SQLite (Local Development)

```bash
cd backend

# Create and seed database
python seed_data.py
```

This will:
1. Create `question_tracker.db` SQLite file
2. Load 14,235 questions from JSON
3. Create demo user (demo/demo)
4. Create admin user (ishabrol/WinterSpring@!2026)

### Verify Database

```bash
# Check database exists
ls -lh question_tracker.db

# Expected output: ~2-3MB database file
```

---

## Backend Setup

### Step 1: Create Virtual Environment

```bash
cd backend

# Create Python 3.12 virtual environment
python3.12 -m venv venv

# Activate it
source venv/bin/activate  # macOS/Linux
# or
.\venv\Scripts\activate  # Windows
```

### Step 2: Install Dependencies

```bash
pip install -r requirements.txt
```

**Key dependencies:**
- fastapi==0.109.0
- uvicorn==0.27.0
- sqlalchemy==2.0.23
- passlib[argon2]==1.7.4
- python-jose[cryptography]==3.3.0

### Step 3: Verify Installation

```bash
python -c "import fastapi; print(f'FastAPI {fastapi.__version__} installed')"
```

---

## Frontend Setup

### Step 1: Install Dependencies

```bash
cd frontend
npm install
```

**Key dependencies:**
- react@18.2.0
- react-router-dom@6.21.0
- axios@1.6.5
- jwt-decode@3.1.2

### Step 2: Verify Installation

```bash
npm list react react-router-dom axios jwt-decode
```

### Step 3: Create Environment File

```bash
# For local development
echo "REACT_APP_API_URL=http://localhost:8000/api" > .env

# For production
echo "REACT_APP_API_URL=https://your-backend-url/api" > .env.production
```

---

## Running the Application

### Terminal 1: Start Backend

```bash
cd backend
source venv/bin/activate  # Activate venv
python -m uvicorn app.main:app --reload
```

**Expected output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

### Terminal 2: Start Frontend

```bash
cd frontend
npm start
```

**Expected output:**
```
webpack compiled with 0 warnings
Local: http://localhost:3000
```

### Access Application

Open browser: **http://localhost:3000**

---

## Testing Admin Features

### Test as Regular User

1. **Login:**
   - Username: `demo`
   - Password: `demo`

2. **Features to test:**
   - View all categories in sidebar
   - Select category and load questions
   - Check/uncheck questions
   - See progress update
   - View overall progress bar
   - Toggle dark/light mode

3. **Logout** when done

### Test as Admin User

1. **Login:**
   - Username: `ishabrol`
   - Password: `WinterSpring@!2026`

2. **Go to Admin Dashboard:**
   - You should see "Admin" button in header
   - Click it to access admin dashboard

3. **Test Admin Features:**
   - **View all users:** See list of all users with progress
   - **Create new user:**
     - Click "Create User"
     - Enter username: `testuser1`
     - Enter password: `Test@123456`
     - Select role: "Regular User"
     - Click "Create User"
   - **Create admin user:**
     - Click "Create User"
     - Enter username: `testadmin`
     - Enter password: `Admin@123456`
     - Select role: "Admin"
     - Click "Create User"
   - **View user details:**
     - Click "View Details" on any user card
     - See their progress per category
     - Click "Back to Users" to return

4. **Test as New User:**
   - Logout
   - Login as `testuser1` / `Test@123456`
   - Verify you're a regular user (no Admin button)
   - Use dashboard normally

---

## API Testing

### Test Backend Endpoints

```bash
# Health check
curl http://localhost:8000/api/health

# Get all question fields
curl http://localhost:8000/api/questions/fields

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","password":"demo"}'

# Get questions by field
curl "http://localhost:8000/api/questions/by-field?field=Python" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Get user progress stats
curl http://localhost:8000/api/progress/stats \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Admin: Get all users
curl http://localhost:8000/api/admin/users \
  -H "Authorization: Bearer ADMIN_TOKEN_HERE"
```

---

## Development Commands

### Backend

```bash
# Run with hot reload
python -m uvicorn app.main:app --reload

# Run with custom port
python -m uvicorn app.main:app --port 8001

# Format code
pip install black && black .

# Type checking
pip install mypy && mypy app/
```

### Frontend

```bash
# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test

# Format code
npm run prettier

# Lint
npm run lint
```

---

## Troubleshooting

### Backend Issues

**Error: "ModuleNotFoundError: No module named 'fastapi'"**
```bash
# Solution: Install dependencies
pip install -r requirements.txt
```

**Error: "Address already in use"**
```bash
# Solution: Kill process on port 8000
lsof -ti:8000 | xargs kill -9
# Or use different port
python -m uvicorn app.main:app --port 8001
```

**Error: "sqlite3.OperationalError: no such column"**
```bash
# Solution: Recreate database
rm backend/question_tracker.db
python backend/seed_data.py
```

### Frontend Issues

**Error: "REACT_APP_API_URL not set"**
```bash
# Solution: Create .env file
echo "REACT_APP_API_URL=http://localhost:8000/api" > .env

# Then restart: Ctrl+C and npm start
```

**Error: "Module not found"**
```bash
# Solution: Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**Error: "npm ERR! ERESOLVE unable to resolve dependency tree"**
```bash
# Solution: Use legacy peer deps
npm install --legacy-peer-deps
```

### Database Issues

**Error: "jwt-decode not found"**
```bash
# Solution: Install jwt-decode
npm install jwt-decode
```

**Error: "Database locked"**
```bash
# Solution: Close all connections and retry
# Or restart both backend and frontend
```

---

## File Structure

```
question-tracker/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app & endpoints
│   │   ├── models.py        # SQLAlchemy models
│   │   ├── schemas.py       # Pydantic schemas
│   │   ├── auth.py          # Authentication
│   │   ├── database.py      # Database config
│   ├── seed_data.py         # Database seeding
│   ├── requirements.txt     # Python dependencies
│   └── question_tracker.db  # SQLite database
│
├── frontend/
│   ├── src/
│   │   ├── pages/           # Page components
│   │   ├── components/      # Reusable components
│   │   ├── context/         # Auth & Theme contexts
│   │   ├── api.js           # API client
│   │   ├── App.js           # Main app component
│   │   └── theme.css        # Theme variables
│   ├── package.json         # Node dependencies
│   └── .env                 # Environment config
│
├── QUICKSTART.md            # Quick start guide
├── SETUP.md                 # This file
├── DEPLOYMENT.md            # Production deployment
└── README.md                # Full documentation
```

---

## Next Steps

1. ✅ Complete Setup
2. ✅ Run Application Locally
3. ✅ Test Features
4. 📖 Read [DEPLOYMENT.md](./DEPLOYMENT.md) to deploy
5. 🚀 Deploy to production

---

## Support

- **Documentation:** Read `README.md`
- **Quick Start:** See `QUICKSTART.md`
- **Deployment:** See `DEPLOYMENT.md`
- **API Docs:** http://localhost:8000/docs (when running)

---

**Setup Complete!** You're ready to use Question Tracker. 🎉
