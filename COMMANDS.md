# Essential Commands - Question Tracker

Quick reference for all important commands.

---

## 🚀 Start Everything (Local)

```bash
# Terminal 1: Backend
cd backend
source venv/bin/activate
python -m uvicorn app.main:app --reload

# Terminal 2: Frontend
cd frontend
npm start
```

**Access:** http://localhost:3000

---

## 🔧 Initial Setup

### Backend Setup
```bash
cd backend
python3.12 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python seed_data.py
```

### Frontend Setup
```bash
cd frontend
npm install
echo "REACT_APP_API_URL=http://localhost:8000/api" > .env
npm start
```

---

## 🗄️ Database Management

### Create/Reset Database
```bash
cd backend
rm -f question_tracker.db
python seed_data.py
```

### Seed Database Only
```bash
cd backend
python seed_data.py
```

### View Database (SQLite)
```bash
cd backend
sqlite3 question_tracker.db ".tables"
sqlite3 question_tracker.db "SELECT COUNT(*) FROM questions;"
```

---

## 🧪 Testing

### Test Backend Health
```bash
curl http://localhost:8000/api/health
```

### Test Login
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","password":"demo"}'
```

### Test Get Questions
```bash
curl "http://localhost:8000/api/questions/fields"
```

### Interactive API Docs
Open: http://localhost:8000/docs

---

## 🌐 Browser Access

```bash
# Frontend
http://localhost:3000

# Backend API
http://localhost:8000/api/

# API Documentation
http://localhost:8000/docs
```

---

## 🚀 Deployment

### Deploy Backend to Railway
```bash
npm install -g @railway/cli
railway login
cd backend
railway link
railway up
```

### Deploy Frontend to Vercel
```bash
cd frontend
npm install -g vercel
vercel login
vercel deploy --prod
```

---

## 🛠️ Troubleshooting

### Kill Backend Process
```bash
lsof -ti:8000 | xargs kill -9
```

### Kill Frontend Process
```bash
lsof -ti:3000 | xargs kill -9
```

### Reset Frontend
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

### Reset Backend
```bash
cd backend
rm -rf venv
python3.12 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python seed_data.py
```

---

## 📊 Logs

### Backend Logs
```bash
# Running in terminal shows logs automatically
# Or check Uvicorn logs during development
```

### Frontend Logs
```bash
# Check browser console: F12 → Console tab
# Or terminal where npm start is running
```

---

## 📦 Dependencies

### Update Backend Deps
```bash
cd backend
pip install --upgrade -r requirements.txt
```

### Update Frontend Deps
```bash
cd frontend
npm update
npm audit fix
```

---

## 🔐 Admin Access

### Default Credentials
- **Username:** `ishabrol`
- **Password:** `WinterSpring@!2026`

### Demo User
- **Username:** `demo`
- **Password:** `demo`

---

## 📝 Common Tasks

### Create New User (Via API)
```bash
curl -X POST http://localhost:8000/api/admin/users \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newuser",
    "password": "Password123!",
    "role": "user"
  }'
```

### Get All Users (Via API)
```bash
curl http://localhost:8000/api/admin/users \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Get User Progress (Via API)
```bash
curl http://localhost:8000/api/progress/stats \
  -H "Authorization: Bearer $USER_TOKEN"
```

---

## 🌙 Development

### Format Code
```bash
# Backend
cd backend
pip install black
black .

# Frontend
cd frontend
npm install prettier
npm run prettier
```

### Lint Code
```bash
# Frontend
cd frontend
npm run lint
```

---

## 🚢 Production

### Railway Status
```bash
railway status
railway logs
railway redeploy
```

### Vercel Status
```bash
vercel status
vercel logs your-project-name
```

---

## 📚 Documentation

```bash
# View guides
cat QUICKSTART.md
cat SETUP.md
cat DEPLOYMENT.md
cat ADMIN_FEATURES_SUMMARY.md
cat PROJECT_COMPLETION_SUMMARY.md
```

---

## 🔄 Git Workflow

```bash
# Check status
git status

# Add changes
git add .

# Commit
git commit -m "Your message"

# Push
git push origin main
```

---

## 💡 Tips & Tricks

### Hot Reload Development
```bash
# Backend already has reload enabled
python -m uvicorn app.main:app --reload

# Frontend already has hot reload
npm start
```

### Quick Database Check
```bash
cd backend
python -c "
from app.database import SessionLocal
from app.models import Question, User
db = SessionLocal()
print(f'Questions: {db.query(Question).count()}')
print(f'Users: {db.query(User).count()}')
"
```

### Reset Everything
```bash
# Backend
cd backend
rm -rf venv question_tracker.db
python3.12 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python seed_data.py

# Frontend
cd frontend
rm -rf node_modules .next build
npm install
```

---

## 🆘 Help

### Get API Help
- http://localhost:8000/docs (interactive)
- http://localhost:8000/redoc (documentation)

### Get Code Help
- See README.md
- See SETUP.md
- See DEPLOYMENT.md

---

**Copy and paste these commands to get started!** 🚀
