import json
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine, Base
from app.models import Question, User
from app.auth import hash_password

# Create all tables
Base.metadata.create_all(bind=engine)

def seed_questions():
    db = SessionLocal()

    # Check if questions already exist
    existing_count = db.query(Question).count()
    if existing_count > 0:
        print(f"✅ Questions already exist ({existing_count} found, skipping seed)")
        return

    # Load JSON data
    with open('/Users/kaushal/Downloads/questions_by_category.json', 'r') as f:
        data = json.load(f)

    # Seed questions
    questions_added = 0
    for field, questions in data.get("fields", {}).items():
        for q_data in questions:
            question = Question(
                question_text=q_data.get("q", ""),
                field=field,
                techs=json.dumps(q_data.get("techs", [])),
                is_scenario=q_data.get("scenario", False),
                source=q_data.get("src", "")
            )
            db.add(question)
            questions_added += 1

    db.commit()
    print(f"✅ Seeded {questions_added} questions from JSON")

def seed_demo_user():
    db = SessionLocal()

    # Check if demo user exists
    demo_user = db.query(User).filter(User.username == "demo").first()
    if demo_user:
        print("✅ Demo user already exists")
        return

    # Create demo user (password: demo)
    demo_user = User(
        username="demo",
        password_hash=hash_password("demo"),
        role="user"
    )
    db.add(demo_user)
    db.commit()
    print("✅ Created demo user (username: demo, password: demo)")

def seed_admin_user():
    db = SessionLocal()

    # Check if admin user exists
    admin_user = db.query(User).filter(User.username == "ishabrol").first()
    if admin_user:
        print("✅ Admin user already exists")
        return

    # Create admin user (password: WinterSpring@!2026)
    admin_user = User(
        username="ishabrol",
        password_hash=hash_password("WinterSpring@!2026"),
        role="admin"
    )
    db.add(admin_user)
    db.commit()
    print("✅ Created admin user (username: ishabrol, role: admin)")

if __name__ == "__main__":
    seed_questions()
    seed_demo_user()
    seed_admin_user()
