// API Base URL
const API_URL = 'http://localhost:3000/api';

// Mock user (for MVP)
let currentUser = {
    id: 'user-' + Math.random().toString(36).substr(2, 9),
    username: 'Student' + Math.floor(Math.random() * 1000)
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Register user
    registerUser();
    
    // Load resources
    loadResources();
    
    // Setup navigation
    setupNavigation();
    
    // Setup form handlers
    setupFormHandlers();
    
    // Load initial data
    loadForumPosts();
});

// Navigation
function setupNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('href').substring(1);
            showSection(target);
        });
    });
}

function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
}

// User Registration
async function registerUser() {
    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: currentUser.username,
                email: currentUser.username + '@student.edu'
            })
        });
        
        if (response.ok) {
            const data = await response.json();
            currentUser.id = data.userId;
        }
    } catch (error) {
        console.log('Registration error:', error);
    }
}

// Chat Functionality
async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Display user message
    const messagesContainer = document.getElementById('chatMessages');
    const userMessageDiv = document.createElement('div');
    userMessageDiv.className = 'message user-message';
    userMessageDiv.innerHTML = `<strong>You:</strong> ${message}`;
    messagesContainer.appendChild(userMessageDiv);
    
    // Clear input
    input.value = '';
    
    try {
        // Send to API
        const response = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId: currentUser.id,
                message: message
            })
        });
        
        const data = await response.json();
        
        // Display bot response
        const botMessageDiv = document.createElement('div');
        botMessageDiv.className = 'message bot-message';
        botMessageDiv.innerHTML = `<strong>MindCare Bot:</strong> ${data.response.replace(/\n/g, '<br>')}`;
        messagesContainer.appendChild(botMessageDiv);
        
        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    } catch (error) {
        console.error('Chat error:', error);
        
        // Fallback response
        const botMessageDiv = document.createElement('div');
        botMessageDiv.className = 'message bot-message';
        botMessageDiv.innerHTML = `<strong>MindCare Bot:</strong> I'm having trouble connecting. Please try again or contact support if the issue persists.`;
        messagesContainer.appendChild(botMessageDiv);
    }
}

// Allow Enter key to send message
document.addEventListener('DOMContentLoaded', () => {
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault(); // guard against page reload if this input is ever placed inside a <form>
                sendMessage();
            }
        });
    }
});

// Form Handlers
function setupFormHandlers() {
    // Appointment Form
    const appointmentForm = document.getElementById('appointmentForm');
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', handleAppointmentSubmit);
    }
    
    // PHQ-9 Form
    const phq9Form = document.getElementById('phq9Form');
    if (phq9Form) {
        phq9Form.addEventListener('submit', handlePHQ9Submit);
    }
    
    // GAD-7 Form
    const gad7Form = document.getElementById('gad7Form');
    if (gad7Form) {
        gad7Form.addEventListener('submit', handleGAD7Submit);
    }
    
    // Forum Post Form
    const forumPostForm = document.getElementById('forumPostForm');
    if (forumPostForm) {
        forumPostForm.addEventListener('submit', handleForumPostSubmit);
    }
}

