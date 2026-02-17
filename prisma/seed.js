const { PrismaClient } = require('@prisma/client')
const { hash } = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Starting seed...')

    // Clear existing data
    await prisma.notification.deleteMany()
    await prisma.alert.deleteMany()
    await prisma.evaluation.deleteMany()
    await prisma.submission.deleteMany()
    await prisma.assignment.deleteMany()
    await prisma.user.deleteMany()

    console.log('📝 Creating users...')

    // Create demo users
    const hashedStudentPassword = await hash('student123', 12)
    const hashedStaffPassword = await hash('staff123', 12)
    const hashedAdminPassword = await hash('admin123', 12)

    const student = await prisma.user.create({
        data: {
            email: 'raj@college.edu',
            password: hashedStudentPassword,
            name: 'Raj Kumar',
            role: 'STUDENT',
            regNumber: 'CS2024001',
            batch: 'CS_A',
            department: 'Computer Science',
            xp: 450,
            level: 1,
        },
    })

    const staff = await prisma.user.create({
        data: {
            email: 'dr.sharma@college.edu',
            password: hashedStaffPassword,
            name: 'Dr. Sharma',
            role: 'STAFF',
            department: 'Computer Science',
            xp: 0,
            level: 1,
        },
    })

    const hod = await prisma.user.create({
        data: {
            email: 'admin@college.edu',
            password: hashedAdminPassword,
            name: 'Prof. Administrator',
            role: 'HOD',
            department: 'Computer Science',
            xp: 0,
            level: 1,
        },
    })

    console.log('📚 Creating sample assignments...')

    // Create sample assignments
    const labAssignment = await prisma.assignment.create({
        data: {
            title: 'Binary Search Implementation',
            description: 'Implement a binary search algorithm that takes a sorted array and a target value. Return the index if found, otherwise return -1.',
            type: 'LAB_CODING',
            deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
            rubric: [
                { criteria: 'Correctness', weight: 40, maxScore: 40 },
                { criteria: 'Efficiency', weight: 30, maxScore: 30 },
                { criteria: 'Code Style', weight: 20, maxScore: 20 },
                { criteria: 'Edge Cases', weight: 10, maxScore: 10 },
            ],
            testCases: [
                { input: '[1,2,3,4,5], 3', output: '2', points: 10 },
                { input: '[1,2,3,4,5], 6', output: '-1', points: 10 },
                { input: '[], 1', output: '-1', points: 10 },
                { input: '[1], 1', output: '0', points: 10 },
            ],
            allowedFileTypes: ['py', 'cpp', 'java'],
            batch: 'CS_A',
            createdById: staff.id,
        },
    })

    const theoryAssignment = await prisma.assignment.create({
        data: {
            title: 'Time Complexity Analysis',
            description: 'Explain the time complexity of common sorting algorithms including Bubble Sort, Merge Sort, and Quick Sort. Discuss best, average, and worst case scenarios.',
            type: 'THEORY_WRITTEN',
            deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 2 weeks from now
            rubric: [
                { criteria: 'Understanding', weight: 35, maxScore: 35 },
                { criteria: 'Clarity', weight: 25, maxScore: 25 },
                { criteria: 'Examples', weight: 25, maxScore: 25 },
                { criteria: 'Conclusion', weight: 15, maxScore: 15 },
            ],
            modelAnswer: 'Bubble Sort: O(n²) in all cases...',
            allowedFileTypes: ['pdf', 'docx'],
            batch: 'CS_A',
            createdById: staff.id,
        },
    })

    console.log('📊 Creating sample submission...')

    // Create a sample submission
    await prisma.submission.create({
        data: {
            assignmentId: labAssignment.id,
            studentId: student.id,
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
            status: 'GRADED',
            aiScore: 85,
            manualScore: 90,
            finalScore: 87.5,
            plagiarismScore: 5,
            metadata: {
                executionTime: 0.02,
                memoryUsed: 12.5,
                testsPassed: 4,
                testsTotal: 4,
            },
        },
    })

    console.log('🔔 Creating sample notifications...')

    await prisma.notification.create({
        data: {
            userId: student.id,
            type: 'NEW_ASSIGNMENT',
            title: 'New Assignment Posted',
            message: 'Dr. Sharma posted "Binary Search Implementation"',
            link: '/student/assignments',
        },
    })

    console.log('✅ Seed completed successfully!')
    console.log('\n📋 Demo Accounts:')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('Student: raj@college.edu / student123')
    console.log('Staff:   dr.sharma@college.edu / staff123')
    console.log('HOD:     admin@college.edu / admin123')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
