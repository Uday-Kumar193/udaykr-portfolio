/* ============================================
   NAVIGATION MODULE
   ============================================ */
let currentSection = 'home';

function initNavigation() {
    document.querySelectorAll('[data-section]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            navigateToSection(section);
        });
    });
    const mobileBtn = document.getElementById('mobileMenuToggle');
    const navMenu = document.querySelector('.nav-menu');
    if (mobileBtn && navMenu) {
        mobileBtn.addEventListener('click', () => navMenu.classList.toggle('show'));
        navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navMenu.classList.remove('show')));
    }
    document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);
    navigateToSection('home');
}

function navigateToSection(section) {
    currentSection = section;
    scrollToTop();
    document.querySelectorAll('[data-section]').forEach(link => {
        link.classList.toggle('active', link.getAttribute('data-section') === section);
    });
    const root = document.getElementById('root');
    root.style.opacity = '0';
    setTimeout(() => {
        root.innerHTML = '';
        switch(section) {
            case 'home': root.innerHTML = renderHomeSection(); break;
            case 'about': root.innerHTML = renderAboutSection(); break;
            case 'projects': root.innerHTML = renderProjectsSection(); break;
            case 'skills': root.innerHTML = renderSkillsSection(); break;
            case 'education': root.innerHTML = renderEducationSection(); break;
            case 'achievements': root.innerHTML = renderAchievementsSection(); break;
            case 'internship': root.innerHTML = renderInternshipSection(); break;
            case 'contact': root.innerHTML = renderContactSection(); break;
        }
        root.style.opacity = '1';
    }, 100);
}

function toggleTheme() {
    const body = document.body;
    if (body.classList.contains('dark-mode')) {
        body.classList.remove('dark-mode');
        saveTheme('light');
        showToast('Light Mode', 'info');
    } else {
        body.classList.add('dark-mode');
        saveTheme('dark');
        showToast('Dark Mode', 'info');
    }
    const btn = document.getElementById('themeToggle');
    if (btn) btn.innerHTML = `<i class="fas fa-${body.classList.contains('dark-mode') ? 'sun' : 'moon'}"></i>`;
}

function scrollToTop() { window.scrollTo({top:0, behavior:'smooth'}); }