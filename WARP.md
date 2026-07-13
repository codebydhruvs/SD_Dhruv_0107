# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is a Digital Mental Health and Psychological Support System MVP for students in higher education, addressing mental health support gaps particularly in rural and semi-urban colleges. It's built for the Smart India Hackathon (Problem ID: 25092).

## Architecture

### Stack Overview
- **Backend**: Node.js + Express.js REST API with SQLite database
- **Frontend**: Vanilla JavaScript SPA with HTML5/CSS3
- **Database**: SQLite3 with 5 main tables (users, chat_logs, appointments, assessments, forum_posts)

### Key Components

1. **Backend API (backend/server.js)**
   - Single file Express server handling all endpoints
   - SQLite database auto-initialization on startup
   - Rule-based chat responses using keyword matching
   - No authentication system (simplified for MVP)

2. **Frontend (frontend/)**
   - Single-page application in vanilla JavaScript
   - Direct API calls to localhost:3000
   - Mock user auto-registration on page load

3. **Database**
   - Located at `database/mental_health.db`
   - Auto-created on first server run
   - No migrations system - tables created in server.js

## Development Commands

### Starting the Application

Backend server:
```bash
cd backend
npm install       # First time only
npm start         # Production mode on port 3000
npm run dev       # Development mode with nodemon
```

Frontend:
```bash
cd frontend
# Option 1: Open index.html directly in browser
# Option 2: Use Python simple server
python -m http.server 8080
# Option 3: Use any static file server
```

### Database Operations

View database contents:
```bash
sqlite3 database/mental_health.db
.tables                    # List all tables
.schema                    # Show table structures
SELECT * FROM users;       # Query data
.exit                      # Exit SQLite
```

Reset database:
```bash
rm database/mental_health.db
# Database will be recreated on next server start
```

### API Testing

Test endpoints:
```bash
# Health check
curl http://localhost:3000/api/health

# Register user
curl -X POST http://localhost:3000/api/register -H "Content-Type: application/json" -d "{\"username\":\"test\",\"email\":\"test@student.edu\"}"

# Test chat
curl -X POST http://localhost:3000/api/chat -H "Content-Type: application/json" -d "{\"userId\":\"test-id\",\"message\":\"I feel anxious\"}"

# Get resources
curl http://localhost:3000/api/resources
```

### Checking Logs

Server logs:
```bash
# Backend server outputs to console
# Check for "Mental Health Support System API running on port 3000"
```

Browser console for frontend debugging:
- Open Developer Tools (F12)
- Check Console tab for JavaScript errors
- Network tab for API call status

## API Endpoints Reference

All endpoints are at `http://localhost:3000/api/`

- `POST /register` - Register new user
- `POST /chat` - Send message to AI chat
- `POST /appointments` - Book counselor appointment  
- `GET /appointments/:userId` - Get user's appointments
- `POST /assessment/phq9` - Submit PHQ-9 assessment
- `POST /assessment/gad7` - Submit GAD-7 assessment
- `GET /resources` - Get mental health resources
- `POST /forum/posts` - Create forum post
- `GET /forum/posts` - Get all forum posts
- `GET /admin/analytics` - Admin analytics dashboard

## Key Implementation Details

### Chat Bot Keywords
The chat responds to these keywords:
- "anxious", "anxiety" → Breathing exercises and grounding techniques
- "depressed", "sad" → Support messages and routine suggestions
- "stress", "overwhelmed" → Academic stress management tips
- "sleep", "insomnia" → Sleep hygiene recommendations
- "help", "emergency" → Crisis helpline numbers

### Assessment Scoring

PHQ-9 (Depression):
- 0-4: Minimal
- 5-9: Mild  
- 10-14: Moderate
- 15-19: Moderately Severe
- 20-27: Severe

GAD-7 (Anxiety):
- 0-4: Minimal
- 5-9: Mild
- 10-14: Moderate
- 15-21: Severe

### Database Schema

```sql
users: id (UUID), username, email, created_at
chat_logs: id, user_id, message, response, timestamp
appointments: id, user_id, counselor_name, date, time, status
assessments: id, user_id, assessment_type, score, severity, timestamp
forum_posts: id, user_id, title, content, is_anonymous, created_at
```

## Common Development Tasks

### Adding New Chat Responses
Edit `backend/server.js` lines 103-142. Add new conditional blocks for keyword detection.

### Modifying Assessment Logic
PHQ-9: Lines 189-219 in `backend/server.js`
GAD-7: Lines 222-251 in `backend/server.js`

### Adding New API Endpoints
Add new route handlers in `backend/server.js` following existing patterns.

### Updating Frontend UI
Main UI in `frontend/index.html`
JavaScript logic in `frontend/app.js`
Styles in `frontend/styles.css`

## Important Considerations

1. **No Authentication**: This MVP uses simplified user registration without passwords
2. **CORS Enabled**: All origins allowed - restrict for production
3. **Database Location**: SQLite file in `database/` folder - use PostgreSQL for production
4. **Static Resources**: Mental health resources are hardcoded in server.js (lines 313-337)
5. **No Tests**: No test suite currently exists
6. **No Environment Variables**: All configuration is hardcoded

## Troubleshooting

### Backend won't start
- Check if port 3000 is already in use
- Ensure Node.js is installed (v14+)
- Run `npm install` in backend folder

### Frontend can't connect to API
- Ensure backend is running on port 3000
- Check browser console for CORS errors
- Verify API_URL in `frontend/app.js` is correct

### Database errors
- Delete `database/mental_health.db` to reset
- Check file permissions in database folder
- Ensure SQLite3 npm package is installed

### Chat not responding
- Check keyword spelling in messages
- Verify backend server is running
- Check browser console for API errors
