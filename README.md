# ResumeAI Pro 🚀

An intelligent, full-stack AI-powered career platform for building, analyzing, and optimizing resumes.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Tailwind CSS, React Router v6, Chart.js |
| Backend | Python 3.11, Django 4.2, Django REST Framework |
| Auth | Firebase Authentication (Email + Google) |
| Database | PostgreSQL 15 |
| AI | Google Gemini 1.5 Flash |
| PDF | PyMuPDF (fitz) |
| Cache/Queue | Redis + Celery |
| Deploy | Docker + Docker Compose |

## Features

### Core
- 🔐 Firebase Auth (Email/Password + Google OAuth)
- ✏️ Resume Builder with live preview & drag-and-drop sections
- 📑 3 starter templates (Fresher, Developer, Internship)
- 🕐 Resume version history (save, load, delete)
- ⬇️ Download resume as PDF
- 📄 Upload PDF resume with text extraction (PyMuPDF)

### AI Analysis
- 🔍 Full ATS analysis with 6 dimension scores
- 🎯 Keyword match against job descriptions
- 🔬 Skill gap detection with learning paths
- 💪 Weakness detector with category breakdown
- 📖 Grammar & readability checker

### AI Tools
- ⚡ One-click resume rewriter (professional language + ATS keywords)
- ✏️ Bullet point enhancer with 3 alternatives
- 📝 Cover letter generator (5 tone options)
- 🎯 Job apply assistant (should you apply?)
- 💼 Job role recommender with salary ranges
- 🚨 Fake resume / red flag detector
- 🌐 Portfolio website generator (download as HTML)

### Chat
- 💬 Multi-turn AI career coaching chat
- 📚 Conversation history persistence
- 🔀 Multiple simultaneous conversations

---

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- PostgreSQL 15
- Firebase project
- Google Gemini API key

### 1. Clone and setup

```bash
git clone https://github.com/your-username/resumeai-pro.git
cd resumeai-pro
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable **Authentication** → Sign-in methods → Email/Password + Google
4. Go to Project Settings → Service Accounts → Generate new private key
5. Save the JSON as `backend/firebase-credentials.json`
6. Copy Web App config for the frontend `.env`

### 3. Backend Setup

```bash
cd backend

# Create and activate virtualenv
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your DB credentials, Firebase path, Gemini API key

# Create PostgreSQL database
psql -U postgres -c "CREATE DATABASE resumeai_db;"

# Run migrations
python manage.py migrate

# Start server
python manage.py runserver
```

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your Firebase config and API URL

# Start dev server
npm start
```

App runs at **http://localhost:3000**, API at **http://localhost:8000**

---

## Docker Setup (Recommended for Production)

```bash
# Copy and configure both .env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Build and start all services
docker-compose up --build

# In a new terminal, run migrations
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py createsuperuser
```

Services:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Django Admin: http://localhost:8000/admin

---

## Environment Variables

### Backend (`backend/.env`)

```
DJANGO_SECRET_KEY=your-secret-key-here
DEBUG=False
ALLOWED_HOSTS=localhost,yourdomain.com

DB_NAME=resumeai_db
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_HOST=localhost
DB_PORT=5432

FIREBASE_CREDENTIALS_PATH=firebase-credentials.json
GEMINI_API_KEY=your-gemini-api-key

REDIS_URL=redis://localhost:6379/0
CORS_ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

### Frontend (`frontend/.env`)

```
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_FIREBASE_API_KEY=...
REACT_APP_FIREBASE_AUTH_DOMAIN=...
REACT_APP_FIREBASE_PROJECT_ID=...
REACT_APP_FIREBASE_STORAGE_BUCKET=...
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=...
REACT_APP_FIREBASE_APP_ID=...
```

---

## API Reference

### Authentication
All protected endpoints require: `Authorization: Bearer <firebase_id_token>`

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/profile/` | Get current user |
| POST | `/api/users/sync/` | Sync Firebase user to DB |
| GET | `/api/users/dashboard/` | Dashboard stats |
| GET/POST | `/api/resumes/` | List / create resumes |
| GET/PATCH/DELETE | `/api/resumes/{id}/` | Resume CRUD |
| POST | `/api/resumes/{id}/duplicate/` | Clone resume |
| POST | `/api/resumes/upload-pdf/` | Upload & extract PDF |
| POST | `/api/analysis/analyze/` | Full ATS analysis |
| POST | `/api/analysis/ats-match/` | ATS keyword match |
| POST | `/api/analysis/skill-gap/` | Skill gap analysis |
| POST | `/api/ai/improve-resume/` | AI rewrite |
| POST | `/api/ai/enhance-bullet/` | Bullet enhancement |
| POST | `/api/ai/detect-weaknesses/` | Weakness detection |
| POST | `/api/ai/check-grammar/` | Grammar check |
| POST | `/api/ai/cover-letter/` | Cover letter generation |
| POST | `/api/ai/job-roles/` | Job role recommendations |
| POST | `/api/ai/job-apply/` | Job apply assessment |
| POST | `/api/ai/fake-detect/` | Fake resume detection |
| POST | `/api/ai/portfolio/` | Portfolio HTML generation |
| GET/POST | `/api/chat/conversations/` | List / create conversations |
| POST | `/api/chat/conversations/{id}/message/` | Send chat message |

---

## Project Structure

```
resumeai-pro/
├── backend/
│   ├── resumeai/          # Django project settings & URLs
│   ├── users/             # User model + Firebase auth
│   ├── resumes/           # Resume CRUD + PDF extraction
│   ├── analysis/          # ATS analysis + skill gap
│   ├── ai_features/       # All AI tools (Gemini)
│   ├── chat/              # Conversation & messaging
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/    # UI, Sidebar, ResumePreview
│   │   ├── context/       # AuthContext, ResumeContext
│   │   ├── pages/         # All page components
│   │   ├── api.js         # All API calls
│   │   ├── firebase.js    # Firebase config
│   │   └── App.js         # Router + layout
│   ├── public/
│   ├── package.json
│   ├── tailwind.config.js
│   ├── Dockerfile
│   └── .env.example
└── docker-compose.yml
```

---

## Getting Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add to `backend/.env` as `GEMINI_API_KEY`

---

## License

MIT License — free to use, modify, and distribute.
