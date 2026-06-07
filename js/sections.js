/* ============================================
   SECTIONS MODULE - Renders all UI
   ============================================ */
let portfolioData = loadPortfolioData();

// Helper to refresh data from storage
function refreshPortfolioData() {
    portfolioData = loadPortfolioData();
}

// ========== STAT CARDS ==========
function createStatCard(label, value, icon) {
    return `
        <div class="stat-card">
            <i class="fas ${icon} stat-icon"></i>
            <div class="stat-number">${value}</div>
            <div class="stat-label">${label}</div>
        </div>
    `;
}

// ========== HOME SECTION ==========
function renderHomeSection() {
    const data = portfolioData;
    const totalSkills = data.skills.reduce((sum, cat) => sum + cat.items.length, 0);
    return `
        <div class="animate-slideUp">
            <div class="hero">
                <h1><i class="fas fa-laptop-code"></i> Welcome to My Portfolio</h1>
                <p>${data.title} | ${data.designation}</p>
                <div class="flex-center mt-2">
                    <button class="btn btn-primary btn-lg" onclick="navigateToSection('projects')"><i class="fas fa-briefcase"></i> View My Projects</button>
                    <button class="btn btn-outline btn-lg ml" onclick="downloadResume()"><i class="fas fa-download"></i> Download Resume</button>
                </div>
            </div>
            <div class="card mb-2">
                <div class="profile-card">
                    <div class="profile-image-wrapper">
                        <div class="profile-image">
                            <img src="${data.profileImage}" alt="${data.name}">
                        </div>
                    </div>
                    <div class="profile-content">
                        <h2>${data.name}</h2>
                        <div class="profile-designation">${data.designation}</div>
                        <p class="profile-objective">${data.objective}</p>
                        <div class="contact-info">
                            <div class="contact-item"><i class="fas fa-envelope"></i><span>${data.email}</span></div>
                            <div class="contact-item"><i class="fas fa-phone"></i><span>${data.phone}</span></div>
                            <div class="contact-item"><i class="fas fa-map-marker-alt"></i><span>${data.location}</span></div>
                        </div>
                        <div class="flex" style="margin-top:1.5rem">
                            <a href="${data.github}" target="_blank" class="btn btn-primary btn-sm"><i class="fab fa-github"></i> GitHub</a>
                            <a href="${data.linkedin}" target="_blank" class="btn btn-secondary btn-sm"><i class="fab fa-linkedin"></i> LinkedIn</a>
                            <a href="mailto:${data.email}" class="btn btn-success btn-sm"><i class="fas fa-envelope"></i> Email</a>
                        </div>
                    </div>
                </div>
            </div>
            <div class="grid-4 mb-2">
                ${createStatCard('Projects', data.projects.length, 'fa-briefcase')}
                ${createStatCard('Skills', totalSkills, 'fa-star')}
                ${createStatCard('Experience', 'Internship Ready', 'fa-rocket')}
                ${createStatCard('Achievements', data.achievements.length, 'fa-trophy')}
            </div>
        </div>
    `;
}

