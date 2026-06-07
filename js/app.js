/* ============================================
   APP INITIALIZATION
   ============================================ */
function initApp() {
    loadThemeFromStorage();
    initNavigation();
    initAdminPanel();
    setupKeyboardShortcuts();
    updateFooter();  // <-- must be present
    showToast('Welcome! Use ⚙️ for admin', 'info', 3000);
}

function loadThemeFromStorage() {
    const theme = loadTheme();
    if (theme === 'dark') document.body.classList.add('dark-mode');
    else document.body.classList.remove('dark-mode');
    const btn = document.getElementById('themeToggle');
    if (btn) btn.innerHTML = `<i class="fas fa-${theme === 'dark' ? 'sun' : 'moon'}"></i>`;
}

function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.altKey && e.key === 'a') { e.preventDefault(); openAdminPanel(); }
        if (e.key === 'Escape') closeAdminPanel();
    });
}

// New function: updates footer contact info from localStorage
function updateFooter() {
    const data = loadPortfolioData();
    const contactDiv = document.getElementById('footerContactInfo');
    if (contactDiv) {
        contactDiv.innerHTML = `
            <h4>Connect With Me</h4>
            <p><i class="fas fa-envelope"></i> ${data.email}</p>
            <p><i class="fas fa-phone"></i> ${data.phone}</p>
            <p><i class="fas fa-map-marker-alt"></i> ${data.location}</p>
        `;
    }
    const emailLink = document.getElementById('footerEmailLink');
    if (emailLink) emailLink.href = `mailto:${data.email}`;
    const twitterLink = document.getElementById('footerTwitterLink');
    if (twitterLink) twitterLink.href = data.twitter || '#';
    const instagramLink = document.getElementById('footerInstagramLink');
    if (instagramLink) instagramLink.href = data.instagram || '#';
}

document.addEventListener('DOMContentLoaded', initApp);