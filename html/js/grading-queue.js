// Grading Queue page
import { renderSidebar } from './components/Sidebar.js';
import { renderTopBar } from './components/TopBar.js';
import { createStatusBadge } from './components/StatusBadge.js';
import { formatRelativeTime } from './utils.js';

const mockUser = {
    id: '1',
    name: 'Dr. Sharma',
    role: 'STAFF',
    level: 5
};

document.addEventListener('DOMContentLoaded', async () => {
    renderSidebar('#sidebar-container', {
        role: mockUser.role,
        userName: mockUser.name,
        userLevel: mockUser.level
    });

    renderTopBar('#topbar-container', {
        title: 'Grading Queue',
        subtitle: 'Submissions waiting for your review'
    });

    await loadSubmissions();
});

async function loadSubmissions() {
    try {
        const submissions = await fetchPendingSubmissions();
        renderSubmissions(submissions);
    } catch (error) {
        console.error('Error loading submissions:', error);
    }
}

function renderSubmissions(submissions) {
    const container = document.getElementById('submissions-list');
    
    if (submissions.length === 0) {
        container.innerHTML = '<div class="p-8 text-center text-[var(--foreground-muted)]">All caught up! No pending submissions.</div>';
        return;
    }

    container.innerHTML = submissions.map(submission => {
        const badge = createStatusBadge(submission.status.toLowerCase());
        
        return `
            <div class="grid grid-cols-4 gap-4 p-4 items-center hover:bg-[var(--card-hover)] transition-colors">
                <div class="col-span-1 min-w-0">
                    <p class="font-medium text-[var(--foreground)] truncate">${submission.assignment.title}</p>
                    <p class="text-xs text-[var(--foreground-muted)]">Due ${formatRelativeTime(submission.assignment.deadline)}</p>
                </div>
                <div class="col-span-1">
                    <p class="text-sm font-medium text-[var(--foreground)]">${submission.student.name}</p>
                    <p class="text-xs text-[var(--foreground-muted)]">${submission.student.regNumber}</p>
                </div>
                <div class="col-span-1">
                    ${badge.outerHTML}
                </div>
                <div class="col-span-1 text-right">
                    <a href="/staff/grading/grading.html?id=${submission.id}" class="inline-flex items-center gap-1 text-sm font-medium text-[var(--primary)] hover:underline">
                        Grade
                        <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                        </svg>
                    </a>
                </div>
            </div>
        `;
    }).join('');
}

async function fetchPendingSubmissions() {
    return [
        {
            id: '1',
            status: 'PENDING',
            assignment: { title: 'Binary Search Lab', deadline: new Date(Date.now() + 86400000).toISOString() },
            student: { name: 'Raj Kumar', regNumber: 'CS2024001' }
        },
        {
            id: '2',
            status: 'EVALUATING',
            assignment: { title: 'Data Structures Assignment', deadline: new Date(Date.now() + 86400000 * 2).toISOString() },
            student: { name: 'Priya Sharma', regNumber: 'CS2024002' }
        }
    ];
}

