/* ============================================
   UI MODULE - Toast, Modals, Loader, Alerts
   ============================================ */

// ============================================
// TOAST NOTIFICATIONS
// ============================================
function showToast(message, type = 'info', duration = 3000) {
    let container = document.getElementById('toastContainer');
    if (!container) {
        // Create container if it doesn't exist
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    toast.innerHTML = `
        <i class="fas ${icons[type]} toast-icon"></i>
        <div class="toast-message">${message}</div>
    `;
    
    container.appendChild(toast);
    
    // Animate out
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            if (toast.parentNode) toast.remove();
        }, 300);
    }, duration);
}

// ============================================
// MODALS & DIALOGS
// ============================================
function showModal(title, content, actions = []) {
    // Remove any existing modal
    const existingModal = document.querySelector('.modal');
    if (existingModal) existingModal.remove();
    
    const modal = document.createElement('div');
    modal.className = 'modal show';
    
    const footer = actions.length > 0 ? `
        <div class="modal-footer">
            ${actions.map(a => `
                <button class="btn ${a.class || 'btn-secondary'}" data-action="${a.id}">
                    ${a.label}
                </button>
            `).join('')}
        </div>
    ` : '';
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2 class="modal-title">${title}</h2>
                <button class="modal-close" title="Close">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
            ${footer}
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close button
    const closeBtn = modal.querySelector('.modal-close');
    closeBtn.addEventListener('click', () => {
        modal.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => modal.remove(), 300);
    });
    
    // Click outside to close
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => modal.remove(), 300);
        }
    });
    
    // Action buttons
    actions.forEach(action => {
        const btn = modal.querySelector(`[data-action="${action.id}"]`);
        if (btn && action.callback) {
            btn.addEventListener('click', () => {
                if (action.callback) action.callback();
                modal.style.animation = 'fadeOut 0.3s ease-out';
                setTimeout(() => modal.remove(), 300);
            });
        }
    });
    
    return modal;
}

function confirmDialog(message, onConfirm, onCancel = null) {
    return showModal('Confirm Action', `
        <p style="font-size: 1.05rem; line-height: 1.6;">${message}</p>
    `, [
        { 
            id: 'cancel', 
            label: 'Cancel', 
            class: 'btn btn-secondary',
            callback: onCancel || (() => {})
        },
        { 
            id: 'confirm', 
            label: 'Confirm', 
            class: 'btn btn-primary',
            callback: onConfirm
        }
    ]);
}

function alertDialog(message, title = 'Alert') {
    return showModal(title, `
        <p style="font-size: 1.05rem; line-height: 1.6;">${message}</p>
    `, [
        { 
            id: 'ok', 
            label: 'OK', 
            class: 'btn btn-primary'
        }
    ]);
}

