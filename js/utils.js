/* ============================================
   UTILITIES MODULE - Helpers & Utilities
   ============================================ */

// ============================================
// ID GENERATION
// ============================================
function generateId() {
    return '_' + Math.random().toString(36).substr(2, 9) + Date.now();
}

function generateCode(prefix = '') {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substr(2, 5).toUpperCase();
    return prefix + timestamp + random;
}

// ============================================
// DATE FUNCTIONS
// ============================================
function formatDate(date) {
    if (typeof date === 'string') {
        date = new Date(date);
    }
    if (isNaN(date.getTime())) {
        return 'Invalid Date';
    }
    return new Intl.DateTimeFormat('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
}

function formatDateOnly(date) {
    if (typeof date === 'string') {
        date = new Date(date);
    }
    if (isNaN(date.getTime())) {
        return 'Invalid Date';
    }
    return new Intl.DateTimeFormat('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(date);
}

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// ============================================
// NUMBER & CURRENCY FUNCTIONS
// ============================================
function formatNumber(num) {
    return new Intl.NumberFormat('en-IN').format(num);
}

function formatPercentage(numerator, denominator) {
    if (denominator === 0) return '0%';
    return ((numerator / denominator) * 100).toFixed(2) + '%';
}

function roundNumber(num, decimals = 2) {
    return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

// ============================================
// FILE FUNCTIONS
// ============================================
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return roundNumber(bytes / Math.pow(k, i), 2) + ' ' + sizes[i];
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

function downloadFile(content, filename, mimeType = 'text/plain') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// ============================================
// STRING FUNCTIONS
// ============================================
function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function capitalizeWords(str) {
    if (!str) return '';
    return str.split(' ').map(word => capitalize(word)).join(' ');
}

function truncate(str, length = 50) {
    if (!str) return '';
    if (str.length <= length) return str;
    return str.substr(0, length) + '...';
}

function stripHtml(html) {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.textContent || div.innerText || '';
}

// ============================================
// ARRAY FUNCTIONS
// ============================================
function countBy(arr, property, value) {
    if (!Array.isArray(arr)) return 0;
    return arr.filter(item => item[property] === value).length;
}

function sumBy(arr, property) {
    if (!Array.isArray(arr)) return 0;
    return arr.reduce((sum, item) => sum + (parseFloat(item[property]) || 0), 0);
}

function sortData(data, field, order = 'asc') {
    if (!Array.isArray(data)) return [];
    return [...data].sort((a, b) => {
        let aVal = a[field];
        let bVal = b[field];
        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }
        if (order === 'asc') {
            return aVal > bVal ? 1 : -1;
        } else {
            return aVal < bVal ? 1 : -1;
        }
    });
}

function filterData(data, filters) {
    if (!Array.isArray(data)) return [];
    return data.filter(item => {
        return Object.entries(filters).every(([key, value]) => {
            if (!value) return true;
            return String(item[key]).toLowerCase() === String(value).toLowerCase();
        });
    });
}

function searchData(data, query, fields = []) {
    if (!Array.isArray(data)) return [];
    if (!query) return data;
    const lower = query.toLowerCase();
    return data.filter(item =>
        fields.some(field =>
            String(item[field] || '').toLowerCase().includes(lower)
        )
    );
}

// ============================================
// VALIDATION FUNCTIONS
// ============================================
function isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function isValidPhone(phone) {
    const regex = /^[\d\s\-\+\(\)]{10,}$/;
    return regex.test(phone);
}

function isValidUrl(url) {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
}

function isEmpty(value) {
    return value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0);
}

function isNotEmpty(value) {
    return !isEmpty(value);
}

// ============================================
// PERFORMANCE FUNCTIONS
// ============================================
function debounce(func, delay = 300) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

function throttle(func, limit = 300) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ============================================
// RANDOM FUNCTIONS
// ============================================
function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    return arr[Math.floor(Math.random() * arr.length)];
}

// ============================================
// BROWSER UTILITIES
// ============================================
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('✅ Copied to clipboard', 'success');
    }).catch(() => {
        showToast('❌ Failed to copy', 'error');
    });
}

function openInNewTab(url) {
    window.open(url, '_blank');
}