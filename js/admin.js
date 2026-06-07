/* ============================================
   ADMIN PANEL - Complete with Internship Management
   ============================================ */
let currentAdminTab = 'profile';

function initAdminPanel() {
    document.getElementById('adminToggle')?.addEventListener('click', openAdminPanel);
    document.getElementById('adminClose')?.addEventListener('click', closeAdminPanel);
    document.getElementById('adminOverlay')?.addEventListener('click', closeAdminPanel);
    if (!isAdminLoggedIn()) showAdminLoginForm();
    else loadAdminContent('profile');
}

function openAdminPanel() {
    document.getElementById('adminPanel').classList.add('show');
    document.getElementById('adminOverlay').classList.add('show');
    if (!isAdminLoggedIn()) showAdminLoginForm();
}

function closeAdminPanel() {
    document.getElementById('adminPanel').classList.remove('show');
    document.getElementById('adminOverlay').classList.remove('show');
}

function showAdminLoginForm() {
    const adminContent = document.getElementById('adminContent');
    adminContent.innerHTML = `
        <div style="padding:2rem; text-align:center;">
            <div style="font-size:3rem; color:var(--primary);"><i class="fas fa-lock"></i></div>
            <h3>Admin Authentication</h3>
            <form id="adminLoginForm" onsubmit="event.preventDefault(); authenticateAdmin();">
                <div class="admin-form-group"><label>Password</label><input type="password" id="adminPassword" autofocus></div>
                <button type="submit" class="btn btn-primary btn-block">Login</button>
            </form>
            <p style="margin-top:1rem;">Demo: admin@123</p>
        </div>
    `;
}

function authenticateAdmin() {
    const pwd = document.getElementById('adminPassword').value;
    const saved = localStorage.getItem('adminPassword') || 'admin@123';
    if (pwd === saved) {
        setAdminSession();
        showToast('✅ Admin logged in', 'success');
        loadAdminContent('profile');
    } else {
        showToast('❌ Wrong password', 'error');
        document.getElementById('adminPassword').value = '';
    }
}

function switchAdminTab(tab) {
    currentAdminTab = tab;
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
    });
    loadAdminContent(tab);
}

function loadAdminContent(tab) {
    const container = document.getElementById('adminContent');
    switch(tab) {
        case 'profile': container.innerHTML = renderAdminProfile(); setupProfileImageUpload(); break;
        case 'about': container.innerHTML = renderAdminAbout(); break;
        case 'projects': container.innerHTML = renderAdminProjects(); break;
        case 'skills': container.innerHTML = renderAdminSkills(); break;
        case 'education': container.innerHTML = renderAdminEducation(); break;
        case 'achievements': container.innerHTML = renderAdminAchievements(); break;
        case 'internship': container.innerHTML = renderAdminInternship(); break;
        case 'messages': container.innerHTML = renderAdminMessages(); break;
        case 'settings': container.innerHTML = renderAdminSettings(); break;
    }
}

// ========== PROFILE ==========
function renderAdminProfile() {
    const data = loadPortfolioData();
    return `
        <h3><i class="fas fa-user"></i> Profile Management</h3>
        <div class="admin-form-group">
            <label>Profile Picture</label>
            <div class="admin-image-upload" id="profileImageUpload">
                ${data.profileImage ? `<img src="${data.profileImage}" class="admin-image-preview"><p>Click to change</p>` : `<i class="fas fa-cloud-upload-alt"></i><p>Click or drag</p>`}
                <input type="file" id="profileImageInput" accept="image/*" style="display:none">
            </div>
        </div>
        <form id="profileForm">
            <div class="admin-form-group"><label>Full Name</label><input type="text" id="profileName" value="${data.name}"></div>
            <div class="admin-form-group"><label>Title</label><input type="text" id="profileTitle" value="${data.title}"></div>
            <div class="admin-form-group"><label>Designation</label><input type="text" id="profileDesignation" value="${data.designation}"></div>
            <div class="admin-form-group"><label>Email</label><input type="email" id="profileEmail" value="${data.email}"></div>
            <div class="admin-form-group"><label>Phone</label><input type="tel" id="profilePhone" value="${data.phone}"></div>
            <div class="admin-form-group"><label>Location</label><input type="text" id="profileLocation" value="${data.location}"></div>
            <div class="admin-form-group"><label>GitHub</label><input type="url" id="profileGithub" value="${data.github}"></div>
            <div class="admin-form-group"><label>LinkedIn</label><input type="url" id="profileLinkedin" value="${data.linkedin}"></div>
            <div class="admin-form-group"><label>Instagram URL</label><input type="url" id="profileInstagram" value="${data.instagram || ''}"></div>
            <div class="admin-form-group"><label>Twitter/X URL</label><input type="url" id="profileTwitter" value="${data.twitter || ''}"></div>
            <div class="admin-form-group"><label>Objective</label><textarea id="profileObjective">${data.objective}</textarea></div>
            <div class="admin-actions">
                <button type="button" class="admin-btn-small admin-btn-primary" onclick="saveAdminProfile()"><i class="fas fa-save"></i> Save</button>
                <button type="button" class="admin-btn-small admin-btn-secondary" onclick="resetAdminForm('profileForm')">Reset</button>
            </div>
        </form>
    `;
}

