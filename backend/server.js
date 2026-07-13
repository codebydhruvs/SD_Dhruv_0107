const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve the frontend (index.html, app.js, styles.css) from this same server.
// server.js lives in /backend, and the frontend files live in a sibling /frontend
// folder, so we point express.static there instead of __dirname.
// This avoids using a separate live-reload dev server (e.g. VS Code "Live Server"),
// which was watching the whole project folder — including the SQLite database file —
// and reloading the page every time a chat message wrote a new row to the DB.
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');
app.use(express.static(FRONTEND_DIR));

// Database initialization
const db = new sqlite3.Database('../database/mental_health.db');

// Create tables
db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE,
        email TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Chat logs table
    db.run(`CREATE TABLE IF NOT EXISTS chat_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        message TEXT,
        response TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);

    // Appointments table
    db.run(`CREATE TABLE IF NOT EXISTS appointments (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        counselor_name TEXT,
        date TEXT,
        time TEXT,
        status TEXT DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);

    // Assessments table
    db.run(`CREATE TABLE IF NOT EXISTS assessments (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        assessment_type TEXT,
        score INTEGER,
        severity TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);

    // Forum posts table
    db.run(`CREATE TABLE IF NOT EXISTS forum_posts (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        title TEXT,
        content TEXT,
        is_anonymous BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);
});

// Routes

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Mental Health Support System API is running' });
});

// User registration (simplified)
app.post('/api/register', (req, res) => {
    const { username, email } = req.body;
    const userId = uuidv4();
    
    db.run('INSERT INTO users (id, username, email) VALUES (?, ?, ?)',
        [userId, username, email],
        function(err) {
            if (err) {
                return res.status(400).json({ error: 'Username already exists' });
            }
            res.json({ userId, message: 'User registered successfully' });
        }
    );
});

// AI Chat endpoint (simplified rule-based responses)
app.post('/api/chat', (req, res) => {
    const { userId, message } = req.body;
    const chatId = uuidv4();
    
    // Simple keyword-based responses
    let response = '';
    const lowercaseMessage = message.toLowerCase();
    
    if (lowercaseMessage.includes('anxious') || lowercaseMessage.includes('anxiety')) {
        response = "I understand you're feeling anxious. Here are some coping strategies:\n" +
                  "1. Try deep breathing: Breathe in for 4 counts, hold for 4, exhale for 4.\n" +
                  "2. Practice grounding: Name 5 things you can see, 4 you can touch, 3 you can hear.\n" +
                  "3. Consider booking an appointment with our counselor for professional support.";
    } else if (lowercaseMessage.includes('depressed') || lowercaseMessage.includes('sad')) {
        response = "I hear that you're going through a difficult time. Please remember:\n" +
                  "1. You're not alone in this.\n" +
                  "2. Try to maintain a routine and stay connected with friends.\n" +
                  "3. Our counselors are here to help. Would you like to book an appointment?";
    } else if (lowercaseMessage.includes('stress') || lowercaseMessage.includes('overwhelmed')) {
        response = "Academic stress can be challenging. Here's what might help:\n" +
                  "1. Break tasks into smaller, manageable parts.\n" +
                  "2. Take regular breaks using the Pomodoro technique.\n" +
                  "3. Practice self-care and get adequate sleep.\n" +
                  "4. Our resource hub has stress management guides.";
    } else if (lowercaseMessage.includes('sleep') || lowercaseMessage.includes('insomnia')) {
        response = "Sleep issues can affect your well-being. Try these tips:\n" +
                  "1. Maintain a consistent sleep schedule.\n" +
                  "2. Avoid screens 1 hour before bed.\n" +
                  "3. Create a relaxing bedtime routine.\n" +
                  "4. Check our resource hub for sleep hygiene guides.";
    } else if (lowercaseMessage.includes('help') || lowercaseMessage.includes('emergency')) {
        response = "If this is an emergency, please contact:\n" +
                  "• Campus Emergency: 911\n" +
                  "• Crisis Helpline: 988\n" +
                  "• Campus Counseling Center: Available Mon-Fri 9AM-5PM\n" +
                  "You can also book an urgent appointment through our system.";
    } else {
        response = "Thank you for reaching out. I'm here to support you.\n" +
                  "You can:\n" +
                  "• Tell me how you're feeling\n" +
                  "• Book an appointment with a counselor\n" +
                  "• Explore our resource hub\n" +
                  "• Take a mental health assessment\n" +
                  "How can I help you today?";
    }
    
    // Save to database
    db.run('INSERT INTO chat_logs (id, user_id, message, response) VALUES (?, ?, ?, ?)',
        [chatId, userId, message, response],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to save chat' });
            }
            res.json({ response, chatId });
        }
    );
});

