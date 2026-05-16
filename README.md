# 🧠 AI Resume + Interview Platform

A full-stack MERN application with GROQ AI integration for resume building, analysis, and mock interview preparation.

## 🛠️ Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose
- **AI**: GROQ SDK (Llama 3 70B)
- **Auth**: JWT
- **Email**: Nodemailer

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 Auth | Register, Login, Email Verification, Forgot/Reset Password |
| 📄 Resume Builder | Dynamic builder with live preview, templates, drag & drop, PDF download |
| 🤖 AI Analyzer | ATS score, grammar check, keyword suggestions, improvement tips |
| ✍️ AI Generator | Auto-generate summary, experience bullets, project descriptions |
| 🎤 Mock Interview | AI questions → User answers → Real-time AI evaluation |
| 🧠 AI Chatbot | Career coach chatbot with conversation history |
| 📊 Dashboard | Performance charts, weak area detection, progress tracking |
| 📚 Question Bank | 500+ questions with save/filter by category & difficulty |
| 🔔 Notifications | Real-time notifications with bell icon |
| 🔗 Resume Sharing | Public shareable resume links |
| 🛠️ Admin Panel | User management, analytics, broadcast notifications |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- GROQ API key (free at console.groq.com)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your values
npm install
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. Environment Variables

**backend/.env**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/ai-resume-platform
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
GROQ_API_KEY=your_groq_api_key
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

## 📁 Project Structure

```
ai-resume-platform/
├── backend/
│   ├── config/          # DB config
│   ├── controllers/     # Route controllers
│   ├── middleware/       # Auth, upload middleware
│   ├── models/          # Mongoose models
│   ├── routes/          # Express routes
│   ├── utils/           # Email utility
│   └── server.js        # Entry point
└── frontend/
    └── src/
        ├── components/  # Reusable components
        ├── context/     # Auth context
        ├── pages/       # Page components
        └── services/    # API service layer
```

## 🔑 Getting a GROQ API Key

1. Go to [console.groq.com](https://console.groq.com)
2. Sign up for a free account
3. Create an API key
4. Add it to your `.env` file

## 🌐 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| GET  | /api/auth/me | Get current user |
| GET  | /api/resume | Get all resumes |
| POST | /api/resume | Create resume |
| PUT  | /api/resume/:id | Update resume |
| POST | /api/ai/analyze-resume | AI resume analysis |
| POST | /api/ai/generate-content | AI content generation |
| POST | /api/ai/generate-questions | Generate interview Qs |
| POST | /api/ai/evaluate-answer | Evaluate answer |
| POST | /api/ai/chat | Chat with AI |
| POST | /api/interview | Start interview |
| GET  | /api/dashboard | Get dashboard stats |
| GET  | /api/questions | Get question bank |
| GET  | /api/admin/analytics | Admin analytics |

## 👤 Default Admin Setup

To make a user admin, update via MongoDB:
```js
db.users.updateOne({ email: "you@email.com" }, { $set: { role: "admin" } })
```

## 📝 License

MIT