// Appointment Booking
async function handleAppointmentSubmit(e) {
    e.preventDefault();
    
    const counselor = document.getElementById('counselor').value;
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;
    
    try {
        const response = await fetch(`${API_URL}/appointments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId: currentUser.id,
                counselorName: counselor,
                date: date,
                time: time
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Appointment booked successfully!');
            document.getElementById('appointmentForm').reset();
            loadAppointments();
        }
    } catch (error) {
        console.error('Appointment booking error:', error);
        alert('Failed to book appointment. Please try again.');
    }
}

// Load Appointments
async function loadAppointments() {
    try {
        const response = await fetch(`${API_URL}/appointments/${currentUser.id}`);
        const appointments = await response.json();
        
        const container = document.getElementById('appointmentsContainer');
        if (appointments.length === 0) {
            container.innerHTML = '<p>No appointments scheduled.</p>';
        } else {
            container.innerHTML = appointments.map(apt => `
                <div class="appointment-card">
                    <strong>${apt.counselor_name}</strong><br>
                    Date: ${apt.date}<br>
                    Time: ${apt.time}<br>
                    Status: ${apt.status}
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading appointments:', error);
    }
}

// Assessment Functions
function showAssessment(type) {
    document.getElementById('phq9').style.display = type === 'phq9' ? 'block' : 'none';
    document.getElementById('gad7').style.display = type === 'gad7' ? 'block' : 'none';
    document.getElementById('assessmentResult').style.display = 'none';
}

async function handlePHQ9Submit(e) {
    e.preventDefault();
    
    const answers = [];
    for (let i = 1; i <= 9; i++) {
        const value = document.querySelector(`input[name="q${i}"]:checked`);
        if (!value) {
            alert('Please answer all questions');
            return;
        }
        answers.push(parseInt(value.value));
    }
    
    try {
        const response = await fetch(`${API_URL}/assessment/phq9`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId: currentUser.id,
                answers: answers
            })
        });
        
        const data = await response.json();
        displayAssessmentResult(data);
    } catch (error) {
        console.error('Assessment error:', error);
        alert('Failed to submit assessment. Please try again.');
    }
}

async function handleGAD7Submit(e) {
    e.preventDefault();
    
    const answers = [];
    for (let i = 1; i <= 7; i++) {
        const value = document.querySelector(`input[name="g${i}"]:checked`);
        if (!value) {
            alert('Please answer all questions');
            return;
        }
        answers.push(parseInt(value.value));
    }
    
    try {
        const response = await fetch(`${API_URL}/assessment/gad7`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId: currentUser.id,
                answers: answers
            })
        });
        
        const data = await response.json();
        displayAssessmentResult(data);
    } catch (error) {
        console.error('Assessment error:', error);
        alert('Failed to submit assessment. Please try again.');
    }
}

function displayAssessmentResult(result) {
    const resultDiv = document.getElementById('assessmentResult');
    const contentDiv = document.getElementById('resultContent');
    
    let severityColor = '#4caf50';
    if (result.severity === 'Moderate') severityColor = '#ff9800';
    if (result.severity === 'Moderately Severe' || result.severity === 'Severe') severityColor = '#f44336';
    
    contentDiv.innerHTML = `
        <p><strong>Score:</strong> ${result.score}</p>
        <p><strong>Severity:</strong> <span style="color: ${severityColor}">${result.severity}</span></p>
        <p><strong>Recommendation:</strong> ${result.recommendation}</p>
        <button onclick="showSection('appointments')" class="btn btn-primary">Book Appointment</button>
    `;
    
    resultDiv.style.display = 'block';
    document.getElementById('phq9').style.display = 'none';
    document.getElementById('gad7').style.display = 'none';
}

// Resources
async function loadResources() {
    try {
        const response = await fetch(`${API_URL}/resources`);
        const resources = await response.json();
        
        // Videos - open in the media modal
        const videoList = document.getElementById('videoResources');
        if (videoList && resources.videos) {
            videoList.innerHTML = resources.videos.map(video => 
                `<li><button class="resource-play-btn" onclick="playMedia('${escapeForJs(video.title)}', '${video.type || 'youtube'}', '${video.url}')">${video.title}</button></li>`
            ).join('');
        }
        
        // Guides - these are articles, keep as normal external links
        const guideList = document.getElementById('guideResources');
        if (guideList && resources.guides) {
            guideList.innerHTML = resources.guides.map(guide => 
                `<li><a href="${guide.url}" target="_blank" rel="noopener">${guide.title}</a></li>`
            ).join('');
        }
        
        // Audio - open in the media modal
        const audioList = document.getElementById('audioResources');
        if (audioList && resources.audio) {
            audioList.innerHTML = resources.audio.map(audio => 
                `<li><button class="resource-play-btn" onclick="playMedia('${escapeForJs(audio.title)}', '${audio.type || 'youtube'}', '${audio.url}')">${audio.title}</button></li>`
            ).join('');
        }
        
        // Helplines
        const helplineList = document.getElementById('helplineResources');
        if (helplineList && resources.helplines) {
            helplineList.innerHTML = resources.helplines.map(helpline => 
                `<li><strong>${helpline.name}</strong>: ${helpline.number} (${helpline.available})</li>`
            ).join('');
        }
    } catch (error) {
        console.error('Error loading resources:', error);
    }
}