function setupProfileImageUpload() {
    const zone = document.getElementById('profileImageUpload');
    const input = document.getElementById('profileImageInput');
    if (!zone) return;
    zone.onclick = () => input.click();
    zone.ondragover = (e) => { e.preventDefault(); zone.classList.add('dragover'); };
    zone.ondragleave = () => zone.classList.remove('dragover');
    zone.ondrop = async (e) => {
        e.preventDefault();
        zone.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file) await handleProfileImageUpload(file);
    };
    input.onchange = async (e) => {
        if (e.target.files[0]) await handleProfileImageUpload(e.target.files[0]);
    };
}

async function handleProfileImageUpload(file) {
    if (!file.type.startsWith('image/')) {
        showToast('Only image files are allowed', 'error');
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
        showToast('Image must be less than 5MB', 'error');
        return;
    }
    showLoader('Uploading image...');
    try {
        const base64 = await fileToBase64(file);
        const data = loadPortfolioData();
        data.profileImage = base64;
        savePortfolioData(data);
        hideLoader();
        showToast('Profile picture updated successfully!', 'success');
        loadAdminContent('profile');
    } catch (error) {
        hideLoader();
        console.error(error);
        showToast('Upload failed', 'error');
    }
}

function saveAdminProfile() {
    const data = loadPortfolioData();
    data.name = document.getElementById('profileName').value;
    data.title = document.getElementById('profileTitle').value;
    data.designation = document.getElementById('profileDesignation').value;
    data.email = document.getElementById('profileEmail').value;
    data.phone = document.getElementById('profilePhone').value;
    data.location = document.getElementById('profileLocation').value;
    data.github = document.getElementById('profileGithub').value;
    data.linkedin = document.getElementById('profileLinkedin').value;
    data.instagram = document.getElementById('profileInstagram').value;
    data.twitter = document.getElementById('profileTwitter').value;
    data.objective = document.getElementById('profileObjective').value;
    savePortfolioData(data);
    showToast('✅ Profile saved', 'success');
}

