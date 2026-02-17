// Staff Dashboard page
import { renderSidebar } from './components/Sidebar.js';
import { renderTopBar } from './components/TopBar.js';
import { renderMetricCard } from './components/MetricCard.js';
import { createStatusBadge } from './components/StatusBadge.js';
import { formatRelativeTime } from './utils.js';

// Mock user data - in real app, get from session
const mockUser = {
    id: '1',
    name: 'Dr. Sharma',
    role: 'STAFF',
    level: 5
};

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
    // Render sidebar
    renderSidebar('#sidebar-container', {
        role: mockUser.role,
        userName: mockUser.name,
        userLevel: mockUser.level
    });

    // Render topbar
    renderTopBar('#topbar-container', {
        title: `Welcome, ${mockUser.name}`,
        subtitle: 'Manage assignments and grade submissions'
    });

    // Fetch and render data
    await loadDashboardData();
});

async function loadDashboardData() {
    try {
        // Fetch assignments and submissions
        // In real app, these would be API calls
        const [assignments, pendingSubmissions] = await Promise.all([
            fetchAssignments(),
            fetchPendingSubmissions()
        ]);

        const totalAssignments = assignments.length;
        const gradedToday = await fetchGradedToday();

        // Render metrics
        renderMetrics({
            totalAssignments,
            pendingReviews: pendingSubmissions.length,
            gradedToday,
            activeStudents: new Set(pendingSubmissions.map(s => s.student.regNumber)).size
        });

        // Render grading queue
        renderGradingQueue(pendingSubmissions.slice(0, 5));

        // Render assignments
        renderAssignments(assignments.slice(0, 5));
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

function renderMetrics({ totalAssignments, pendingReviews, gradedToday, activeStudents }) {
    const container = document.getElementById('metrics-container');
    container.innerHTML = '';

    const metrics = [
        {
            label: 'Total Assignments',
            value: totalAssignments,
            icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>'
        },
        {
            label: 'Pending Reviews',
            value: pendingReviews,
            icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>'
        },
        {
            label: 'Graded Today',
            value: gradedToday,
            icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>'
        },
        {
            label: 'Active Students',
            value: activeStudents,
            icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>'
        }
    ];

    metrics.forEach(metric => {
        renderMetricCard(container, metric);
    });
}

function renderGradingQueue(submissions) {
    const container = document.getElementById('grading-queue-list');
    
    if (submissions.length === 0) {
        container.innerHTML = '<div class="dashboard-empty-state">No pending submissions</div>';
        return;
    }

    container.innerHTML = submissions.map(submission => `
        <a href="/staff/grading/grading.html?id=${submission.id}" class="dashboard-list-item">
            <div class="dashboard-item-content">
                <p class="dashboard-item-title">${submission.assignment.title}</p>
                <p class="dashboard-item-subtitle">
                    by ${submission.student.name} (${submission.student.regNumber})
                </p>
            </div>
            ${createStatusBadge(submission.status.toLowerCase()).outerHTML}
        </a>
    `).join('');
}

function renderAssignments(assignments) {
    const container = document.getElementById('assignments-list');
    
    if (assignments.length === 0) {
        container.innerHTML = '<div class="dashboard-empty-state">No assignments created yet</div>';
        return;
    }

    container.innerHTML = assignments.map(assignment => `
        <a href="/staff/assignments/${assignment.id}.html" class="dashboard-list-item">
            <div class="dashboard-item-content">
                <p class="dashboard-item-title">${assignment.title}</p>
                <div class="dashboard-item-meta">
                    <span>${assignment._count?.submissions || 0} submissions</span>
                    <span>•</span>
                    <span>Due ${formatRelativeTime(assignment.deadline)}</span>
                </div>
            </div>
        </a>
    `).join('');
}

// Mock API functions - replace with real API calls
async function fetchAssignments() {
    // In real app: const res = await fetch('/api/assignments');
    // return await res.json();
    return [
        {
            id: '1',
            title: 'Binary Search Lab',
            deadline: new Date(Date.now() + 86400000 * 3).toISOString(),
            _count: { submissions: 15 }
        },
        {
            id: '2',
            title: 'Data Structures Assignment',
            deadline: new Date(Date.now() + 86400000 * 7).toISOString(),
            _count: { submissions: 8 }
        }
    ];
}

async function fetchPendingSubmissions() {
    // In real app: const res = await fetch('/api/submissions/pending');
    // return await res.json();
    return [
        {
            id: '1',
            status: 'PENDING',
            assignment: { title: 'Binary Search Lab' },
            student: { name: 'Raj Kumar', regNumber: 'CS2024001' }
        },
        {
            id: '2',
            status: 'EVALUATING',
            assignment: { title: 'Data Structures Assignment' },
            student: { name: 'Priya Sharma', regNumber: 'CS2024002' }
        }
    ];
}

async function fetchGradedToday() {
    // In real app: const res = await fetch('/api/evaluations/today');
    // const data = await res.json();
    // return data.count;
    return 5;
}