// Escapes single quotes/backslashes so titles can be safely embedded in onclick="..."
function escapeForJs(str) {
    return String(str).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

// Media Modal Player
function playMedia(title, type, src) {
    document.getElementById('modalTitle').textContent = title;
    const content = document.getElementById('modalContent');

    if (type === 'audio') {
        content.innerHTML = `<audio controls autoplay src="${src}"></audio>`;
    } else if (type === 'video') {
        content.innerHTML = `<video controls autoplay src="${src}"></video>`;
    } else if (type === 'youtube') {
        content.innerHTML = `<iframe width="100%" height="270" src="${src}?autoplay=1" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    }

    document.getElementById('mediaModal').style.display = 'flex';
}

function closeMedia() {
    document.getElementById('mediaModal').style.display = 'none';
    document.getElementById('modalContent').innerHTML = ''; // stop playback
}

// Forum Functions
function showNewPostForm() {
    document.getElementById('newPostForm').style.display = 'block';
}

function hideNewPostForm() {
    document.getElementById('newPostForm').style.display = 'none';
    document.getElementById('forumPostForm').reset();
}

async function handleForumPostSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('postTitle').value;
    const content = document.getElementById('postContent').value;
    const isAnonymous = document.getElementById('postAnonymous').checked;
    
    try {
        const response = await fetch(`${API_URL}/forum/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId: currentUser.id,
                title: title,
                content: content,
                isAnonymous: isAnonymous
            })
        });
        
        if (response.ok) {
            hideNewPostForm();
            loadForumPosts();
        }
    } catch (error) {
        console.error('Error posting to forum:', error);
        alert('Failed to create post. Please try again.');
    }
}

async function loadForumPosts() {
    try {
        const response = await fetch(`${API_URL}/forum/posts`);
        const posts = await response.json();
        
        const container = document.getElementById('forumPosts');
        if (container) {
            if (posts.length === 0) {
                container.innerHTML = '<p>No posts yet. Be the first to share!</p>';
            } else {
                container.innerHTML = posts.map(post => `
                    <div class="forum-post">
                        <h4>${post.title}</h4>
                        <div class="post-meta">By ${post.author} • ${new Date(post.created_at).toLocaleDateString()}</div>
                        <p>${post.content}</p>
                    </div>
                `).join('');
            }
        }
    } catch (error) {
        console.error('Error loading forum posts:', error);
    }
}

// Admin Analytics
async function refreshAnalytics() {
    try {
        const response = await fetch(`${API_URL}/admin/analytics`);
        const analytics = await response.json();
        
        // Update stats
        document.getElementById('totalUsers').textContent = analytics.totalUsers || 0;
        document.getElementById('totalAppointments').textContent = analytics.totalAppointments || 0;
        document.getElementById('totalChats').textContent = analytics.totalChats || 0;
        document.getElementById('totalForumPosts').textContent = analytics.totalForumPosts || 0;
        
        // Update assessment stats
        const assessmentStats = document.getElementById('assessmentStats');
        if (analytics.assessments && analytics.assessments.length > 0) {
            assessmentStats.innerHTML = analytics.assessments.map(stat => `
                <div class="assessment-stat">
                    <span>${stat.assessment_type} - ${stat.severity}</span>
                    <span>${stat.count} students</span>
                </div>
            `).join('');
        } else {
            assessmentStats.innerHTML = '<p>No assessment data available yet.</p>';
        }
    } catch (error) {
        console.error('Error loading analytics:', error);
        alert('Failed to load analytics. Please check server connection.');
    }
}