// ========== ABOUT (with Languages editing) ==========
function renderAdminAbout() {
    const data = loadPortfolioData();
    const languages = data.languages || [];
    let languagesHtml = '';
    languages.forEach((lang, idx) => {
        languagesHtml += `
            <div class="language-item" data-index="${idx}" style="display:flex; gap:0.5rem; margin-bottom:0.5rem; align-items:center;">
                <input type="text" placeholder="Language" value="${lang.language}" class="lang-name" style="flex:1;">
                <input type="text" placeholder="Proficiency" value="${lang.proficiency}" class="lang-prof" style="flex:1;">
                <button type="button" class="admin-btn-small admin-btn-danger" onclick="removeLanguageItem(${idx})"><i class="fas fa-trash"></i></button>
            </div>
        `;
    });
    return `
        <h3><i class="fas fa-user-circle"></i> About Page Content</h3>
        <form id="aboutForm">
            <div class="admin-form-group"><label>Story Paragraph 1</label><textarea id="aboutStory" rows="4">${data.aboutStory || ''}</textarea><small class="text-muted">First paragraph of your "My Story" section.</small></div>
            <div class="admin-form-group"><label>Story Paragraph 2</label><textarea id="aboutParagraph2" rows="4">${data.aboutParagraph2 || ''}</textarea></div>
            <div class="admin-form-group"><label>Story Paragraph 3</label><textarea id="aboutParagraph3" rows="4">${data.aboutParagraph3 || ''}</textarea></div>
            
            <div class="admin-form-group">
                <label>Languages</label>
                <div id="languagesContainer">
                    ${languagesHtml || '<p>No languages added yet.</p>'}
                </div>
                <button type="button" class="admin-btn-small admin-btn-primary mt" onclick="addLanguageField()"><i class="fas fa-plus"></i> Add Language</button>
            </div>

            <div class="admin-form-group"><label>Interests (one per line)</label><textarea id="aboutInterests" rows="5">${(data.interests || []).join('\n')}</textarea><small>Each interest on a new line.</small></div>
            <div class="admin-actions">
                <button type="button" class="admin-btn-small admin-btn-primary" onclick="saveAdminAbout()"><i class="fas fa-save"></i> Save About Page</button>
                <button type="button" class="admin-btn-small admin-btn-secondary" onclick="resetAdminForm('aboutForm')">Reset</button>
            </div>
        </form>
    `;
}

window.addLanguageField = function() {
    const container = document.getElementById('languagesContainer');
    if (!container) return;
    const newDiv = document.createElement('div');
    newDiv.className = 'language-item';
    newDiv.style.display = 'flex';
    newDiv.style.gap = '0.5rem';
    newDiv.style.marginBottom = '0.5rem';
    newDiv.style.alignItems = 'center';
    newDiv.innerHTML = `
        <input type="text" placeholder="Language" class="lang-name" style="flex:1;">
        <input type="text" placeholder="Proficiency" class="lang-prof" style="flex:1;">
        <button type="button" class="admin-btn-small admin-btn-danger" onclick="this.parentElement.remove()"><i class="fas fa-trash"></i></button>
    `;
    container.appendChild(newDiv);
};

window.removeLanguageItem = function(index) {
    const items = document.querySelectorAll('.language-item');
    if (items[index]) items[index].remove();
};

function saveAdminAbout() {
    const data = loadPortfolioData();
    data.aboutStory = document.getElementById('aboutStory').value;
    data.aboutParagraph2 = document.getElementById('aboutParagraph2').value;
    data.aboutParagraph3 = document.getElementById('aboutParagraph3').value;
    
    const langItems = document.querySelectorAll('.language-item');
    const languages = [];
    langItems.forEach(item => {
        const langName = item.querySelector('.lang-name')?.value.trim();
        const langProf = item.querySelector('.lang-prof')?.value.trim();
        if (langName && langProf) {
            languages.push({ language: langName, proficiency: langProf });
        }
    });
    data.languages = languages;
    
    const interestsText = document.getElementById('aboutInterests').value;
    data.interests = interestsText.split('\n').filter(line => line.trim().length > 0);
    savePortfolioData(data);
    showToast('✅ About page updated', 'success');
    loadAdminContent('about');
}

// ========== PROJECTS ==========
function renderAdminProjects() {
    const data = loadPortfolioData();
    return `
        <h3><i class="fas fa-briefcase"></i> Projects</h3>
        <button class="btn btn-primary btn-block" onclick="showAddProjectForm()"><i class="fas fa-plus"></i> Add Project</button>
        ${data.projects.length ? `
            <div class="admin-table-container"><table class="admin-table"><thead><tr><th>Title</th><th>Category</th><th>Actions</th></tr></thead><tbody>
            ${data.projects.map(p => `
                <tr><td>${truncate(p.title,30)}</td><td>${p.category}</td>
                <td><button class="admin-btn-small admin-btn-secondary" onclick="showEditProjectForm('${p.id}')"><i class="fas fa-edit"></i></button>
                <button class="admin-btn-small admin-btn-danger" onclick="deleteProject('${p.id}')"><i class="fas fa-trash"></i></button></td>
            </tr>
            `).join('')}
            </tbody></table></div>
        ` : '<p>No projects</p>'}
    `;
}

