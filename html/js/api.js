/**
 * API utility functions
 * Replace mock implementations with real API calls
 */

const API_BASE_URL = '/api'; // Update this to your API base URL

/**
 * Generic fetch wrapper with error handling
 */
async function apiRequest(endpoint, options = {}) {
    try {
        const url = `${API_BASE_URL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        };

        // Add auth token if available
        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, config);

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Request failed' }));
            throw new Error(error.message || `HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API request failed:', error);
        throw error;
    }
}

/**
 * Authentication API
 */
export const authAPI = {
    async login(email, password) {
        return apiRequest('/auth/callback/credentials', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
    },

    async logout() {
        return apiRequest('/auth/signout', { method: 'POST' });
    },

    async getSession() {
        return apiRequest('/auth/session');
    },
};

/**
 * Assignments API
 */
export const assignmentsAPI = {
    async getAll() {
        return apiRequest('/assignments');
    },

    async getById(id) {
        return apiRequest(`/assignments/${id}`);
    },

    async create(data) {
        return apiRequest('/assignments', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    async update(id, data) {
        return apiRequest(`/assignments/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    async delete(id) {
        return apiRequest(`/assignments/${id}`, {
            method: 'DELETE',
        });
    },
};

/**
 * Submissions API
 */
export const submissionsAPI = {
    async getAll() {
        return apiRequest('/submissions');
    },

    async getById(id) {
        return apiRequest(`/submissions/${id}`);
    },

    async create(data) {
        return apiRequest('/submissions', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    async getByAssignment(assignmentId) {
        return apiRequest(`/submissions?assignmentId=${assignmentId}`);
    },
};

/**
 * Evaluations API
 */
export const evaluationsAPI = {
    async create(submissionId, rubricScores, feedback) {
        return apiRequest('/evaluations', {
            method: 'POST',
            body: JSON.stringify({
                submissionId,
                rubricScores,
                feedbackText: feedback,
            }),
        });
    },

    async getBySubmission(submissionId) {
        return apiRequest(`/evaluations?submissionId=${submissionId}`);
    },
};

/**
 * Users API
 */
export const usersAPI = {
    async getCurrent() {
        return apiRequest('/users/me');
    },

    async getById(id) {
        return apiRequest(`/users/${id}`);
    },
};

/**
 * Notifications API
 */
export const notificationsAPI = {
    async getAll() {
        return apiRequest('/notifications');
    },

    async markAsRead(id) {
        return apiRequest(`/notifications/${id}/read`, {
            method: 'POST',
        });
    },

    async markAllAsRead() {
        return apiRequest('/notifications/read-all', {
            method: 'POST',
        });
    },
};

/**
 * Upload API
 */
export const uploadAPI = {
    async getSignedUrl(filename, contentType) {
        return apiRequest('/upload/sign-url', {
            method: 'POST',
            body: JSON.stringify({ filename, contentType }),
        });
    },

    async uploadFile(uploadUrl, file) {
        const formData = new FormData();
        formData.append('file', file);
        
        return fetch(uploadUrl, {
            method: 'POST',
            body: formData,
        });
    },
};

