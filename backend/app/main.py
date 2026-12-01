from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import timedelta
import json
import os
from dotenv import load_dotenv

load_dotenv()

from app.database import engine, get_db, Base
from app.models import User, Question, QuestionProgress
from app.schemas import (
    UserCreate, UserLogin, Token, QuestionResponse,
    QuestionProgressUpdate, FieldStats
)
from app.auth import (
    hash_password, verify_password, create_access_token,
    get_current_user, ACCESS_TOKEN_EXPIRE_MINUTES
)

app = FastAPI(title="Question Tracker")

# Create tables on startup
@app.on_event("startup")
def create_tables():
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as e:
        print(f"Warning: Could not create tables on startup: {e}")
        pass

# CORS configuration
cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== AUTH ENDPOINTS ====================

@app.post("/api/auth/login", response_model=Token)
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.username == user.username).first()
    if not db_user or not verify_password(user.password, db_user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(data={"sub": db_user.username}, expires_delta=access_token_expires, user_role=db_user.role)

    return {"access_token": access_token, "token_type": "bearer"}

# ==================== QUESTION ENDPOINTS ====================

@app.get("/api/questions/fields")
def get_fields(db: Session = Depends(get_db)):
    fields = db.query(Question.field).distinct().all()
    return [{"field": f[0]} for f in fields if f[0]]

@app.get("/api/questions/by-field")
def get_questions_by_field(field: str, page: int = 1, per_page: int = 20, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Validate pagination parameters
    if page < 1:
        page = 1
    if per_page < 1 or per_page > 100:
        per_page = 20

    # Get total count
    total_count = db.query(func.count(Question.id)).filter(Question.field == field).scalar() or 0

    # Calculate offset
    offset = (page - 1) * per_page

    # Get paginated questions
    questions = db.query(Question).filter(Question.field == field).offset(offset).limit(per_page).all()

    result = []
    for q in questions:
        progress = db.query(QuestionProgress).filter(
            QuestionProgress.user_id == current_user.id,
            QuestionProgress.question_id == q.id
        ).first()

        result.append({
            "id": q.id,
            "question_text": q.question_text,
            "field": q.field,
            "techs": json.loads(q.techs) if q.techs else [],
            "is_scenario": q.is_scenario,
            "is_checked": progress.is_checked if progress else False
        })

    # Return paginated response with metadata
    return {
        "data": result,
        "pagination": {
            "page": page,
            "per_page": per_page,
            "total": total_count,
            "total_pages": (total_count + per_page - 1) // per_page
        }
    }

# ==================== PROGRESS ENDPOINTS ====================

@app.post("/api/progress/update")
def update_progress(
    update: QuestionProgressUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    progress = db.query(QuestionProgress).filter(
        QuestionProgress.user_id == current_user.id,
        QuestionProgress.question_id == update.question_id
    ).first()

    if not progress:
        progress = QuestionProgress(
            user_id=current_user.id,
            question_id=update.question_id,
            is_checked=update.is_checked
        )
        db.add(progress)
    else:
        progress.is_checked = update.is_checked

    db.commit()
    db.refresh(progress)
    return {"status": "success", "is_checked": progress.is_checked}

@app.get("/api/progress/stats")
def get_progress_stats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    fields = db.query(Question.field).filter(Question.field != None).distinct().all()

    stats = []
    for (field,) in fields:
        if not field:
            continue

        total = db.query(func.count(Question.id)).filter(Question.field == field).scalar() or 0
        checked = db.query(func.count(QuestionProgress.id)).filter(
            QuestionProgress.user_id == current_user.id,
            QuestionProgress.is_checked == True,
            QuestionProgress.question_id.in_(
                db.query(Question.id).filter(Question.field == field)
            )
        ).scalar() or 0

        percentage = (checked / total * 100) if total > 0 else 0
        stats.append({
            "field": field,
            "total_questions": total,
            "checked_questions": checked,
            "percentage": round(percentage, 2)
        })

    return stats

# ==================== ADMIN ENDPOINTS ====================

def check_admin(user: User):
    if user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return user

@app.get("/api/admin/users")
def get_all_users(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_admin(current_user)
    users = db.query(User).all()

    users_data = []
    for user in users:
        total_checked = db.query(func.count(QuestionProgress.id)).filter(
            QuestionProgress.user_id == user.id,
            QuestionProgress.is_checked == True
        ).scalar() or 0

        total_questions = db.query(func.count(Question.id)).scalar() or 0

        users_data.append({
            "id": user.id,
            "username": user.username,
            "role": user.role,
            "created_at": user.created_at.isoformat(),
            "total_checked": total_checked,
            "total_questions": total_questions,
            "completion_percentage": round((total_checked / total_questions * 100), 2) if total_questions > 0 else 0
        })

    return users_data

@app.post("/api/admin/users")
def create_user(user_data: UserCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_admin(current_user)

    # Check if user exists
    existing_user = db.query(User).filter(User.username == user_data.username).first()
    if existing_user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already exists")

    # Create new user
    new_user = User(
        username=user_data.username,
        password_hash=hash_password(user_data.password),
        role="user"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {"id": new_user.id, "username": new_user.username, "role": new_user.role}

@app.post("/api/admin/users/{user_id}/role")
def update_user_role(user_id: int, role_data: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_admin(current_user)

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.role = role_data.get("role", "user")
    db.commit()

    return {"id": user.id, "username": user.username, "role": user.role}

@app.get("/api/admin/users/{user_id}/progress")
def get_user_progress(user_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_admin(current_user)

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Get progress by field
    fields = db.query(Question.field).filter(Question.field != None).distinct().all()

    stats = []
    for (field,) in fields:
        if not field:
            continue

        total = db.query(func.count(Question.id)).filter(Question.field == field).scalar() or 0
        checked = db.query(func.count(QuestionProgress.id)).filter(
            QuestionProgress.user_id == user_id,
            QuestionProgress.is_checked == True,
            QuestionProgress.question_id.in_(
                db.query(Question.id).filter(Question.field == field)
            )
        ).scalar() or 0

        percentage = (checked / total * 100) if total > 0 else 0
        stats.append({
            "field": field,
            "total_questions": total,
            "checked_questions": checked,
            "percentage": round(percentage, 2)
        })

    return {"username": user.username, "stats": stats}

@app.delete("/api/admin/users/{user_id}")
def delete_user(user_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_admin(current_user)

    # Prevent admin from deleting themselves
    if current_user.id == user_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot delete your own account")

    # Find user
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Delete user's progress records (cascade will handle this, but explicit delete is safer)
    db.query(QuestionProgress).filter(QuestionProgress.user_id == user_id).delete()

    # Delete user
    db.delete(user)
    db.commit()

    return {"status": "success", "message": f"User '{user.username}' deleted successfully"}

# ==================== HEALTH CHECK ====================

@app.get("/api/health")
def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