function showAddProjectForm() {
    showModal('Add Project', `
        <div class="admin-form-group"><label>Title</label><input id="projTitle"></div>
        <div class="admin-form-group"><label>Description</label><textarea id="projDesc"></textarea></div>
        <div class="admin-form-group"><label>Category</label><input id="projCat"></div>
        <div class="admin-form-group"><label>Technologies (comma)</label><input id="projTechs"></div>
        <div class="admin-form-group"><label>Details (one per line)</label><textarea id="projDetails" rows="3"></textarea></div>
        <div class="admin-form-group"><label>Live URL</label><input id="projLive"></div>
        <div class="admin-form-group"><label>GitHub URL</label><input id="projGit"></div>
        <div class="admin-form-group"><label>Image URL</label><input id="projImg" value="https://via.placeholder.com/300x200/1e40af/ffffff?text=Project"></div>
    `, [
        {id:'cancel', label:'Cancel', class:'btn btn-secondary'},
        {id:'save', label:'Add', class:'btn btn-primary', callback: () => {
            const data = loadPortfolioData();
            data.projects.push({
                id: generateId(),
                title: document.getElementById('projTitle').value,
                description: document.getElementById('projDesc').value,
                category: document.getElementById('projCat').value,
                technologies: document.getElementById('projTechs').value.split(',').map(s=>s.trim()),
                details: document.getElementById('projDetails').value.split('\n').filter(l=>l.trim()),
                liveUrl: document.getElementById('projLive').value,
                githubUrl: document.getElementById('projGit').value,
                image: document.getElementById('projImg').value
            });
            savePortfolioData(data);
            showToast('Project added', 'success');
            loadAdminContent('projects');
        }}
    ]);
}

function showEditProjectForm(id) {
    const data = loadPortfolioData();
    const project = data.projects.find(p => p.id === id);
    if (!project) return;
    showModal('Edit Project', `
        <div class="admin-form-group"><label>Title</label><input id="projTitle" value="${project.title}"></div>
        <div class="admin-form-group"><label>Description</label><textarea id="projDesc">${project.description}</textarea></div>
        <div class="admin-form-group"><label>Category</label><input id="projCat" value="${project.category}"></div>
        <div class="admin-form-group"><label>Technologies</label><input id="projTechs" value="${project.technologies.join(', ')}"></div>
        <div class="admin-form-group"><label>Details (one per line)</label><textarea id="projDetails" rows="3">${project.details.join('\n')}</textarea></div>
        <div class="admin-form-group"><label>Live URL</label><input id="projLive" value="${project.liveUrl || ''}"></div>
        <div class="admin-form-group"><label>GitHub URL</label><input id="projGit" value="${project.githubUrl || ''}"></div>
        <div class="admin-form-group"><label>Image URL</label><input id="projImg" value="${project.image}"></div>
    `, [
        {id:'cancel', label:'Cancel', class:'btn btn-secondary'},
        {id:'save', label:'Update', class:'btn btn-primary', callback: () => {
            project.title = document.getElementById('projTitle').value;
            project.description = document.getElementById('projDesc').value;
            project.category = document.getElementById('projCat').value;
            project.technologies = document.getElementById('projTechs').value.split(',').map(s=>s.trim());
            project.details = document.getElementById('projDetails').value.split('\n').filter(l=>l.trim());
            project.liveUrl = document.getElementById('projLive').value;
            project.githubUrl = document.getElementById('projGit').value;
            project.image = document.getElementById('projImg').value;
            savePortfolioData(data);
            showToast('Project updated', 'success');
            loadAdminContent('projects');
        }}
    ]);
}

function deleteProject(id) {
    confirmDialog('Delete project?', () => {
        const data = loadPortfolioData();
        data.projects = data.projects.filter(p => p.id !== id);
        savePortfolioData(data);
        showToast('Deleted', 'success');
        loadAdminContent('projects');
    });
}

