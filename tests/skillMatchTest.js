const { calculateMatch } = require('../backend/utils/skillMatcher');

const testCases = [
    {
        name: 'Normal matching',
        candidate: ['React', 'JavaScript', 'Node.js'],
        required: ['React', 'JavaScript', 'TypeScript'],
        expected: {
            matchPercentage: 67,
            matchedSkills: ['React', 'JavaScript'],
            missingSkills: ['TypeScript']
        }
    },
    {
        name: 'Case insensitivity',
        candidate: ['react', 'JAVASCRIPT', 'node.js'],
        required: ['React', 'JavaScript'],
        expected: {
            matchPercentage: 100,
            matchedSkills: ['React', 'JavaScript'],
            missingSkills: []
        }
    },
    {
        name: 'Empty requirements',
        candidate: ['React'],
        required: [],
        expected: {
            matchPercentage: 100,
            matchedSkills: [],
            missingSkills: []
        }
    }
];

testCases.forEach(tc => {
    const result = calculateMatch(tc.candidate, tc.required);
    console.log(`Test: ${tc.name}`);
    console.log(`Result: ${JSON.stringify(result)}`);
    const success = result.matchPercentage === tc.expected.matchPercentage &&
        result.matchedSkills.length === tc.expected.matchedSkills.length &&
        result.missingSkills.length === tc.expected.missingSkills.length;
    console.log(`Status: ${success ? 'PASS' : 'FAIL'}`);
    console.log('---');
});
