# Digital Mental Health and Psychological Support System - MVP

## 🎯 Project Overview

This is an MVP (Minimum Viable Product) for a Digital Mental Health and Psychological Support System designed specifically for students in higher education institutions. The platform addresses the critical gap in mental health support availability, particularly in rural and semi-urban colleges.

### Problem Statement ID: 25092
**Organization:** Government of Jammu and Kashmir  
**Department:** Higher Education Department  
**Category:** Software  
**Theme:** MedTech / BioTech / HealthTech

## 🌟 Key Features

### 1. **AI-Guided Mental Health Chat**
- Rule-based chatbot providing immediate coping strategies
- Keyword-based responses for common mental health concerns
- Automatic referral suggestions for professional help

### 2. **Confidential Appointment Booking**
- Book appointments with campus counselors
- Multiple counselor profiles with specializations
- Time slot management system

### 3. **Psychological Assessment Tools**
- PHQ-9 (Patient Health Questionnaire) for depression screening
- GAD-7 (Generalized Anxiety Disorder) for anxiety assessment
- Automatic severity scoring and recommendations

### 4. **Resource Hub**
- Mental health videos and guides
- Relaxation audio resources
- Emergency helpline information
- Content categorized by mental health topics

### 5. **Peer Support Forum**
- Anonymous posting capability
- Moderated community support
- Safe space for student interactions

### 6. **Admin Analytics Dashboard**
- Real-time usage statistics
- Assessment trend analysis
- Anonymous data for institutional planning

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)
- Modern web browser

### Installation Steps

1. **Clone or navigate to the project directory:**
```bash
cd mental-health-mvp
```

2. **Install backend dependencies:**
```bash
cd backend
npm install
```

3. **Start the backend server:**
```bash
npm start
```
The server will run on `http://localhost:3000`

4. **Open the frontend:**
- Navigate to the `frontend` folder
- Open `index.html` in your web browser
- Or use a local server:
```bash
# If you have Python installed
python -m http.server 8080
# Or use any other local server tool
```

## 📁 Project Structure

```
mental-health-mvp/
├── backend/
│   ├── package.json        # Node.js dependencies
│   └── server.js           # Express server with all API endpoints
├── frontend/
│   ├── index.html          # Main application interface
│   ├── styles.css          # Styling and responsive design
│   └── app.js             # Frontend JavaScript logic
├── database/
│   └── mental_health.db    # SQLite database (auto-created)
├── docs/
│   └── (documentation files)
└── README.md              # This file
```

## 🔧 Technology Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **SQLite3** - Lightweight database
- **CORS** - Cross-origin resource sharing
- **UUID** - Unique identifier generation

### Frontend
- **HTML5** - Structure and content
- **CSS3** - Styling with responsive design
- **Vanilla JavaScript** - Interactive functionality
- **Fetch API** - Server communication

## 📊 Database Schema

### Tables:
1. **users** - Student profiles
2. **chat_logs** - AI chat conversation history
3. **appointments** - Counseling appointments
4. **assessments** - PHQ-9 and GAD-7 results
5. **forum_posts** - Peer support posts

## 🔌 API Endpoints

### Core Endpoints:
- `POST /api/register` - User registration
- `POST /api/chat` - AI chat interaction
- `POST /api/appointments` - Book appointment
- `GET /api/appointments/:userId` - View appointments
- `POST /api/assessment/phq9` - PHQ-9 assessment
- `POST /api/assessment/gad7` - GAD-7 assessment
- `GET /api/resources` - Mental health resources
- `POST /api/forum/posts` - Create forum post
- `GET /api/forum/posts` - View forum posts
- `GET /api/admin/analytics` - Admin analytics

## 🎨 User Interface

The application features:
- **Responsive Design** - Works on desktop and mobile devices
- **Intuitive Navigation** - Easy-to-use menu system
- **Modern UI** - Clean, calming color scheme
- **Accessibility** - Clear typography and contrast

## 🔒 Privacy & Security

- Anonymous posting options in forums
- No personal health information stored in plain text
- Session-based user identification
- Confidential appointment system

## 🚦 Future Enhancements

### Phase 2 Features:
1. **Advanced AI Integration**
   - Natural Language Processing
   - Machine Learning for better responses
   - Sentiment analysis

2. **Multi-language Support**
   - Regional language interfaces
   - Translated resources

3. **Mobile Application**
   - Native iOS/Android apps
   - Push notifications for appointments

4. **Enhanced Analytics**
   - Predictive analytics
   - Trend visualization
   - Custom reports

5. **Integration Capabilities**
   - College management systems
   - External mental health services
   - Video consultation platform

## 🧪 Testing the MVP

### Testing Checklist:
- [ ] Register as a new user
- [ ] Test AI chat with keywords: "anxious", "depressed", "stress", "sleep"
- [ ] Book an appointment with a counselor
- [ ] Complete PHQ-9 assessment
- [ ] Complete GAD-7 assessment
- [ ] Browse mental health resources
- [ ] Create an anonymous forum post
- [ ] View admin analytics dashboard

## 📝 Development Notes

### For Developers:
1. The AI chat uses simple keyword matching - upgrade to NLP for production
2. Database uses SQLite for simplicity - consider PostgreSQL for production
3. Authentication is simplified - implement proper auth for production
4. CORS is enabled for all origins - restrict in production

## 🤝 Contributing

This is an MVP created for the Smart India Hackathon. To contribute:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is open-source and available under the MIT License.

## 👥 Contact & Support

For questions or support regarding this MVP:
- Create an issue in the repository
- Contact the development team

## 🙏 Acknowledgments

- Government of Jammu and Kashmir - Higher Education Department
- Mental health professionals for assessment tools (PHQ-9, GAD-7)
- Student community for feedback and requirements

---

**Note:** This is an MVP demonstration. For production deployment, additional security, scalability, and compliance measures should be implemented according to healthcare data regulations and institutional policies.

## 🎯 Success Metrics

The platform aims to achieve:
- Increased mental health service utilization
- Early detection of mental health issues
- Reduced stigma through anonymous support
- Data-driven institutional mental health policies
- Improved student well-being and academic performance