// ========== SKILLS ==========
function renderAdminSkills() {
    const data = loadPortfolioData();
    return `
        <h3><i class="fas fa-star"></i> Skills</h3>
        <button class="btn btn-primary btn-block" onclick="showAddSkillForm()"><i class="fas fa-plus"></i> Add Skill Category</button>
        ${data.skills.map(s => `
            <div class="admin-card">
                <div><strong>${s.category}</strong> (${s.items.length} skills)</div>
                <div><button class="admin-btn-small admin-btn-secondary" onclick="showEditSkillForm('${s.category}')"><i class="fas fa-edit"></i></button>
                <button class="admin-btn-small admin-btn-danger" onclick="deleteSkillCategory('${s.category}')"><i class="fas fa-trash"></i></button></div>
            </div>
        `).join('')}
    `;
}

function showAddSkillForm() {
    showModal('Add Skill Category', `
        <div class="admin-form-group"><label>Category Name</label><input id="skillCat"></div>
        <div class="admin-form-group"><label>Skills (one per line)</label><textarea id="skillItems" rows="5"></textarea></div>
    `, [
        {id:'cancel', label:'Cancel', class:'btn btn-secondary'},
        {id:'save', label:'Add', class:'btn btn-primary', callback: () => {
            const data = loadPortfolioData();
            data.skills.push({
                category: document.getElementById('skillCat').value,
                items: document.getElementById('skillItems').value.split('\n').filter(l=>l.trim())
            });
            savePortfolioData(data);
            showToast('Skill category added', 'success');
            loadAdminContent('skills');
        }}
    ]);
}

function showEditSkillForm(category) {
    const data = loadPortfolioData();
    const skillGroup = data.skills.find(s => s.category === category);
    if (!skillGroup) return;
    showModal('Edit Skill Category', `
        <div class="admin-form-group"><label>Category Name</label><input id="skillCat" value="${skillGroup.category}"></div>
        <div class="admin-form-group"><label>Skills (one per line)</label><textarea id="skillItems" rows="5">${skillGroup.items.join('\n')}</textarea></div>
    `, [
        {id:'cancel', label:'Cancel', class:'btn btn-secondary'},
        {id:'save', label:'Update', class:'btn btn-primary', callback: () => {
            skillGroup.category = document.getElementById('skillCat').value;
            skillGroup.items = document.getElementById('skillItems').value.split('\n').filter(l=>l.trim());
            savePortfolioData(data);
            showToast('Skill category updated', 'success');
            loadAdminContent('skills');
        }}
    ]);
}

function deleteSkillCategory(category) {
    confirmDialog('Delete this skill category?', () => {
        const data = loadPortfolioData();
        data.skills = data.skills.filter(s => s.category !== category);
        savePortfolioData(data);
        showToast('Deleted', 'success');
        loadAdminContent('skills');
    });
}

// ========== EDUCATION ==========
function renderAdminEducation() {
    const data = loadPortfolioData();
    return `
        <h3><i class="fas fa-graduation-cap"></i> Education</h3>
        <button class="btn btn-primary btn-block" onclick="showAddEducationForm()"><i class="fas fa-plus"></i> Add Education</button>
        ${data.education.map((edu, idx) => `
            <div class="admin-card">
                <div><strong>${edu.degree}</strong><br>${edu.institution} (${edu.period})</div>
                <div><button class="admin-btn-small admin-btn-secondary" onclick="showEditEducationForm(${idx})"><i class="fas fa-edit"></i></button>
                <button class="admin-btn-small admin-btn-danger" onclick="deleteEducation(${idx})"><i class="fas fa-trash"></i></button></div>
            </div>
        `).join('')}
    `;
}

function showAddEducationForm() {
    showModal('Add Education', `
        <div class="admin-form-group"><label>Degree</label><input id="eduDegree"></div>
        <div class="admin-form-group"><label>Institution</label><input id="eduInst"></div>
        <div class="admin-form-group"><label>Period</label><input id="eduPeriod"></div>
        <div class="admin-form-group"><label>CGPA/Marks</label><input id="eduCgpa"></div>
    `, [
        {id:'cancel', label:'Cancel', class:'btn btn-secondary'},
        {id:'save', label:'Add', class:'btn btn-primary', callback: () => {
            const data = loadPortfolioData();
            data.education.push({
                degree: document.getElementById('eduDegree').value,
                institution: document.getElementById('eduInst').value,
                period: document.getElementById('eduPeriod').value,
                cgpa: document.getElementById('eduCgpa').value,
                details: []
            });
            savePortfolioData(data);
            showToast('Education added', 'success');
            loadAdminContent('education');
        }}
    ]);
}

