// Login page functionality
import { authAPI } from './api.js';
import { setAuthData } from './auth.js';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const submitBtn = document.getElementById('submitBtn');
    const submitText = document.getElementById('submitText');
    const spinner = document.getElementById('spinner');
    const arrowIcon = document.getElementById('arrowIcon');
    const errorAlert = document.getElementById('errorAlert');
    const errorMessage = document.getElementById('errorMessage');
    const demoButtons = document.querySelectorAll('.demo-btn');

    // Demo account buttons
    demoButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const email = btn.getAttribute('data-email');
            const password = btn.getAttribute('data-password');
            emailInput.value = email;
            passwordInput.value = password;
        });
    });

    // Form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = emailInput.value;
        const password = passwordInput.value;
        
        // Show loading state
        submitBtn.disabled = true;
        submitText.textContent = 'Signing in...';
        spinner.style.display = 'inline-block';
        arrowIcon.style.display = 'none';
        errorAlert.style.display = 'none';

        try {
            // Try using API first, fallback to NextAuth format
            let result;
            try {
                result = await authAPI.login(email, password);
            } catch (apiError) {
                // Fallback to NextAuth format
                const response = await fetch('/api/auth/callback/credentials', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: new URLSearchParams({
                        email,
                        password,
                        redirect: 'false',
                        json: 'true',
                    }),
                });
                result = await response.json();
            }

            if (result.error || (result.ok === false)) {
                errorMessage.textContent = 'Invalid email or password';
                errorAlert.style.display = 'flex';
                submitBtn.disabled = false;
                submitText.textContent = 'Sign In';
                spinner.style.display = 'none';
                arrowIcon.style.display = 'inline-block';
                return;
            }

            // Store auth data
            const user = result.user || {
                id: '1',
                name: email.split('@')[0],
                role: email.includes('admin') ? 'HOD' : email.includes('dr.') ? 'STAFF' : 'STUDENT',
                level: 1
            };
            
            setAuthData(result.token || 'mock-token', user);

            // Redirect based on user role
            const role = user.role;
            const redirectMap = {
                'STUDENT': '/student/dashboard.html',
                'STAFF': '/staff/dashboard.html',
                'HOD': '/hod/console.html'
            };
            
            window.location.href = redirectMap[role] || '/index.html';
        } catch (error) {
            console.error('Login error:', error);
            errorMessage.textContent = 'An error occurred. Please try again.';
            errorAlert.style.display = 'flex';
            submitBtn.disabled = false;
            submitText.textContent = 'Sign In';
            spinner.style.display = 'none';
            arrowIcon.style.display = 'inline-block';
        }
    });
});