// ============================================
// LOADING & PROGRESS
// ============================================
function showLoader(message = 'Loading...') {
    // Remove existing loader if any
    hideLoader();
    
    const overlay = document.createElement('div');
    overlay.id = 'loader';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        backdrop-filter: blur(4px);
    `;
    
    overlay.innerHTML = `
        <div style="text-align: center;">
            <div class="spinner" style="margin-bottom: 1.5rem;"></div>
            <p style="color: white; font-size: 1.1rem; font-weight: 500;">${message}</p>
        </div>
    `;
    
    document.body.appendChild(overlay);
}

function hideLoader() {
    const loader = document.getElementById('loader');
    if (loader) {
        loader.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            if (loader.parentNode) loader.remove();
        }, 300);
    }
}

// ============================================
// FORM HELPERS
// ============================================
function createFormGroup(label, inputType = 'text', name = '', placeholder = '', required = false, value = '') {
    const id = 'form_' + name + '_' + Date.now();
    
    return `
        <div class="form-group">
            <label for="${id}">${label}</label>
            <input 
                type="${inputType}" 
                id="${id}" 
                name="${name}" 
                placeholder="${placeholder}"
                value="${escapeHtml(value)}"
                ${required ? 'required' : ''}
                class="form-input"
            >
        </div>
    `;
}

function getFormData(formId) {
    const form = document.getElementById(formId) || document.querySelector('form');
    if (!form) return {};
    
    const formData = new FormData(form);
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        if (data[key]) {
            if (Array.isArray(data[key])) {
                data[key].push(value);
            } else {
                data[key] = [data[key], value];
            }
        } else {
            data[key] = value;
        }
    }
    
    return data;
}

// Simple escape to prevent XSS
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// ============================================
// BADGES & TAGS
// ============================================
function createBadge(text, type = 'primary') {
    return `<span class="badge badge-${type}">${escapeHtml(text)}</span>`;
}

// ============================================
// PAGINATION
// ============================================
function createPagination(currentPage, totalPages, onPageChange) {
    if (totalPages <= 1) return '';
    
    let html = '<div class="pagination" style="text-align: center; margin-top: 2rem; display: flex; justify-content: center; gap: 0.5rem; flex-wrap: wrap;">';
    
    if (currentPage > 1) {
        html += `<button class="btn btn-sm" onclick="(${onPageChange})(1)">« First</button>`;
        html += `<button class="btn btn-sm" onclick="(${onPageChange})(${currentPage - 1})">‹ Prev</button>`;
    }
    
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
        if (i === currentPage) {
            html += `<button class="btn btn-sm btn-primary" disabled>${i}</button>`;
        } else {
            html += `<button class="btn btn-sm" onclick="(${onPageChange})(${i})">${i}</button>`;
        }
    }
    
    if (currentPage < totalPages) {
        html += `<button class="btn btn-sm" onclick="(${onPageChange})(${currentPage + 1})">Next ›</button>`;
        html += `<button class="btn btn-sm" onclick="(${onPageChange})(${totalPages})">Last »</button>`;
    }
    
    html += '</div>';
    
    return html;
}

// ============================================
// BREADCRUMBS
// ============================================
function createBreadcrumb(items) {
    return `
        <nav class="breadcrumb" style="margin-bottom: 1.5rem; font-size: 0.9rem;">
            ${items.map((item, idx) => `
                <span>
                    ${item.url ? `<a href="${item.url}" style="color: var(--primary); text-decoration: none;">${escapeHtml(item.label)}</a>` : escapeHtml(item.label)}
                    ${idx < items.length - 1 ? '<span style="margin: 0 0.5rem; color: var(--text-lighter);">/</span>' : ''}
                </span>
            `).join('')}
        </nav>
    `;
}

// ============================================
// SKELETON LOADERS
// ============================================
function createSkeleton(count = 3, type = 'card') {
    if (type === 'card') {
        return `
            <div class="grid-2">
                ${Array(count).fill(`
                    <div class="card" style="opacity: 0.6;">
                        <div class="spinner" style="margin: 2rem auto;"></div>
                        <div style="height: 20px; background: var(--border-color); margin-bottom: 1rem; border-radius: 0.375rem;"></div>
                        <div style="height: 20px; background: var(--border-color); width: 80%; border-radius: 0.375rem;"></div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    return '';
}

// ============================================
// ALERTS
// ============================================
function createAlert(message, type = 'info', title = '') {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    const bgColor = {
        success: 'rgba(22, 163, 74, 0.1)',
        error: 'rgba(220, 38, 38, 0.1)',
        warning: 'rgba(245, 158, 11, 0.1)',
        info: 'rgba(8, 145, 178, 0.1)'
    };
    
    return `
        <div class="alert alert-${type}" style="padding: 1.25rem 1.5rem; border-radius: var(--radius-md); margin-bottom: 1.5rem; border-left: 4px solid; display: flex; align-items: center; gap: 1rem; background: ${bgColor[type]};">
            <i class="fas ${icons[type]}" style="font-size: 1.5rem; flex-shrink: 0;"></i>
            <div>
                ${title ? `<strong>${escapeHtml(title)}</strong><br>` : ''}
                ${escapeHtml(message)}
            </div>
        </div>
    `;
}