function showEditEducationForm(index) {
    const data = loadPortfolioData();
    const edu = data.education[index];
    showModal('Edit Education', `
        <div class="admin-form-group"><label>Degree</label><input id="eduDegree" value="${edu.degree}"></div>
        <div class="admin-form-group"><label>Institution</label><input id="eduInst" value="${edu.institution}"></div>
        <div class="admin-form-group"><label>Period</label><input id="eduPeriod" value="${edu.period}"></div>
        <div class="admin-form-group"><label>CGPA/Marks</label><input id="eduCgpa" value="${edu.cgpa || edu.marks || ''}"></div>
    `, [
        {id:'cancel', label:'Cancel', class:'btn btn-secondary'},
        {id:'save', label:'Update', class:'btn btn-primary', callback: () => {
            edu.degree = document.getElementById('eduDegree').value;
            edu.institution = document.getElementById('eduInst').value;
            edu.period = document.getElementById('eduPeriod').value;
            if (edu.cgpa !== undefined) edu.cgpa = document.getElementById('eduCgpa').value;
            else edu.marks = document.getElementById('eduCgpa').value;
            savePortfolioData(data);
            showToast('Education updated', 'success');
            loadAdminContent('education');
        }}
    ]);
}

function deleteEducation(index) {
    confirmDialog('Delete this education record?', () => {
        const data = loadPortfolioData();
        data.education.splice(index, 1);
        savePortfolioData(data);
        showToast('Deleted', 'success');
        loadAdminContent('education');
    });
}

// ========== ACHIEVEMENTS ==========
function renderAdminAchievements() {
    const data = loadPortfolioData();
    return `
        <h3><i class="fas fa-trophy"></i> Achievements</h3>
        <button class="btn btn-primary btn-block" onclick="showAddAchievementForm()"><i class="fas fa-plus"></i> Add Achievement</button>
        ${(data.achievements || []).length ? `
            ${data.achievements.map((ach, idx) => `
                <div class="admin-card">
                    <div><strong>${ach.title}</strong><br>${truncate(ach.description,50)}</div>
                    <div><button class="admin-btn-small admin-btn-secondary" onclick="showEditAchievementForm(${idx})"><i class="fas fa-edit"></i></button>
                    <button class="admin-btn-small admin-btn-danger" onclick="deleteAchievement(${idx})"><i class="fas fa-trash"></i></button></div>
                </div>
            `).join('')}
        ` : '<p>No achievements yet. Add one!</p>'}
    `;
}

function showAddAchievementForm() {
    showModal('Add Achievement', `
        <div class="admin-form-group"><label>Title</label><input id="achTitle"></div>
        <div class="admin-form-group"><label>Description</label><textarea id="achDesc"></textarea></div>
    `, [
        {id:'cancel', label:'Cancel', class:'btn btn-secondary'},
        {id:'save', label:'Add', class:'btn btn-primary', callback: () => {
            const data = loadPortfolioData();
            if (!data.achievements) data.achievements = [];
            data.achievements.push({
                title: document.getElementById('achTitle').value,
                description: document.getElementById('achDesc').value
            });
            savePortfolioData(data);
            showToast('Achievement added', 'success');
            loadAdminContent('achievements');
        }}
    ]);
}

function showEditAchievementForm(index) {
    const data = loadPortfolioData();
    const ach = data.achievements[index];
    showModal('Edit Achievement', `
        <div class="admin-form-group"><label>Title</label><input id="achTitle" value="${ach.title}"></div>
        <div class="admin-form-group"><label>Description</label><textarea id="achDesc">${ach.description}</textarea></div>
    `, [
        {id:'cancel', label:'Cancel', class:'btn btn-secondary'},
        {id:'save', label:'Update', class:'btn btn-primary', callback: () => {
            ach.title = document.getElementById('achTitle').value;
            ach.description = document.getElementById('achDesc').value;
            savePortfolioData(data);
            showToast('Achievement updated', 'success');
            loadAdminContent('achievements');
        }}
    ]);
}

