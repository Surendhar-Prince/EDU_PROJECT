// Grading page
import { renderSidebar } from './components/Sidebar.js';
import { createStatusBadge } from './components/StatusBadge.js';

const mockUser = {
    id: '1',
    name: 'Dr. Sharma',
    role: 'STAFF',
    level: 5
};

let rubricScores = {};
let feedback = '';

document.addEventListener('DOMContentLoaded', async () => {
    renderSidebar('#sidebar-container', {
        role: mockUser.role,
        userName: mockUser.name,
        userLevel: mockUser.level
    });

    // Get submission ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const submissionId = urlParams.get('id') || '1';

    await loadSubmission(submissionId);
    setupEventListeners();
});

async function loadSubmission(submissionId) {
    try {
        // In real app: const res = await fetch(`/api/submissions/${submissionId}`);
        // const submission = await res.json();
        const submission = await fetchSubmissionData(submissionId);

        // Render student info
        document.getElementById('studentName').textContent = submission.student.name;
        document.getElementById('studentReg').textContent = submission.student.regNumber;

        // Render status badge
        const badgeContainer = document.getElementById('statusBadge');
        badgeContainer.innerHTML = '';
        badgeContainer.appendChild(createStatusBadge(submission.status.toLowerCase()));

        // Render rubric
        renderRubric(submission.assignment.rubric);

        // Load existing evaluation if present
        if (submission.evaluation) {
            rubricScores = submission.evaluation.rubricScores || {};
            feedback = submission.evaluation.feedbackText || '';
            document.getElementById('feedback').value = feedback;
            updateRubricScores();
        }

        // Render submission content
        if (submission.codeContent) {
            document.getElementById('codeContent').textContent = submission.codeContent;
            document.getElementById('codeContent').style.display = 'block';
        } else if (submission.fileUrl) {
            document.getElementById('fileSubmission').style.display = 'flex';
            document.getElementById('fileName').textContent = `File submission: ${submission.fileUrl.split('/').pop()}`;
            document.getElementById('downloadLink').href = submission.fileUrl;
            document.getElementById('downloadLink').style.display = 'flex';
        } else {
            document.getElementById('noContent').style.display = 'flex';
        }

        updateTotalScore();
    } catch (error) {
        console.error('Error loading submission:', error);
    }
}

function renderRubric(rubric) {
    const container = document.getElementById('rubric-container');
    container.innerHTML = '';

    rubric.forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'space-y-2 p-3 rounded-lg bg-[var(--card)] border border-[var(--border)]';
        
        const maxScore = item.maxScore || item.weight;
        const currentScore = rubricScores[item.criteria] || 0;

        itemDiv.innerHTML = `
            <div class="flex justify-between text-sm">
                <span>${item.criteria}</span>
                <span class="text-[var(--foreground-muted)]">Max: ${maxScore}</span>
            </div>
            <input
                type="range"
                min="0"
                max="${maxScore}"
                value="${currentScore}"
                data-criteria="${item.criteria}"
                class="w-full h-2 bg-[var(--border)] rounded-lg appearance-none cursor-pointer accent-[var(--primary)] rubric-slider"
            />
            <div class="text-right text-sm font-medium text-[var(--primary)]">
                <span class="score-display">${currentScore}</span> pts
            </div>
        `;
        
        container.appendChild(itemDiv);
    });

    // Add event listeners to sliders
    document.querySelectorAll('.rubric-slider').forEach(slider => {
        slider.addEventListener('input', (e) => {
            const criteria = e.target.getAttribute('data-criteria');
            const value = parseInt(e.target.value);
            rubricScores[criteria] = value;
            
            // Update display
            const scoreDisplay = e.target.parentElement.querySelector('.score-display');
            scoreDisplay.textContent = value;
            
            updateTotalScore();
        });
    });
}

function updateRubricScores() {
    document.querySelectorAll('.rubric-slider').forEach(slider => {
        const criteria = slider.getAttribute('data-criteria');
        if (rubricScores[criteria] !== undefined) {
            slider.value = rubricScores[criteria];
            const scoreDisplay = slider.parentElement.querySelector('.score-display');
            scoreDisplay.textContent = rubricScores[criteria];
        }
    });
}

function updateTotalScore() {
    const total = Object.values(rubricScores).reduce((a, b) => a + b, 0);
    document.getElementById('currentTotal').textContent = total;
}

function setupEventListeners() {
    document.getElementById('feedback').addEventListener('input', (e) => {
        feedback = e.target.value;
    });

    document.getElementById('submitGradeBtn').addEventListener('click', async () => {
        const btn = document.getElementById('submitGradeBtn');
        btn.disabled = true;
        btn.innerHTML = `
            <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Saving...
        `;

        try {
            // In real app: await fetch(`/api/evaluations`, { method: 'POST', body: JSON.stringify({ submissionId, rubricScores, feedback }) });
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Redirect back to grading queue
            window.location.href = '/staff/grading.html';
        } catch (error) {
            alert('Failed to save grade');
            btn.disabled = false;
            btn.innerHTML = `
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path>
                </svg>
                Submit Grade
            `;
        }
    });
}

async function fetchSubmissionData(id) {
    // Mock data
    return {
        id: id,
        status: 'PENDING',
        codeContent: `def binary_search(arr, target):
    left, right = 0, len(arr) - 1
    
    while left <= right:
        mid = (left + right) // 2
        
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    
    return -1`,
        assignment: {
            title: 'Binary Search Lab',
            rubric: [
                { criteria: 'Correctness', weight: 100, maxScore: 100 },
                { criteria: 'Code Quality', weight: 20, maxScore: 20 }
            ]
        },
        student: {
            name: 'Raj Kumar',
            regNumber: 'CS2024001'
        },
        evaluation: null
    };
}

