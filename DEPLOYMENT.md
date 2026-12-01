# Deployment Guide - Question Tracker

Complete guide to deploy the Question Tracker application to production using free hosting services.

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [Backend Deployment (Railway)](#backend-deployment-railway)
3. [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
4. [Environment Configuration](#environment-configuration)
5. [Database Setup](#database-setup)
6. [Security Checklist](#security-checklist)

---

## Quick Start

### For the Impatient (5 minutes)

1. **Backend to Railway:**
   ```bash
   cd backend
   railwayapp link
   railway up
   ```

2. **Frontend to Vercel:**
   ```bash
   cd frontend
   vercel deploy --prod
   ```

3. **Set Frontend Environment Variable:**
   - In Vercel dashboard, set `REACT_APP_API_URL` to your Railway backend URL

4. **Done!** 🎉

---

## Backend Deployment (Railway)

Railway.app provides free PostgreSQL databases and simple deployment for Python applications.

### Step 1: Prepare Backend

1. **Update database configuration** in `app/database.py` to use PostgreSQL:
   ```python
   import os
   from sqlalchemy import create_engine
   
   DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./test.db")
   engine = create_engine(DATABASE_URL)
   ```

2. **Update auth.py** with production secret:
   ```python
   SECRET_KEY = os.getenv("SECRET_KEY", "change-this-in-production")
   ```

3. **Create `Procfile`**:
   ```
   web: uvicorn app.main:app --host 0.0.0.0 --port $PORT
   release: python -m app.seed_data
   ```

### Step 2: Deploy to Railway

1. **Install Railway CLI:**
   ```bash
   npm install -g @railway/cli
   ```

2. **Login and deploy:**
   ```bash
   railway login
   cd backend
   railway link
   railway up
   ```

3. **Add PostgreSQL service:**
   - In Railway dashboard, click "New" → "PostgreSQL"
   - Railway automatically creates `DATABASE_URL` environment variable

4. **Set environment variables:**
   ```bash
   railway variables set SECRET_KEY "your-very-secure-random-key"
   ```

5. **Seed the database:**
   ```bash
   railway run python seed_data.py
   ```

6. **Get your backend URL from Railway dashboard**

---

## Frontend Deployment (Vercel)

Vercel is the easiest way to deploy React applications.

### Step 1: Prepare Frontend

```bash
cd frontend
# Verify .env.production exists or create it
echo "REACT_APP_API_URL=https://your-railway-backend-url/api" > .env.production
```

### Step 2: Deploy to Vercel

```bash
npm install -g vercel
vercel login
cd frontend
vercel deploy --prod
```

### Step 3: Configure Environment Variables

1. **In Vercel Dashboard:**
   - Project Settings → Environment Variables
   - Add: `REACT_APP_API_URL` = your Railway backend URL

2. **Redeploy:**
   ```bash
   vercel deploy --prod
   ```

---

## Environment Configuration

### Backend (.env or Railway variables)

```env
DATABASE_URL=postgresql://user:pass@host:5432/dbname
SECRET_KEY=your-very-long-random-secret-key
ENVIRONMENT=production
```

### Frontend (.env.production)

```env
REACT_APP_API_URL=https://your-railway-backend-url/api
```

---

## Database Setup

Railway's PostgreSQL is automatic:
- Database: `railway`
- Automatic backups
- Connection pooling included
- Free tier: 7GB storage

---

## Admin Credentials

**Default Admin User:**
- Username: `ishabrol`
- Password: `WinterSpring@!2026`

Change this immediately in production!

---

## Security Checklist

- [ ] Change `SECRET_KEY` to a strong random value
- [ ] Use HTTPS for all URLs
- [ ] Configure CORS properly
- [ ] Review and update admin password
- [ ] Enable two-factor auth on hosting accounts
- [ ] Regular database backups
- [ ] Monitor logs for suspicious activity
- [ ] Keep dependencies updated

---

## Troubleshooting

**502 Bad Gateway:**
- Check Railway logs: `railway logs`
- Verify database connection
- Restart service: `railway redeploy`

**CORS errors:**
- Verify frontend URL in backend CORS settings
- Ensure `REACT_APP_API_URL` is correct in Vercel

**Build fails on Vercel:**
- Run `npm run build` locally to test
- Check `.env.production` variables are set

---

## Cost

| Service | Cost |
|---------|------|
| Railway | Free tier (500 hrs) |
| Vercel | Free tier |
| **Total** | **$0** |

---

**Status:** Ready for Production ✅
