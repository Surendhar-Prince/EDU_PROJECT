/**
 * Shared initialization script
 * Can be included in pages that need common setup
 */

import { getCurrentUser, requireAuth } from './auth.js';

/**
 * Initialize page with authentication check
 * @param {boolean} requireAuth - Whether to require authentication
 * @param {string} requiredRole - Required role (optional)
 */
export async function initPage(requireAuth = true, requiredRole = null) {
    if (requireAuth) {
        const user = await getCurrentUser();
        if (!user) {
            window.location.href = '/login.html';
            return null;
        }
        
        if (requiredRole && user.role !== requiredRole) {
            // Redirect to appropriate dashboard
            const roleMap = {
                'STUDENT': '/student/dashboard.html',
                'STAFF': '/staff/dashboard.html',
                'HOD': '/hod/console.html'
            };
            window.location.href = roleMap[user.role] || '/index.html';
            return null;
        }
        
        return user;
    }
    
    return null;
}

/**
 * Get URL parameter
 */
export function getUrlParam(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

/**
 * Show loading state
 */
export function showLoading(elementId, text = 'Loading...') {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = `<div class="p-6 text-center text-[var(--foreground-muted)]">${text}</div>`;
    }
}

/**
 * Show error message
 */
export function showError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = `
            <div class="p-4 bg-[var(--destructive)]/10 text-[var(--destructive)] rounded-lg">
                <div class="flex items-center gap-2">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    ${message}
                </div>
            </div>
        `;
    }
}

/**
 * Show success message
 */
export function showSuccess(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = `
            <div class="p-4 bg-[var(--success)]/10 text-[var(--success)] rounded-lg">
                <div class="flex items-center gap-2">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    ${message}
                </div>
            </div>
        `;
    }
}

/**
 * Format date for display
 */
export function formatDate(dateString) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    }).format(date);
}

/**
 * Debounce function
 */
export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

