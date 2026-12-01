# Quick Start Guide - Question Tracker

Get everything running in 5 minutes.

---

## Prerequisites

- Python 3.12+
- Node.js 16+
- Git

---

## Setup Backend

```bash
cd backend

# Create virtual environment (Python 3.12)
python3.12 -m venv venv

# Activate virtual environment
source venv/bin/activate  # macOS/Linux
# or
.\venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Seed the database
python seed_data.py

# Run backend
python -m uvicorn app.main:app --reload
```

Backend will be running at: **http://localhost:8000**

---

## Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
echo "REACT_APP_API_URL=http://localhost:8000/api" > .env

# Run frontend
npm start
```

Frontend will be running at: **http://localhost:3000**

---

## Login Credentials

### Regular User
- **Username:** `demo`
- **Password:** `demo`

### Admin User
- **Username:** `ishabrol`
- **Password:** `WinterSpring@!2026`

---

## Test the Application

1. **Open** http://localhost:3000
2. **Login** with demo/demo
3. **Select** a category from sidebar
4. **Check** some questions
5. **See** progress update in real-time

---

## Admin Dashboard

1. **Login** as admin (ishabrol/WinterSpring@!2026)
2. **Click** "Admin" button in dashboard header
3. **View** all users and their progress
4. **Create** new users (admin or regular)
5. **Click** "View Details" to see user progress per category

---

## Troubleshooting

### Backend won't start
```bash
# Kill process on port 8000
lsof -ti:8000 | xargs kill -9

# Try again
python -m uvicorn app.main:app --reload
```

### Frontend build fails
```bash
# Clear node modules and reinstall
rm -rf node_modules
npm install
npm start
```

### "No questions available"
```bash
# Delete old database and reseed
cd backend
rm question_tracker.db
python seed_data.py
```

### Database schema error
```bash
# Recreate database
cd backend
rm -f question_tracker.db
python seed_data.py
```

---

## Stop Everything

```bash
# Backend: Press Ctrl+C

# Frontend: Press Ctrl+C

# Deactivate Python environment
deactivate
```

---

## Next Steps

- 📖 Read `README.md` for full documentation
- 🚀 Read `DEPLOYMENT.md` to deploy to production
- ⚙️ Check `PROJECT_SUMMARY.md` for architecture overview

---

**Happy tracking!** 🚀
