#!/bin/bash

# Question Tracker - Easy Run Script
# This script sets up and runs the entire application

set -e

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

echo "🚀 Question Tracker - Setup & Run"
echo "================================="

# Check if Python 3 is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.12+"
    exit 1
fi

# Check if Node is installed
if ! command -v npm &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+"
    exit 1
fi

# Step 1: Setup Backend
echo ""
echo "📦 Setting up Backend..."

if [ ! -d "venv" ]; then
    echo "   Creating virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate

echo "   Installing Python dependencies..."
pip install -q -r backend/requirements.txt

# Check if database exists
if [ ! -f "backend/question_tracker.db" ]; then
    echo "   Seeding database with questions..."
    python backend/seed_data.py
else
    echo "   Database already exists (skipping seed)"
fi

# Step 2: Setup Frontend
echo ""
echo "📦 Setting up Frontend..."

if [ ! -d "frontend/node_modules" ]; then
    echo "   Installing Node dependencies..."
    cd frontend
    npm install -q
    cd ..
else
    echo "   Dependencies already installed (skipping npm install)"
fi

# Step 3: Display instructions
echo ""
echo "✅ Setup Complete!"
echo ""
echo "================================="
echo "🎯 Next Steps:"
echo "================================="
echo ""
echo "Terminal 1 - Start Backend:"
echo "  cd ~/Desktop/question-tracker"
echo "  source venv/bin/activate"
echo "  cd backend"
echo "  python -m uvicorn app.main:app --reload"
echo ""
echo "Terminal 2 - Start Frontend:"
echo "  cd ~/Desktop/question-tracker/frontend"
echo "  npm start"
echo ""
echo "Login Credentials:"
echo "  Username: demo"
echo "  Password: demo"
echo ""
echo "URLs:"
echo "  Frontend:  http://localhost:3000"
echo "  Backend:   http://localhost:8000"
echo "  API Docs:  http://localhost:8000/docs"
echo ""
echo "================================="
