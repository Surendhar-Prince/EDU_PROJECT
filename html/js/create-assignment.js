// Create Assignment page
import { renderSidebar } from './components/Sidebar.js';
import { renderTopBar } from './components/TopBar.js';

const mockUser = {
    id: '1',
    name: 'Dr. Sharma',
    role: 'STAFF',
    level: 5
};

let rubricIndex = 1;

document.addEventListener('DOMContentLoaded', () => {
    renderSidebar('#sidebar-container', {
        role: mockUser.role,
        userName: mockUser.name,
        userLevel: mockUser.level
    });

    renderTopBar('#topbar-container', {
        title: 'Create Assignment',
        subtitle: 'Design a new task for your students'
    });

    // Set default deadline to tomorrow
    const deadlineInput = document.getElementById('deadline');
    const tomorrow = new Date(Date.now() + 86400000);
    deadlineInput.value = tomorrow.toISOString().slice(0, 16);

    // Add rubric button
    document.getElementById('addRubricBtn').addEventListener('click', addRubricItem);

    // Form submission
    document.getElementById('assignmentForm').addEventListener('submit', handleSubmit);
});

function addRubricItem() {
    const container = document.getElementById('rubric-container');
    const item = document.createElement('div');
    item.className = 'flex items-start gap-3 p-3 rounded-lg border border-[var(--border)] bg-[var(--card)]';
    item.innerHTML = `
        <div class="flex-1 space-y-2">
            <input
                name="rubric[${rubricIndex}][criteria]"
                placeholder="Criteria Name"
                class="w-full px-2 py-1 bg-transparent border-b border-[var(--border)] focus:border-[var(--primary)] outline-none"
            />
        </div>
        <div class="w-24">
            <input
                type="number"
                name="rubric[${rubricIndex}][weight]"
                placeholder="Weight %"
                class="w-full px-2 py-1 bg-transparent border-b border-[var(--border)] text-right"
            />
        </div>
        <button
            type="button"
            class="text-[var(--destructive)]"
            onclick="this.closest('.flex').remove()"
        >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
            </svg>
        </button>
    `;
    container.appendChild(item);
    rubricIndex++;
}

async function handleSubmit(e) {
    e.preventDefault();
    
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating...';

    try {
        const formData = new FormData(e.target);
        
        // Collect rubric data
        const rubric = [];
        const rubricInputs = document.querySelectorAll('[name^="rubric["]');
        const rubricMap = new Map();
        
        rubricInputs.forEach(input => {
            const match = input.name.match(/rubric\[(\d+)\]\[(\w+)\]/);
            if (match) {
                const index = match[1];
                const field = match[2];
                if (!rubricMap.has(index)) {
                    rubricMap.set(index, {});
                }
                rubricMap.get(index)[field] = input.value;
            }
        });
        
        rubricMap.forEach(item => {
            if (item.criteria && item.weight) {
                rubric.push({
                    criteria: item.criteria,
                    weight: parseInt(item.weight),
                    maxScore: parseInt(item.weight)
                });
            }
        });

        const assignmentData = {
            title: formData.get('title'),
            batch: formData.get('batch'),
            description: formData.get('description'),
            type: formData.get('type'),
            deadline: formData.get('deadline'),
            rubric: rubric
        };

        // In real app: await fetch('/api/assignments', { method: 'POST', body: JSON.stringify(assignmentData) });
        console.log('Creating assignment:', assignmentData);
        
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Redirect to staff dashboard
        window.location.href = '/staff/dashboard.html';
    } catch (error) {
        console.error('Error creating assignment:', error);
        alert('Failed to create assignment. Please try again.');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Assignment';
    }
}