// ========== INTERNSHIP SECTION ==========
function renderInternshipSection() {
    const data = portfolioData;
    const internships = data.internships || [];
    if (internships.length === 0) {
        return `
            <div class="animate-slideUp">
                <div class="hero"><h1><i class="fas fa-briefcase"></i> Internship</h1><p>My professional experience</p></div>
                <div class="card text-center"><p>No internship entries yet. Add one from the admin panel.</p></div>
            </div>
        `;
    }
    return `
        <div class="animate-slideUp">
            <div class="hero"><h1><i class="fas fa-briefcase"></i> Internship Experience</h1><p>Where I've applied my skills</p></div>
            <div class="grid-2 stagger">
                ${internships.map(intern => `
                    <div class="card">
                        <h3 style="color:var(--primary);">${intern.title}</h3>
                        <p><strong>${intern.company}</strong> | ${intern.duration}</p>
                        <p class="text-muted">${intern.description}</p>
                        ${intern.responsibilities && intern.responsibilities.length ? `<ul>${intern.responsibilities.map(r => `<li>${r}</li>`).join('')}</ul>` : ''}
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// ========== ABOUT SECTION (with Languages) ==========
function renderAboutSection() {
    const data = portfolioData;
    return `
        <div class="animate-slideUp">
            <div class="hero"><h1><i class="fas fa-user"></i> About Me</h1><p>Get to know me better</p></div>
            <div class="card mb-2">
                <h2 class="card-title">My Story</h2>
                <p>${data.aboutStory || 'I am ' + data.name + ', a passionate Electronics and Communication Engineering student at NIT Calicut. My journey in technology has been driven by a deep interest in Artificial Intelligence, Machine Learning, and Embedded Systems.'}</p>
                <p>${data.aboutParagraph2 || 'Throughout my academic career, I have worked on multiple projects spanning machine learning applications, embedded systems design, and full-stack development. I believe in learning through hands-on experience and continuously pushing the boundaries of what I can achieve.'}</p>
                <p>${data.aboutParagraph3 || 'I am actively seeking internship opportunities where I can apply my technical skills and contribute to real-world challenges. Let\'s collaborate and build something amazing together!'}</p>
            </div>

            <!-- Languages Section -->
            <div class="card mb-2">
                <h2 class="card-title"><i class="fas fa-language"></i> Languages</h2>
                <div class="grid-2">
                    ${(data.languages || []).map(lang => `
                        <div style="padding:1.5rem; background:var(--bg-light); border-radius:var(--radius-md);">
                            <h4 style="margin-bottom:0.5rem;">${lang.language}</h4>
                            <p class="text-muted">${lang.proficiency}</p>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="card">
                <h2 class="card-title">Interests & Hobbies</h2>
                <div class="grid-3">
                    ${(data.interests || []).map(interest => {
                        let icon = 'star';
                        if (interest === 'Cricket') icon = 'cricket';
                        else if (interest === 'Badminton') icon = 'badminton';
                        else if (interest === 'Chess') icon = 'chess';
                        else if (interest === 'Listening to Music') icon = 'music';
                        else if (interest === 'Reading Books') icon = 'book';
                        else if (interest === 'AI & Machine Learning') icon = 'brain';
                        return `
                            <div style="padding:1.5rem; background:var(--bg-light); border-radius:var(--radius-md); text-align:center;">
                                <i class="fas fa-${icon}" style="font-size:2rem; color:var(--primary); margin-bottom:0.75rem;"></i>
                                <h4>${interest}</h4>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        </div>
    `;
}

// ========== PROJECTS SECTION ==========
function renderProjectsSection() {
    const data = portfolioData;
    return `
        <div class="animate-slideUp">
            <div class="hero"><h1><i class="fas fa-briefcase"></i> My Projects</h1><p>Showcasing my technical expertise and innovations</p></div>
            <div class="grid-2 stagger mb-2">
                ${data.projects.map(project => `
                    <div class="card" style="cursor:pointer;" onclick="showProjectDetails('${project.id}')">
                        <div style="height:200px; background:linear-gradient(135deg, var(--primary), var(--secondary)); border-radius:var(--radius-md); overflow:hidden; margin-bottom:1rem;"><img src="${project.image}" style="width:100%; height:100%; object-fit:cover;"></div>
                        <span class="badge badge-primary">${project.category}</span>
                        <h3 style="margin:1rem 0;">${project.title}</h3>
                        <p class="text-muted">${project.description}</p>
                        <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-bottom:1rem;">${project.technologies.map(t => `<span class="badge" style="background:rgba(124,58,237,0.15); color:var(--secondary);">${t}</span>`).join('')}</div>
                        <div class="flex">
                            ${project.liveUrl ? `<a href="${project.liveUrl}" target="_blank" class="btn btn-sm btn-primary">View Live</a>` : ''}
                            ${project.githubUrl ? `<a href="${project.githubUrl}" target="_blank" class="btn btn-sm btn-secondary">GitHub</a>` : ''}
                            <button class="btn btn-sm btn-info" onclick="event.stopPropagation(); showProjectDetails('${project.id}')">Details</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function showProjectDetails(projectId) {
    const project = portfolioData.projects.find(p => p.id == projectId);
    if (!project) return;
    const content = `
        <div><img src="${project.image}" style="width:100%; max-height:300px; object-fit:cover; border-radius:var(--radius-md); margin-bottom:1rem;">
        <h4>${project.title}</h4><p>${project.description}</p>
        <h5>Details:</h5><ul>${project.details.map(d => `<li>${d}</li>`).join('')}</ul>
        <h5>Technologies:</h5><div>${project.technologies.map(t => `<span class="badge badge-primary">${t}</span>`).join(' ')}</div>
        <div style="margin-top:1rem;">${project.liveUrl ? `<a href="${project.liveUrl}" target="_blank" class="btn btn-primary">Live</a> ` : ''}${project.githubUrl ? `<a href="${project.githubUrl}" target="_blank" class="btn btn-secondary">GitHub</a>` : ''}</div>
    `;
    showModal(project.title, content, [{id:'close', label:'Close', class:'btn btn-secondary'}]);
}

// ========== SKILLS SECTION ==========
function renderSkillsSection() {
    const data = portfolioData;
    return `
        <div class="animate-slideUp">
            <div class="hero"><h1><i class="fas fa-star"></i> My Skills</h1><p>Technical expertise and competencies</p></div>
            ${data.skills.map(sg => {
                let icon = 'code';
                if (sg.category === 'AI/ML') icon = 'brain';
                else if (sg.category === 'Embedded Systems') icon = 'microchip';
                else if (sg.category === 'Tools & Platforms') icon = 'wrench';
                else if (sg.category === 'Soft Skills') icon = 'handshake';
                return `
                    <div class="card mb-2">
                        <h2 class="card-title"><i class="fas fa-${icon}"></i> ${sg.category}</h2>
                        <div class="grid-3">${sg.items.map(skill => `<div style="padding:1rem; background:var(--bg-light); border-radius:var(--radius-md); border-left:4px solid var(--primary);"><h4>${skill}</h4></div>`).join('')}</div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// ========== EDUCATION SECTION ==========
function renderEducationSection() {
    const data = portfolioData;
    return `
        <div class="animate-slideUp">
            <div class="hero"><h1><i class="fas fa-graduation-cap"></i> Education</h1><p>My academic journey</p></div>
            <div class="grid-2 stagger">${data.education.map(edu => `
                <div class="card">
                    <div style="display:flex; justify-content:space-between;"><div><h3 style="color:var(--primary);">${edu.degree}</h3><p><strong>${edu.institution}</strong></p></div><span class="badge badge-primary">${edu.period}</span></div>
                    <div style="background:var(--bg-light); padding:1rem; border-radius:var(--radius-md); margin:1rem 0;">${edu.cgpa ? `<p><strong>CGPA:</strong> ${edu.cgpa}</p>` : edu.marks ? `<p><strong>Marks:</strong> ${edu.marks}</p>` : ''}${edu.semester ? `<p><strong>Status:</strong> ${edu.semester}</p>` : ''}</div>
                    ${edu.details.length ? `<ul>${edu.details.map(d => `<li>${d}</li>`).join('')}</ul>` : ''}
                </div>
            `).join('')}</div>
        </div>
    `;
}

// ========== ACHIEVEMENTS SECTION ==========
function renderAchievementsSection() {
    const data = portfolioData;
    return `
        <div class="animate-slideUp">
            <div class="hero"><h1><i class="fas fa-trophy"></i> Achievements & Activities</h1><p>Recognitions and milestones</p></div>
            <div class="grid-2 stagger">${(data.achievements || []).map((ach, idx) => `
                <div class="card" style="border-left:4px solid var(--success); position:relative;">
                    <div style="position:absolute; top:-15px; left:20px; width:30px; height:30px; background:var(--success); border-radius:50%; display:flex; align-items:center; justify-content:center; color:white; font-weight:700;">${idx+1}</div>
                    <h3 style="margin-top:1rem;"><i class="fas fa-star" style="color:var(--warning);"></i> ${ach.title}</h3>
                    <p class="text-muted">${ach.description}</p>
                </div>
            `).join('')}</div>
        </div>
    `;
}

// ========== CONTACT SECTION ==========
function renderContactSection() {
    const data = portfolioData;
    return `
        <div class="animate-slideUp">
            <div class="hero"><h1><i class="fas fa-envelope"></i> Get In Touch</h1><p>Let's connect</p></div>
            <div class="grid-2 mb-2">
                <div class="card">
                    <h2 class="card-title">Contact Information</h2>
                    <div><h4><i class="fas fa-envelope"></i> Email</h4><a href="mailto:${data.email}">${data.email}</a></div>
                    <div class="mt"><h4><i class="fas fa-phone"></i> Phone</h4><a href="tel:${data.phone}">${data.phone}</a></div>
                    <div class="mt"><h4><i class="fas fa-map-marker-alt"></i> Location</h4><p>${data.location}</p></div>
                    <div class="mt"><h4>Connect</h4>
                        <div class="social-links">
                            <a href="${data.github}" target="_blank"><i class="fab fa-github"></i></a>
                            <a href="${data.linkedin}" target="_blank"><i class="fab fa-linkedin"></i></a>
                            <a href="mailto:${data.email}"><i class="fas fa-envelope"></i></a>
                            <a href="${data.instagram || '#'}" target="_blank"><i class="fab fa-instagram"></i></a>
                            <a href="${data.twitter || '#'}" target="_blank"><i class="fab fa-x-twitter"></i></a>
                        </div>
                    </div>
                </div>
                <div class="card">
                    <h2 class="card-title">Send Me A Message</h2>
                    <form id="contactForm">
                        <div class="form-group"><label>Your Name</label><input type="text" id="contactName" required></div>
                        <div class="form-group"><label>Your Email</label><input type="email" id="contactEmail" required></div>
                        <div class="form-group"><label>Subject</label><input type="text" id="contactSubject" required></div>
                        <div class="form-group"><label>Message</label><textarea id="contactMessage" rows="4" required></textarea></div>
                        <button type="button" class="btn btn-primary btn-block" onclick="sendContactMessage()"><i class="fas fa-send"></i> Send Message</button>
                    </form>
                </div>
            </div>
        </div>
    `;
}

function sendContactMessage() {
    const name = document.getElementById('contactName')?.value;
    const email = document.getElementById('contactEmail')?.value;
    const subject = document.getElementById('contactSubject')?.value;
    const message = document.getElementById('contactMessage')?.value;
    if (!name || !email || !subject || !message) return showToast('❌ Fill all fields', 'error');
    if (!isValidEmail(email)) return showToast('❌ Invalid email', 'error');
    saveContactMessage(name, email, subject, message);
    showToast('✅ Message sent!', 'success');
    document.getElementById('contactForm').reset();
}

function downloadResume() {
    const data = portfolioData;
    const content = `UDAY KUMAR\n${data.title}\nEmail: ${data.email}\nPhone: ${data.phone}\n\nOBJECTIVE:\n${data.objective}\n\nPROJECTS:\n${data.projects.map(p => `- ${p.title}: ${p.description}`).join('\n')}\n\nSKILLS:\n${data.skills.map(s => `${s.category}: ${s.items.join(', ')}`).join('\n')}`;
    const blob = new Blob([content], {type: 'text/plain'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Uday_Kumar_Resume.txt';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('✅ Resume downloaded', 'success');
}