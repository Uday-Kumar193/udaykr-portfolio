/* ============================================
   STORAGE MODULE - Fully Functional
   ============================================ */
const STORAGE_KEYS = {
    PORTFOLIO_DATA: 'portfolioData',
    CONTACT_MESSAGES: 'contactMessages',
    PORTFOLIO_THEME: 'portfolioTheme',
    ADMIN_SESSION: 'adminLoggedIn',
    ADMIN_PASSWORD: 'adminPassword'
};

// Default portfolio data (used when first load or reset)
function getDefaultPortfolioData() {
    return {
        name: 'Uday Kumar',
        title: 'Electronics & Communication Engineer',
        designation: 'AI/ML & Embedded Systems Enthusiast',
        email: 'uday152465@gmail.com',
        phone: '+91 8434152465',
        location: 'Kozhicode, Kerala',
        github: 'https://github.com/Uday-Kumar193',
        linkedin: 'https://www.linkedin.com/in/uday-kumar-2ba366291',
        instagram: 'https://instagram.com/udaykr.12',
        twitter: 'https://x.com/UdayKumar960175',
        profileImage: 'https://via.placeholder.com/280x350/1e40af/ffffff?text=Your+Photo',
        objective: 'Electronics and Communication Engineering undergraduate at NIT Calicut with a strong foundation in Data Science, Machine Learning, and AI. Actively seeking an internship to leverage programming, statistical analysis, and model-building skills in solving real-world and data-centric challenges.',
        projects: [
            {
                id: 'proj1',
                title: 'SMS / Email Spam Classifier',
                description: 'Machine Learning-based spam classification system using NLP',
                category: 'Machine Learning',
                technologies: ['Python', 'NLP', 'Scikit-learn', 'Streamlit'],
                details: ['Built an NLP-based spam classification system', 'Developed a Streamlit web application', 'Deployed live application'],
                liveUrl: 'https://spam-classifier-hish-onrender.com',
                githubUrl: 'https://github.com/Uday-Kumar193/sms-spam-classifier',
                image: 'https://via.placeholder.com/300x200/1e40af/ffffff?text=Spam+Classifier'
            },
            {
                id: 'proj2',
                title: 'Movie Recommender System',
                description: 'Content-based movie recommendation using similarity metrics',
                category: 'Machine Learning',
                technologies: ['Python', 'Pandas', 'Scikit-learn', 'Streamlit'],
                details: ['Developed a content-based movie recommendation system', 'Implemented data preprocessing', 'Built interactive web interface'],
                liveUrl: 'https://movies-recommender-system-khdf.onrender.com',
                githubUrl: 'https://github.com/Uday-Kumar193/movies-recommender-system',
                image: 'https://via.placeholder.com/300x200/7c3aed/ffffff?text=Movie+Recommender'
            }
        ],
        skills: [
            { category: 'Programming', items: ['C', 'C++', 'Python', 'JavaScript', 'Verilog HDL'] },
            { category: 'AI/ML', items: ['Machine Learning', 'Deep Learning', 'NLP', 'Data Science', 'TensorFlow', 'Scikit-learn'] },
            { category: 'Embedded Systems', items: ['Arduino', 'Embedded Systems', 'Microcontrollers', 'IoT'] },
            { category: 'Tools & Platforms', items: ['Git/GitHub', 'Streamlit', 'Jupyter Notebook', 'VS Code', 'MATLAB'] },
            { category: 'Soft Skills', items: ['Leadership', 'Problem Solving', 'Communication', 'Team Collaboration'] }
        ],
        education: [
            { degree: 'B.Tech Electronics and Communication', institution: 'MIT Calicut', period: '2023 - Present', cgpa: '5.89 / 10', semester: '3rd year, 5th semester', details: [] },
            { degree: 'Higher Secondary (12th)', institution: 'JNV Kottayam, Kerala', period: '2021 - 2023', marks: '80.4%', details: [] },
            { degree: 'High School (10th)', institution: 'JNV Gaya-2, Bihar', period: '2020 - 2021', marks: '86.4%', details: [] }
        ],
        achievements: [
            { title: 'JEE Mains Qualifier', description: 'Qualified JEE Mains & Advanced examinations' },
            { title: 'JNV Scholar', description: 'Selected among top 40 students at Jawahar Navodaya Vidyalaya' },
            { title: 'Dakshana Foundation Scholar', description: 'Selected among top 600 students nationwide for JEE preparation' },
            { title: 'Active Volunteer', description: 'Dakshana Foundation volunteer contributing to JEE/NEET mentorship programs' }
        ],
        languages: [
            { language: 'English', proficiency: 'Professional Proficiency' },
            { language: 'Hindi', proficiency: 'Professional Proficiency' }
        ],
        interests: ['Cricket', 'Badminton', 'Chess', 'Listening to Music', 'Reading Books', 'AI & Machine Learning'],
        internships: []   // <-- ADDED: stores internship entries
    };
}

function loadPortfolioData() {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.PORTFOLIO_DATA);
        return data ? JSON.parse(data) : getDefaultPortfolioData();
    } catch (error) {
        console.error('Error loading portfolio data:', error);
        return getDefaultPortfolioData();
    }
}

function savePortfolioData(data) {
    try {
        localStorage.setItem(STORAGE_KEYS.PORTFOLIO_DATA, JSON.stringify(data));
        // Refresh the global portfolioData in sections.js
        if (typeof refreshPortfolioData === 'function') {
            refreshPortfolioData();
        }
        // Refresh the current section on the frontend
        if (typeof currentSection !== 'undefined' && currentSection && typeof navigateToSection === 'function') {
            navigateToSection(currentSection);
        }
        // Update footer contact info (if function exists)
        if (typeof updateFooter === 'function') {
            updateFooter();
        }
        return true;
    } catch (error) {
        console.error('Error saving portfolio data:', error);
        return false;
    }
}

// Contact messages
function saveContactMessage(name, email, subject, message) {
    const messages = loadContactMessages();
    messages.push({
        id: generateId(),
        name, email, subject, message,
        date: new Date().toISOString()
    });
    localStorage.setItem(STORAGE_KEYS.CONTACT_MESSAGES, JSON.stringify(messages));
}

function loadContactMessages() {
    try {
        const msgs = localStorage.getItem(STORAGE_KEYS.CONTACT_MESSAGES);
        return msgs ? JSON.parse(msgs) : [];
    } catch { return []; }
}

function deleteContactMessage(id) {
    let messages = loadContactMessages();
    messages = messages.filter(m => m.id !== id);
    localStorage.setItem(STORAGE_KEYS.CONTACT_MESSAGES, JSON.stringify(messages));
}

// Theme
function saveTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.PORTFOLIO_THEME, theme);
}

function loadTheme() {
    return localStorage.getItem(STORAGE_KEYS.PORTFOLIO_THEME) || 'light';
}

// Admin session
function setAdminSession() {
    sessionStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, 'true');
}

function isAdminLoggedIn() {
    return sessionStorage.getItem(STORAGE_KEYS.ADMIN_SESSION) === 'true';
}

function clearAdminSession() {
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
}