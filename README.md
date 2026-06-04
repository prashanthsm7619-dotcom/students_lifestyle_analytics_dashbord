# 🎓 Students Lifestyle Analytics Dashboard

A modern, futuristic, fully responsive Students Lifestyle Analytics Dashboard platform powered by React, Laravel 11, MySQL, and Python AI services.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, Lucide React |
| Backend | Laravel 11, PHP 8.2, Sanctum Auth |
| Database | MySQL 8.x |
| AI Service | Python 3.11, FastAPI, scikit-learn |
| Charts | Recharts, ApexCharts |

---

## 📁 Project Structure

```
students-lifestyle-dashboard/
├── frontend/          → React.js application
├── backend/           → Laravel 11 API server
├── ai-service/        → Python FastAPI AI engine
├── database/          → SQL schema + sample data
├── docker-compose.yml → Full-stack docker setup
└── README.md
```

---

## ⚙️ Installation

### Prerequisites
- Node.js 18+
- PHP 8.2+
- Composer
- Python 3.11+
- MySQL 8.x
- Git

---

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/students-lifestyle-dashboard.git
cd students-lifestyle-dashboard
```

---

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env: set VITE_API_URL=http://localhost:8000/api
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

### 3. Backend Setup (Laravel)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate

# Configure MySQL in .env:
# DB_DATABASE=students_dashboard
# DB_USERNAME=root
# DB_PASSWORD=yourpassword

php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Backend API runs at: `http://localhost:8000`

---

### 4. AI Service Setup (Python FastAPI)

```bash
cd ai-service
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --reload --port 8001
```

AI Service runs at: `http://localhost:8001`

---

### 5. Database Setup

```bash
mysql -u root -p
CREATE DATABASE students_dashboard;
USE students_dashboard;
SOURCE database/schema.sql;
SOURCE database/sample_data.sql;
```

---

## 🐳 Docker Setup (All-in-one)

```bash
docker-compose up --build
```

Services:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- AI Service: `http://localhost:8001`
- MySQL: `localhost:3306`

---

## 🌐 Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Deploy dist/ folder to Vercel
```

### Backend → Railway / Render
- Connect GitHub repo
- Set environment variables
- Set build command: `composer install && php artisan migrate`

### AI Service → Railway / Render
- Set start command: `uvicorn app:app --host 0.0.0.0 --port $PORT`

---

## 🔑 Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000/api
VITE_AI_URL=http://localhost:8001
VITE_APP_NAME=StudentsLifeDash
```

### Backend (.env)
```
APP_NAME=StudentsLifeDash
APP_KEY=base64:...
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=students_dashboard
DB_USERNAME=root
DB_PASSWORD=secret
SANCTUM_STATEFUL_DOMAINS=localhost:5173
AI_SERVICE_URL=http://localhost:8001
```

### AI Service (.env)
```
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_ORIGINS=http://localhost:8000
```

---

## 📡 API Documentation

Base URL: `http://localhost:8000/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/register | Register new user |
| POST | /auth/login | Login |
| GET | /dashboard/summary | Dashboard overview |
| GET | /analytics/sleep | Sleep analytics |
| GET | /analytics/study | Study analytics |
| POST | /lifestyle/log | Log lifestyle data |
| GET | /goals | Get user goals |
| POST | /goals | Create goal |
| GET | /notifications | Get notifications |
| GET | /ai/insights | AI insights |
| GET | /ai/recommendations | AI recommendations |

---

## 🤖 AI Features

- **Burnout Detection** — Analyzes sleep, study hours, stress
- **Study Recommendations** — Personalized timetable suggestions
- **Productivity Prediction** — ML model forecasting focus
- **Diet Analysis** — Nutrition insights
- **Sleep Pattern Analysis** — Sleep quality trends
- **AI Chatbot** — Student support assistant

---

## 🧪 Testing

```bash
# Backend tests
cd backend
php artisan test

# Frontend tests
cd frontend
npm run test
```

---

## 📄 License

MIT License — Free to use for educational purposes.

---

## 👨‍💻 Author

Built with ❤️ for students who want to take control of their lifestyle.