function deleteAchievement(index) {
    confirmDialog('Delete this achievement?', () => {
        const data = loadPortfolioData();
        data.achievements.splice(index, 1);
        savePortfolioData(data);
        showToast('Deleted', 'success');
        loadAdminContent('achievements');
    });
}

// ========== INTERNSHIP MANAGEMENT ==========
function renderAdminInternship() {
    const data = loadPortfolioData();
    const internships = data.internships || [];
    return `
        <h3><i class="fas fa-briefcase"></i> Internship Management</h3>
        <button class="btn btn-primary btn-block" onclick="showAddInternshipForm()"><i class="fas fa-plus"></i> Add Internship</button>
        ${internships.length ? `
            <div class="admin-table-container">
                <table class="admin-table">
                    <thead><tr><th>Title</th><th>Company</th><th>Duration</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${internships.map((intern, idx) => `
                            <tr>
                                <td>${intern.title}</td>
                                <td>${intern.company}</td>
                                <td>${intern.duration}</td>
                                <td>
                                    <button class="admin-btn-small admin-btn-secondary" onclick="showEditInternshipForm(${idx})"><i class="fas fa-edit"></i></button>
                                    <button class="admin-btn-small admin-btn-danger" onclick="deleteInternship(${idx})"><i class="fas fa-trash"></i></button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        ` : '<p>No internships added yet.</p>'}
    `;
}

function showAddInternshipForm() {
    showModal('Add Internship', `
        <div class="admin-form-group"><label>Title</label><input id="internTitle" placeholder="e.g., AI/ML Intern"></div>
        <div class="admin-form-group"><label>Company</label><input id="internCompany" placeholder="Company name"></div>
        <div class="admin-form-group"><label>Duration</label><input id="internDuration" placeholder="e.g., Summer 2025"></div>
        <div class="admin-form-group"><label>Description</label><textarea id="internDesc" rows="3" placeholder="Describe your role and achievements"></textarea></div>
        <div class="admin-form-group"><label>Responsibilities (one per line)</label><textarea id="internResp" rows="3" placeholder="e.g., Developed ML models\nAnalyzed data"></textarea></div>
    `, [
        {id:'cancel', label:'Cancel', class:'btn btn-secondary'},
        {id:'save', label:'Add', class:'btn btn-primary', callback: () => {
            const data = loadPortfolioData();
            if (!data.internships) data.internships = [];
            data.internships.push({
                id: generateId(),
                title: document.getElementById('internTitle').value,
                company: document.getElementById('internCompany').value,
                duration: document.getElementById('internDuration').value,
                description: document.getElementById('internDesc').value,
                responsibilities: document.getElementById('internResp').value.split('\n').filter(l=>l.trim())
            });
            savePortfolioData(data);
            showToast('Internship added', 'success');
            loadAdminContent('internship');
        }}
    ]);
}

function showEditInternshipForm(index) {
    const data = loadPortfolioData();
    const intern = data.internships[index];
    if (!intern) return;
    showModal('Edit Internship', `
        <div class="admin-form-group"><label>Title</label><input id="internTitle" value="${intern.title.replace(/"/g, '&quot;')}"></div>
        <div class="admin-form-group"><label>Company</label><input id="internCompany" value="${intern.company.replace(/"/g, '&quot;')}"></div>
        <div class="admin-form-group"><label>Duration</label><input id="internDuration" value="${intern.duration.replace(/"/g, '&quot;')}"></div>
        <div class="admin-form-group"><label>Description</label><textarea id="internDesc" rows="3">${intern.description}</textarea></div>
        <div class="admin-form-group"><label>Responsibilities (one per line)</label><textarea id="internResp" rows="3">${intern.responsibilities.join('\n')}</textarea></div>
    `, [
        {id:'cancel', label:'Cancel', class:'btn btn-secondary'},
        {id:'save', label:'Update', class:'btn btn-primary', callback: () => {
            intern.title = document.getElementById('internTitle').value;
            intern.company = document.getElementById('internCompany').value;
            intern.duration = document.getElementById('internDuration').value;
            intern.description = document.getElementById('internDesc').value;
            intern.responsibilities = document.getElementById('internResp').value.split('\n').filter(l=>l.trim());
            savePortfolioData(data);
            showToast('Internship updated', 'success');
            loadAdminContent('internship');
        }}
    ]);
}

function deleteInternship(index) {
    confirmDialog('Delete this internship entry?', () => {
        const data = loadPortfolioData();
        data.internships.splice(index, 1);
        savePortfolioData(data);
        showToast('Deleted', 'success');
        loadAdminContent('internship');
    });
}

// ========== MESSAGES ==========
function renderAdminMessages() {
    const msgs = loadContactMessages();
    return `
        <h3><i class="fas fa-envelope"></i> Contact Messages (${msgs.length})</h3>
        ${msgs.length ? `
            <button class="btn btn-secondary btn-block" onclick="exportMessagesCSV()">Export CSV</button>
            ${msgs.map(m => `
                <div class="admin-card">
                    <div><strong>${m.name}</strong> (${m.email})<br>${truncate(m.message,60)}</div>
                    <div><button class="admin-btn-small admin-btn-secondary" onclick="viewMessage('${m.id}')">View</button>
                    <button class="admin-btn-small admin-btn-danger" onclick="deleteMessage('${m.id}')">Delete</button></div>
                </div>
            `).join('')}
        ` : '<p>No messages</p>'}
    `;
}

function viewMessage(id) {
    const msg = loadContactMessages().find(m => m.id === id);
    if (!msg) return;
    showModal(`Message from ${msg.name}`, `
        <p><strong>Email:</strong> ${msg.email}</p>
        <p><strong>Subject:</strong> ${msg.subject}</p>
        <p><strong>Date:</strong> ${formatDate(msg.date)}</p>
        <hr><p>${msg.message}</p>
    `, [
        {id:'reply', label:'Reply', class:'btn btn-primary', callback: () => window.location.href = `mailto:${msg.email}`},
        {id:'close', label:'Close', class:'btn btn-secondary'}
    ]);
}

function deleteMessage(id) {
    confirmDialog('Delete this message?', () => {
        deleteContactMessage(id);
        showToast('Deleted', 'success');
        loadAdminContent('messages');
    });
}

function exportMessagesCSV() {
    const msgs = loadContactMessages();
    let csv = "Name,Email,Subject,Message,Date\n";
    msgs.forEach(m => {
        csv += `"${m.name}","${m.email}","${m.subject}","${m.message.replace(/"/g, '""')}","${m.date}"\n`;
    });
    const blob = new Blob([csv], {type: 'text/csv'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `messages_${getTodayDate()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('CSV exported', 'success');
}

// ========== SETTINGS ==========
function renderAdminSettings() {
    return `
        <h3><i class="fas fa-sliders-h"></i> Settings</h3>
        <div class="admin-form-group"><label>Change Admin Password</label><input type="password" id="newPwd" placeholder="New password"><input type="password" id="confirmPwd" placeholder="Confirm"><button class="btn btn-primary mt" onclick="changeAdminPassword()">Update</button></div>
        <hr>
        <button class="btn btn-secondary" onclick="downloadBackup()">Download Backup</button>
        <button class="btn btn-danger mt" onclick="resetAllData()">Reset All Data</button>
        <button class="btn btn-warning mt" onclick="logoutAdmin()">Logout</button>
    `;
}

function changeAdminPassword() {
    const pwd = document.getElementById('newPwd').value;
    const conf = document.getElementById('confirmPwd').value;
    if (pwd !== conf || pwd.length < 6) return showToast('Passwords do not match or too short', 'error');
    localStorage.setItem('adminPassword', pwd);
    showToast('Password changed', 'success');
}

function downloadBackup() {
    const data = loadPortfolioData();
    const backup = {timestamp: new Date().toISOString(), data};
    const blob = new Blob([JSON.stringify(backup,null,2)], {type:'application/json'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `portfolio_backup_${getTodayDate()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Backup downloaded', 'success');
}

function resetAllData() {
    confirmDialog('This will erase all data and restore defaults. Continue?', () => {
        localStorage.clear();
        localStorage.setItem('adminPassword', 'admin@123');
        location.reload();
    });
}

function logoutAdmin() {
    clearAdminSession();
    closeAdminPanel();
    showToast('Logged out', 'success');
    showAdminLoginForm();
}

function resetAdminForm(formId) {
    document.getElementById(formId)?.reset();
}