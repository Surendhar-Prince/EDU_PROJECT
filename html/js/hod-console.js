// HOD Console page
import { renderSidebar } from './components/Sidebar.js';
import { renderTopBar } from './components/TopBar.js';
import { renderMetricCard } from './components/MetricCard.js';

const mockUser = {
    id: '1',
    name: 'Admin',
    role: 'HOD',
    level: 10
};

document.addEventListener('DOMContentLoaded', async () => {
    renderSidebar('#sidebar-container', {
        role: mockUser.role,
        userName: mockUser.name,
        userLevel: mockUser.level
    });

    renderTopBar('#topbar-container', {
        title: 'HOD Console',
        subtitle: 'Department overview and intervention monitoring'
    });

    await loadConsoleData();
});

async function loadConsoleData() {
    try {
        const [totalStudents, totalAlerts, criticalAlerts, atRiskStudents, topPerformers] = await Promise.all([
            fetchTotalStudents(),
            fetchTotalAlerts(),
            fetchCriticalAlerts(),
            fetchAtRiskStudents(),
            fetchTopPerformers()
        ]);

        renderMetrics({
            totalStudents,
            totalAlerts,
            atRiskCount: atRiskStudents.length,
            topPerformerXP: topPerformers[0]?.xp || 0
        });

        renderCriticalAlerts(criticalAlerts);
        renderAtRiskStudents(atRiskStudents);
        renderTopPerformers(topPerformers);
    } catch (error) {
        console.error('Error loading console:', error);
    }
}

function renderMetrics({ totalStudents, totalAlerts, atRiskCount, topPerformerXP }) {
    const container = document.getElementById('metrics-container');
    container.innerHTML = '';

    const metrics = [
        {
            label: 'Total Students',
            value: totalStudents,
            icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>'
        },
        {
            label: 'Active Alerts',
            value: totalAlerts,
            icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>'
        },
        {
            label: 'At-Risk Students',
            value: atRiskCount,
            icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"></path></svg>'
        },
        {
            label: 'Top Performer XP',
            value: topPerformerXP,
            icon: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"></path></svg>'
        }
    ];

    metrics.forEach(metric => {
        renderMetricCard(container, metric);
    });
}

function renderCriticalAlerts(alerts) {
    const container = document.getElementById('critical-alerts-list');
    
    if (alerts.length === 0) {
        container.innerHTML = '<div class="p-6 text-center text-[var(--foreground-muted)]">No critical alerts</div>';
        return;
    }

    container.innerHTML = alerts.map(alert => `
        <div class="p-4">
            <p class="font-medium text-[var(--foreground)]">${alert.message}</p>
            <p class="text-sm text-[var(--foreground-muted)] mt-1">
                ${alert.user.name} (${alert.user.regNumber}) • ${alert.user.batch}
            </p>
        </div>
    `).join('');
}

function renderAtRiskStudents(students) {
    const container = document.getElementById('at-risk-students-list');
    
    if (students.length === 0) {
        container.innerHTML = '<div class="p-6 text-center text-[var(--foreground-muted)]">No at-risk students</div>';
        return;
    }

    container.innerHTML = students.map(student => `
        <div class="p-4 flex items-center justify-between">
            <div>
                <p class="font-medium text-[var(--foreground)]">${student.name}</p>
                <p class="text-sm text-[var(--foreground-muted)]">
                    ${student.regNumber} • ${student.batch}
                </p>
            </div>
            <span class="text-[var(--warning)] text-sm font-medium">Low Score</span>
        </div>
    `).join('');
}

function renderTopPerformers(performers) {
    const container = document.getElementById('top-performers-list');
    
    container.innerHTML = performers.map((student, idx) => `
        <div class="p-4 flex items-center gap-4">
            <span class="w-8 h-8 rounded-full bg-[var(--success)]/10 text-[var(--success)] flex items-center justify-center font-bold text-sm">
                #${idx + 1}
            </span>
            <div class="flex-1">
                <p class="font-medium text-[var(--foreground)]">${student.name}</p>
                <p class="text-sm text-[var(--foreground-muted)]">
                    Level ${student.level} • ${student.xp} XP
                </p>
            </div>
        </div>
    `).join('');
}

// Mock API functions
async function fetchTotalStudents() {
    return 150;
}

async function fetchTotalAlerts() {
    return 12;
}

async function fetchCriticalAlerts() {
    return [
        {
            id: '1',
            message: 'Multiple failed submissions',
            user: { name: 'John Doe', regNumber: 'CS2024005', batch: 'CS_A' }
        }
    ];
}

async function fetchAtRiskStudents() {
    return [
        { id: '1', name: 'Jane Smith', regNumber: 'CS2024003', batch: 'CS_A' }
    ];
}

async function fetchTopPerformers() {
    return [
        { id: '1', name: 'Raj Kumar', level: 5, xp: 4500 },
        { id: '2', name: 'Priya Sharma', level: 4, xp: 3800 },
        { id: '3', name: 'Amit Patel', level: 4, xp: 3500 }
    ];
}

