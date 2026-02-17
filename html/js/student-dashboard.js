// Student Dashboard page
import { renderSidebar } from './components/Sidebar.js';
import { renderTopBar } from './components/TopBar.js';
import { renderMetricCard } from './components/MetricCard.js';
import { createStatusBadge } from './components/StatusBadge.js';
import { formatRelativeTime, xpProgress } from './utils.js';

// Mock user data
const mockUser = {
    id: '1',
    name: 'Raj Kumar',
    role: 'STUDENT',
    level: 3,
    xp: 2500
};

document.addEventListener('DOMContentLoaded', async () => {
    renderSidebar('#sidebar-container', {
        role: mockUser.role,
        userName: mockUser.name,
        userLevel: mockUser.level
    });

    renderTopBar('#topbar-container', {
        title: `Welcome back, ${mockUser.name.split(' ')[0]}!`,
        subtitle: "Here's your academic overview"
    });

    await loadDashboardData();
});

async function loadDashboardData() {
    try {
        const [assignments, submissions] = await Promise.all([
            fetchAssignments(),
            fetchSubmissions()
        ]);

        const pendingCount = assignments.filter(
            a => !submissions.find(s => s.assignmentId === a.id)
        ).length;

        const avgScore = submissions.length
            ? Math.round(
                submissions.reduce((acc, s) => acc + (s.finalScore || 0), 0) / submissions.length
            )
            : 0;

        renderMetrics({
            totalXP: mockUser.xp,
            currentLevel: mockUser.level,
            pendingTasks: pendingCount,
            averageScore: avgScore
        });

        renderXPProgress(mockUser.xp, mockUser.level);
        renderXPChart();
        renderAssignments(assignments.slice(0, 4), submissions);
        renderSubmissions(submissions.slice(0, 4));
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

function renderMetrics({ totalXP, currentLevel, pendingTasks, averageScore }) {
    const container = document.getElementById('metrics-container');
    container.innerHTML = '';

    const metrics = [
        {
            label: 'Total XP',
            value: totalXP,
            icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>',
            trend: { value: 12, isPositive: true }
        },
        {
            label: 'Current Level',
            value: currentLevel,
            icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"></path></svg>'
        },
        {
            label: 'Pending Tasks',
            value: pendingTasks,
            icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>'
        },
        {
            label: 'Average Score',
            value: `${averageScore}%`,
            icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>',
            trend: { value: 5, isPositive: true }
        }
    ];

    metrics.forEach(metric => {
        renderMetricCard(container, metric);
    });
}

function renderXPProgress(xp, level) {
    const container = document.getElementById('xp-progress-container');
    const progress = xpProgress(xp);
    
    // Calculate XP into current level (XP needed for current level is always 1000)
    const xpIntoCurrentLevel = xp % 1000;
    const xpNeededForLevel = 1000;
    
    container.innerHTML = `
        <div class="flex items-center justify-between mb-3">
            <span class="text-sm text-[var(--foreground-muted)]">
                Level ${level} Progress
            </span>
            <span class="text-sm text-[var(--primary)]">
                ${xpIntoCurrentLevel} / ${xpNeededForLevel} XP
            </span>
        </div>
        <div class="h-3 bg-[var(--border)] rounded-full overflow-hidden">
            <div
                class="h-full bg-gradient-to-r from-[var(--primary)] to-[#a78bfa] rounded-full transition-all duration-500"
                style="width: ${progress}%"
            ></div>
        </div>
    `;
}

function renderXPChart() {
    const container = document.getElementById('xp-chart-container');
    // Simple chart placeholder - in real app, use a charting library
    container.innerHTML = `
        <div class="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
            <h3 class="text-sm font-medium mb-4">XP Progression</h3>
            <div class="h-[200px] flex items-center justify-center text-[var(--foreground-muted)]">
                Chart visualization would go here (using Chart.js or similar)
            </div>
        </div>
    `;
}

function renderAssignments(assignments, submissions) {
    const container = document.getElementById('assignments-list');
    
    if (assignments.length === 0) {
        container.innerHTML = '<div class="p-6 text-center text-[var(--foreground-muted)]">No active assignments</div>';
        return;
    }

    container.innerHTML = assignments.map(assignment => {
        const submitted = submissions.find(s => s.assignmentId === assignment.id);
        const status = submitted ? submitted.status.toLowerCase() : 'pending';
        const badge = createStatusBadge(status);
        
        return `
            <a href="/student/submit/submit.html?id=${assignment.id}" class="flex items-center justify-between p-4 hover:bg-[var(--card-hover)] transition-colors">
                <div class="flex-1 min-w-0">
                    <p class="font-medium text-[var(--foreground)] truncate">${assignment.title}</p>
                    <div class="flex items-center gap-2 mt-1 text-sm text-[var(--foreground-muted)]">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        <span>${formatRelativeTime(assignment.deadline)}</span>
                    </div>
                </div>
                ${badge.outerHTML}
            </a>
        `;
    }).join('');
}

function renderSubmissions(submissions) {
    const container = document.getElementById('submissions-list');
    
    if (submissions.length === 0) {
        container.innerHTML = '<div class="p-6 text-center text-[var(--foreground-muted)]">No submissions yet</div>';
        return;
    }

    container.innerHTML = submissions.map(submission => {
        const badge = createStatusBadge(submission.status.toLowerCase());
        
        return `
            <div class="flex items-center justify-between p-4">
                <div class="flex-1 min-w-0">
                    <p class="font-medium text-[var(--foreground)] truncate">${submission.assignment.title}</p>
                    <p class="text-sm text-[var(--foreground-muted)]">
                        Score: ${submission.finalScore ?? 'Pending'}
                    </p>
                </div>
                ${badge.outerHTML}
            </div>
        `;
    }).join('');
}

// Mock API functions
async function fetchAssignments() {
    return [
        {
            id: '1',
            title: 'Binary Search Lab',
            deadline: new Date(Date.now() + 86400000 * 3).toISOString()
        },
        {
            id: '2',
            title: 'Data Structures Assignment',
            deadline: new Date(Date.now() + 86400000 * 7).toISOString()
        }
    ];
}

async function fetchSubmissions() {
    return [
        {
            id: '1',
            assignmentId: '1',
            assignment: { title: 'Binary Search Lab' },
            status: 'GRADED',
            finalScore: 85
        }
    ];
}

