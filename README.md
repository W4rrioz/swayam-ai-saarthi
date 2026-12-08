# स्वYAM — AI Study Companion & Skill Learning

No-login learning platform for Class 8–12 students and skill learners, powered by Google Gemini (`/api/gemini`).

## Included Features
- Floating **Ask Sarthi** AI assistant & main-screen AI Study Chatbot
- **Class 8–12 Subject Tutor** with animated **Sarthi Chalkboard** & on-demand quizzes
- **AI Student Study & Career Coach** (with marksheet OCR & 6-tab study roadmap)
- **Self-Paced AI Skill Mentor** (22 skill pathways + Socratic Q&A)
- **My Class** (Class 8–12 YouTube lessons, notes, badges & daily question streak)
- **Course Catalog, Search, Comparison & YouTube Player** (40 courses)
- **My Learning** (progress tracking, notes, bookmarks, assessments & Mistakes Notebook)
- **Exam Study & Timetable Planner**
- **Cyber-Café Helper Mode** (one-click session reset)
- **Voice Guidance**, multi-language support, and Millennial / GenZ themes

## Local Development
```bash
cp .env.example .env
# Add your server-side GEMINI_API_KEY in .env (never expose it via VITE_* env vars)
# Optional: set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN for distributed rate limiting
npm install
npm run dev
```
