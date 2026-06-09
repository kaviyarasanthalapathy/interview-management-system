require('dotenv').config();
const mongoose = require('mongoose');

const fresherFlow = [
    { roundNumber: 1, roundName: 'Aptitude / Basic Technical Test', roundType: 'MCQ', isAutoEvaluated: true, passCriteria: '70', isAutoMove: true, status: 'Pending' },
    { roundNumber: 2, roundName: 'Technical Interview', roundType: 'Technical', isAutoEvaluated: false, passCriteria: '', isAutoMove: false, status: 'Pending' },
    { roundNumber: 3, roundName: 'HR Round', roundType: 'HR', isAutoEvaluated: false, passCriteria: '', isAutoMove: false, status: 'Pending' }
];

const experiencedFlow = [
    { roundNumber: 1, roundName: 'Advanced Technical Round', roundType: 'Technical', isAutoEvaluated: true, passCriteria: '80', isAutoMove: true, status: 'Pending' },
    { roundNumber: 2, roundName: 'Practical / Scenario-Based Round', roundType: 'Coding', isAutoEvaluated: false, passCriteria: '', isAutoMove: false, status: 'Pending' },
    { roundNumber: 3, roundName: 'Managerial / Team Fit Round', roundType: 'Managerial', isAutoEvaluated: false, passCriteria: '', isAutoMove: false, status: 'Pending' },
    { roundNumber: 4, roundName: 'HR Round', roundType: 'HR', isAutoEvaluated: false, passCriteria: '', isAutoMove: false, status: 'Pending' }
];

async function migrate() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/job-matcher');
        const db = mongoose.connection.db;

        // Update Jobs
        const jobs = await db.collection('jobs').find({}).toArray();
        for (let job of jobs) {
            await db.collection('jobs').updateOne(
                { _id: job._id },
                {
                    $set: {
                        fresherInterviewFlow: fresherFlow.map(r => { const { status, ...rest } = r; return rest; }),
                        experiencedInterviewFlow: experiencedFlow.map(r => { const { status, ...rest } = r; return rest; }),
                        fresherRounds: ['Aptitude / Basic Technical Test', 'Technical Interview', 'HR Round'],
                        experiencedRounds: ['Advanced Technical Round', 'Practical / Scenario-Based Round', 'Managerial / Team Fit Round', 'HR Round']
                    }
                }
            );
        }
        console.log(`Updated ${jobs.length} jobs.`);

        // Update Applications
        const apps = await db.collection('applications').find({}).toArray();
        for (let app of apps) {
            const flow = app.candidateType === 'Fresher' ? fresherFlow : experiencedFlow;

            // Maintain completed status for existing completed rounds by index if applicable
            const updatedFlow = flow.map((round, idx) => {
                const oldRound = app.interviewFlow && app.interviewFlow[idx];
                return {
                    ...round,
                    status: oldRound ? oldRound.status : 'Pending',
                    score: oldRound ? oldRound.score : 0,
                    feedback: oldRound ? oldRound.feedback : ''
                };
            });

            await db.collection('applications').updateOne(
                { _id: app._id },
                { $set: { interviewFlow: updatedFlow } }
            );
        }
        console.log(`Updated ${apps.length} applications.`);

        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
migrate();
