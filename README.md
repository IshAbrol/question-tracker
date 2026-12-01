# Question Tracker Application

A full-stack web application for tracking interview questions across different categories with user authentication and progress tracking.

## Project Structure

```
question-tracker/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py          # FastAPI app
│   │   ├── database.py      # Database configuration
│   │   ├── models.py        # SQLAlchemy models
│   │   ├── schemas.py       # Pydantic schemas
│   │   └── auth.py          # Authentication logic
│   ├── seed_data.py         # Script to populate database
│   └── requirements.txt     # Python dependencies
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/      # React components
    │   ├── pages/          # Page components
    │   ├── context/        # Auth context
    │   ├── App.js          # Main app
    │   ├── api.js          # API calls
    │   └── index.js
    └── package.json
```

## Quick Start

### Backend Setup

1. **Install Python dependencies:**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Seed the database with questions:**
   ```bash
   python seed_data.py
   ```
   This will:
   - Create the SQLite database
   - Load all 14,235 questions from your JSON file
   - Create a demo user (username: `demo`, password: `demo123`)

3. **Run the backend server:**
   ```bash
   cd backend
   python -m uvicorn app.main:app --reload
   ```
   Server will be available at `http://localhost:8000`
   API docs: `http://localhost:8000/docs`

### Frontend Setup

1. **Install Node dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```
   App will open at `http://localhost:3000`

3. **Login credentials:**
   - Username: `demo`
   - Password: `demo123`

## Features

✅ **User Authentication**
- Register new users
- Secure login with JWT tokens
- 30-day token expiration

✅ **Question Management**
- Browse 14,235+ questions across 11 categories
- Filter by category/field
- View question metadata (tech stack, source, scenario flag)

✅ **Progress Tracking**
- Check/uncheck questions
- Auto-save progress
- View completion percentage per category
- Resume from where you left off

✅ **Responsive UI**
- Clean, modern interface
- Sidebar navigation
- Progress bars and stats
- Mobile-friendly design

## API Endpoints

### Auth
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register new user

### Questions
- `GET /api/questions/fields` - Get all categories
- `GET /api/questions/by-field/{field}` - Get questions by category

### Progress
- `POST /api/progress/update` - Update question progress
- `GET /api/progress/stats` - Get user statistics

## Database Schema

### Users Table
- `id` - Primary key
- `username` - Unique username
- `password_hash` - Hashed password
- `created_at` - Account creation timestamp

### Questions Table
- `id` - Primary key
- `question_text` - The question
- `field` - Category (Frontend, Backend, etc.)
- `techs` - JSON array of technologies
- `is_scenario` - Boolean flag for scenario questions
- `source` - Question source/topic

### QuestionProgress Table
- `id` - Primary key
- `user_id` - Foreign key to Users
- `question_id` - Foreign key to Questions
- `is_checked` - Checkbox status
- `completed_at` - When marked as checked
- `last_updated` - Last update timestamp

## Configuration

### Environment Variables

**Frontend (.env):**
```
REACT_APP_API_URL=http://localhost:8000/api
```

**Backend (app/auth.py):**
```python
SECRET_KEY = "your-secret-key-change-in-production-123456"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30 * 24 * 60  # 30 days
```

Change these values in production!

## Deployment

### Backend Deployment (Railway.app)

1. Create account at https://railway.app
2. Create new project → Deploy from GitHub
3. Set environment variables in Dashboard
4. Railway will automatically detect requirements.txt and Python

### Frontend Deployment (Vercel)

1. Create account at https://vercel.com
2. Import project from GitHub
3. Set `REACT_APP_API_URL` to your Railway backend URL
4. Vercel will auto-deploy on push

## Creating Additional Users

You can create users through the app UI by using the "Register" option on the login page, or by modifying `seed_data.py`:

```python
def seed_custom_users():
    db = SessionLocal()
    users = [
        ("user1", "password123"),
        ("user2", "password456"),
    ]

    for username, password in users:
        user = User(username=username, password_hash=hash_password(password))
        db.add(user)

    db.commit()
    print("✅ Users created")
```

## Troubleshooting

**CORS errors?**
- Backend CORS is configured to allow all origins
- Ensure frontend API URL matches your backend URL

**Database lock errors?**
- SQLite has limitations with concurrent access
- For production, upgrade to PostgreSQL

**Questions not loading?**
- Run `python seed_data.py` again
- Check that JSON file path is correct in seed_data.py

**Progress not saving?**
- Ensure token is valid (not expired)
- Check browser console for API errors
- Verify backend is running

## Tech Stack

**Backend:**
- FastAPI (async Python framework)
- SQLAlchemy (ORM)
- SQLite (database)
- Passlib (password hashing)
- Python-Jose (JWT)

**Frontend:**
- React 18
- React Router
- Axios (HTTP client)
- Responsive CSS

## License

MIT

## Support

For issues or questions, check:
1. API documentation at `/docs` (backend)
2. Browser console for errors
3. Backend logs for server errors