// Book appointment
app.post('/api/appointments', (req, res) => {
    const { userId, counselorName, date, time } = req.body;
    const appointmentId = uuidv4();
    
    db.run('INSERT INTO appointments (id, user_id, counselor_name, date, time) VALUES (?, ?, ?, ?, ?)',
        [appointmentId, userId, counselorName, date, time],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to book appointment' });
            }
            res.json({ 
                appointmentId, 
                message: 'Appointment booked successfully',
                details: { counselorName, date, time }
            });
        }
    );
});

// Get appointments
app.get('/api/appointments/:userId', (req, res) => {
    const { userId } = req.params;
    
    db.all('SELECT * FROM appointments WHERE user_id = ? ORDER BY date DESC', [userId], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch appointments' });
        }
        res.json(rows);
    });
});

// PHQ-9 Assessment
app.post('/api/assessment/phq9', (req, res) => {
    const { userId, answers } = req.body;
    const assessmentId = uuidv4();
    
    // Calculate PHQ-9 score
    const score = answers.reduce((sum, answer) => sum + answer, 0);
    let severity = '';
    
    if (score <= 4) severity = 'Minimal';
    else if (score <= 9) severity = 'Mild';
    else if (score <= 14) severity = 'Moderate';
    else if (score <= 19) severity = 'Moderately Severe';
    else severity = 'Severe';
    
    db.run('INSERT INTO assessments (id, user_id, assessment_type, score, severity) VALUES (?, ?, ?, ?, ?)',
        [assessmentId, userId, 'PHQ-9', score, severity],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to save assessment' });
            }
            res.json({ 
                assessmentId,
                score, 
                severity,
                recommendation: severity === 'Severe' || severity === 'Moderately Severe' 
                    ? 'We strongly recommend booking an appointment with a counselor.'
                    : 'Continue monitoring your mental health. Resources are available in our hub.'
            });
        }
    );
});

// GAD-7 Assessment
app.post('/api/assessment/gad7', (req, res) => {
    const { userId, answers } = req.body;
    const assessmentId = uuidv4();
    
    // Calculate GAD-7 score
    const score = answers.reduce((sum, answer) => sum + answer, 0);
    let severity = '';
    
    if (score <= 4) severity = 'Minimal';
    else if (score <= 9) severity = 'Mild';
    else if (score <= 14) severity = 'Moderate';
    else severity = 'Severe';
    
    db.run('INSERT INTO assessments (id, user_id, assessment_type, score, severity) VALUES (?, ?, ?, ?, ?)',
        [assessmentId, userId, 'GAD-7', score, severity],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to save assessment' });
            }
            res.json({ 
                assessmentId,
                score, 
                severity,
                recommendation: severity === 'Severe' || severity === 'Moderate' 
                    ? 'Consider booking an appointment with a counselor for anxiety support.'
                    : 'Try our relaxation resources and coping strategies.'
            });
        }
    );
});

