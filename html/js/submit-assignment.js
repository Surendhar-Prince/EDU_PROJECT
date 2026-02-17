// Submit Assignment page
import { renderSidebar } from './components/Sidebar.js';
import { createStatusBadge } from './components/StatusBadge.js';
import { formatRelativeTime } from './utils.js';

const mockUser = {
    id: '1',
    name: 'Raj Kumar',
    role: 'STUDENT',
    level: 3
};

let code = '';
let file = null;
let assignment = null;

document.addEventListener('DOMContentLoaded', async () => {
    renderSidebar('#sidebar-container', {
        role: mockUser.role,
        userName: mockUser.name,
        userLevel: mockUser.level
    });

    // Get assignment ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const assignmentId = urlParams.get('id') || '1';

    await loadAssignment(assignmentId);
    setupEventListeners();
});

async function loadAssignment(assignmentId) {
    try {
        // In real app: const res = await fetch(`/api/assignments/${assignmentId}`);
        // assignment = await res.json();
        assignment = await fetchAssignmentData(assignmentId);

        // Render assignment info
        document.getElementById('assignmentTitle').textContent = assignment.title;
        document.getElementById('description').textContent = assignment.description;
        document.getElementById('deadlineText').textContent = `Due ${formatRelativeTime(assignment.deadline)}`;

        // Render status badge if submission exists
        if (assignment.initialSubmission) {
            const badgeContainer = document.getElementById('statusBadge');
            badgeContainer.appendChild(createStatusBadge(assignment.initialSubmission.status.toLowerCase()));
        }

        // Render rubric
        renderRubric(assignment.rubric);

        // Show appropriate editor based on assignment type
        if (assignment.type === 'LAB_CODING') {
            document.getElementById('codeEditorContainer').style.display = 'block';
            if (assignment.initialSubmission?.codeContent) {
                document.getElementById('codeEditor').value = assignment.initialSubmission.codeContent;
                code = assignment.initialSubmission.codeContent;
            }
        } else {
            document.getElementById('fileUploadContainer').style.display = 'flex';
        }

        updateSubmitButton();
    } catch (error) {
        console.error('Error loading assignment:', error);
    }
}

function renderRubric(rubric) {
    const container = document.getElementById('rubric-container');
    container.innerHTML = '';

    rubric.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'flex justify-between items-center p-3 rounded-lg bg-[var(--card)] border border-[var(--border)]';
        itemDiv.innerHTML = `
            <span>${item.criteria}</span>
            <span class="text-sm font-medium text-[var(--primary)]">${item.weight}%</span>
        `;
        container.appendChild(itemDiv);
    });
}

function setupEventListeners() {
    const codeEditor = document.getElementById('codeEditor');
    if (codeEditor) {
        codeEditor.addEventListener('input', (e) => {
            code = e.target.value;
            updateSubmitButton();
        });
    }

    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            file = e.target.files?.[0] || null;
            if (file) {
                document.getElementById('fileName').style.display = 'flex';
                document.getElementById('fileName').querySelector('span').textContent = file.name;
            }
            updateSubmitButton();
        });
    }

    document.getElementById('submitBtn').addEventListener('click', handleSubmit);
}

function updateSubmitButton() {
    const submitBtn = document.getElementById('submitBtn');
    const hasContent = code.trim().length > 0 || file !== null;
    submitBtn.disabled = !hasContent;
}

async function handleSubmit() {
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    const messageContainer = document.getElementById('messageContainer');
    messageContainer.style.display = 'none';

    try {
        let fileUrl = null;
        
        // Upload file if present
        if (assignment.type !== 'LAB_CODING' && file) {
            fileUrl = await uploadFile(file);
        }

        // Submit work
        const formData = new FormData();
        formData.append('assignmentId', assignment.id);
        if (code) formData.append('codeContent', code);
        if (fileUrl) formData.append('fileUrl', fileUrl);

        // In real app: await fetch('/api/submissions', { method: 'POST', body: formData });
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Show success message
        showMessage('success', 'Work submitted successfully!');
        
        // Redirect after delay
        setTimeout(() => {
            window.location.href = '/student/dashboard.html';
        }, 2000);
    } catch (error) {
        showMessage('error', 'Submission failed. Please try again.');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Work';
    }
}

async function uploadFile(file) {
    try {
        // Get signed URL
        const res = await fetch('/api/upload/sign-url', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                filename: file.name,
                contentType: file.type,
            }),
        });

        if (!res.ok) throw new Error('Failed to get upload URL');
        const { uploadUrl, fileUrl } = await res.json();

        // Upload file
        const formData = new FormData();
        formData.append('file', file);
        const uploadRes = await fetch(uploadUrl, {
            method: 'POST',
            body: formData,
        });

        if (!uploadRes.ok) throw new Error('Upload failed');
        return fileUrl;
    } catch (err) {
        console.error(err);
        throw new Error('File upload failed');
    }
}

function showMessage(type, text) {
    const messageContainer = document.getElementById('messageContainer');
    const className = type === 'success' 
        ? 'bg-[var(--success)]/10 text-[var(--success)]'
        : 'bg-[var(--destructive)]/10 text-[var(--destructive)]';
    
    messageContainer.className = `p-4 border-t border-[var(--border)] ${className}`;
    messageContainer.innerHTML = `
        <div class="flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                ${type === 'success' 
                    ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>'
                    : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>'
                }
            </svg>
            ${text}
        </div>
    `;
    messageContainer.style.display = 'block';
}

async function fetchAssignmentData(id) {
    // Mock data
    return {
        id: id,
        title: 'Binary Search Lab',
        description: 'Implement a binary search algorithm in Python. The function should take a sorted array and a target value, and return the index of the target if found, or -1 if not found.',
        type: 'LAB_CODING',
        deadline: new Date(Date.now() + 86400000 * 3).toISOString(),
        rubric: [
            { criteria: 'Correctness', weight: 100, maxScore: 100 },
            { criteria: 'Code Quality', weight: 20, maxScore: 20 }
        ],
        initialSubmission: null
    };
}

