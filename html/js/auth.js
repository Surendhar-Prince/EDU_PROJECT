/**
 * Authentication utilities
 * Handles session management and authentication state
 */

/**
 * Check if user is authenticated
 */
export function isAuthenticated() {
    return localStorage.getItem('authToken') !== null;
}

/**
 * Get current user from session
 */
export async function getCurrentUser() {
    try {
        // In real app: const res = await fetch('/api/auth/session');
        // return await res.json();
        
        // Mock implementation
        const token = localStorage.getItem('authToken');
        if (!token) return null;
        
        // Decode token or fetch user data
        const userData = localStorage.getItem('userData');
        return userData ? JSON.parse(userData) : null;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

/**
 * Store authentication data
 */
export function setAuthData(token, user) {
    localStorage.setItem('authToken', token);
    localStorage.setItem('userData', JSON.stringify(user));
}

/**
 * Clear authentication data
 */
export function clearAuthData() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
}

/**
 * Require authentication - redirect to login if not authenticated
 */
export function requireAuth() {
    if (!isAuthenticated()) {
        window.location.href = '/login.html';
        return false;
    }
    return true;
}

/**
 * Require specific role - redirect if user doesn't have required role
 */
export async function requireRole(requiredRole) {
    if (!requireAuth()) return false;
    
    const user = await getCurrentUser();
    if (!user || user.role !== requiredRole) {
        // Redirect to appropriate dashboard or show error
        window.location.href = '/index.html';
        return false;
    }
    return true;
}

/**
 * Get user role
 */
export async function getUserRole() {
    const user = await getCurrentUser();
    return user?.role || null;
}

/**
 * Check if user has permission for a route
 */
export async function hasPermission(route) {
    const user = await getCurrentUser();
    if (!user) return false;
    
    const role = user.role;
    
    // Define route permissions
    const permissions = {
        STUDENT: ['/student/', '/login.html'],
        STAFF: ['/staff/', '/login.html'],
        HOD: ['/hod/', '/staff/', '/login.html'],
    };
    
    const allowedRoutes = permissions[role] || [];
    return allowedRoutes.some(allowed => route.startsWith(allowed));
}