// Forum endpoints
app.post('/api/forum/posts', (req, res) => {
    const { userId, title, content, isAnonymous } = req.body;
    const postId = uuidv4();
    
    db.run('INSERT INTO forum_posts (id, user_id, title, content, is_anonymous) VALUES (?, ?, ?, ?, ?)',
        [postId, userId, title, content, isAnonymous ? 1 : 0],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to create post' });
            }
            res.json({ postId, message: 'Post created successfully' });
        }
    );
});

app.get('/api/forum/posts', (req, res) => {
    db.all(`SELECT fp.*, CASE WHEN fp.is_anonymous = 1 THEN 'Anonymous' ELSE u.username END as author
            FROM forum_posts fp
            LEFT JOIN users u ON fp.user_id = u.id
            ORDER BY fp.created_at DESC`, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch posts' });
        }
        res.json(rows);
    });
});

// Admin Analytics
app.get('/api/admin/analytics', (req, res) => {
    const analytics = {};
    
    // Get total users
    db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
        analytics.totalUsers = row ? row.count : 0;
        
        // Get total appointments
        db.get('SELECT COUNT(*) as count FROM appointments', (err, row) => {
            analytics.totalAppointments = row ? row.count : 0;
            
            // Get assessment statistics
            db.all('SELECT assessment_type, severity, COUNT(*) as count FROM assessments GROUP BY assessment_type, severity', (err, rows) => {
                analytics.assessments = rows || [];
                
                // Get chat usage
                db.get('SELECT COUNT(*) as count FROM chat_logs', (err, row) => {
                    analytics.totalChats = row ? row.count : 0;
                    
                    // Get forum activity
                    db.get('SELECT COUNT(*) as count FROM forum_posts', (err, row) => {
                        analytics.totalForumPosts = row ? row.count : 0;
                        res.json(analytics);
                    });
                });
            });
        });
    });
});

// Resources endpoint (static data for MVP)
app.get('/api/resources', (req, res) => {
    const resources = {
        videos: [
            { id: 1, title: 'Breathing Exercises for Anxiety', url: 'https://www.youtube.com/embed/aXItOY0sLRY', type: 'youtube', category: 'anxiety' },
            { id: 2, title: 'Progressive Muscle Relaxation', url: 'https://www.youtube.com/embed/1nZEdqcGVzo', type: 'youtube', category: 'stress' },
            { id: 3, title: 'Mindfulness Meditation Guide', url: 'https://www.youtube.com/embed/ZToicYcHIOU', type: 'youtube', category: 'mindfulness' }
        ],
        guides: [
            // These stay as regular links since they're articles, not media
            { id: 1, title: 'Understanding Depression', url: 'https://www.nimh.nih.gov/health/topics/depression', category: 'depression' },
            { id: 2, title: 'Exam Stress Management', url: 'https://www.helpguide.org/mental-health/stress/stress-management', category: 'academic' },
            { id: 3, title: 'Sleep Hygiene Tips', url: 'https://www.sleepfoundation.org/sleep-hygiene', category: 'sleep' }
        ],
        audio: [
            { id: 1, title: 'Calming Nature Sounds', url: 'https://www.youtube.com/embed/eKFTSSKCzWA', type: 'youtube', category: 'relaxation' },
            { id: 2, title: 'Guided Sleep Meditation', url: 'https://www.youtube.com/embed/aEqlQvczMJQ', type: 'youtube', category: 'sleep' },
            { id: 3, title: 'Focus Music for Study', url: 'https://www.youtube.com/embed/5qap5aO4i9A', type: 'youtube', category: 'academic' }
        ],
        helplines: [
            { name: 'National Crisis Helpline', number: '988', available: '24/7' },
            { name: 'Campus Counseling Center', number: '555-0100', available: 'Mon-Fri 9AM-5PM' },
            { name: 'Student Support Services', number: '555-0101', available: 'Mon-Fri 8AM-6PM' }
        ]
    };
    res.json(resources);
});

app.listen(PORT, () => {
    console.log(`Mental Health Support System API running on port ${PORT}`);
});

module.exports = app;