/* ============================================
   APP INITIALIZATION
   ============================================ */
function initApp() {
    loadThemeFromStorage();
    initNavigation();
    initAdminPanel();
    setupKeyboardShortcuts();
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

document.addEventListener('DOMContentLoaded', initApp);