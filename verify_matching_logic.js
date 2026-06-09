const { calculateMatch } = require('./backend/utils/skillMatcher');

// Test Case 1: Perfect Match
const res1 = calculateMatch(['Node.js', 'React', 'MongoDB'], ['Node.js', 'React', 'MongoDB']);
console.log('Test 1 (Perfect Match):', res1.matchPercentage === 100 ? 'PASS' : 'FAIL', `(${res1.matchPercentage}%)`);

// Test Case 2: Partial Match (2/3 = 67%)
const res2 = calculateMatch(['Node.js', 'React'], ['Node.js', 'React', 'MongoDB']);
console.log('Test 2 (Partial Match 67%):', res2.matchPercentage === 67 ? 'PASS' : 'FAIL', `(${res2.matchPercentage}%)`);

// Test Case 3: Partial Match (2/4 = 50%)
const res3 = calculateMatch(['Node.js', 'React'], ['Node.js', 'React', 'MongoDB', 'Docker']);
console.log('Test 3 (Partial Match 50%):', res3.matchPercentage === 50 ? 'PASS' : 'FAIL', `(${res3.matchPercentage}%)`);

// Test Case 4: Threshold Check (70%)
// 3/4 = 75% (PASS)
const res4 = calculateMatch(['Node.js', 'React', 'MongoDB'], ['Node.js', 'React', 'MongoDB', 'Docker']);
console.log('Test 4 (75% > 70%):', res4.matchPercentage >= 70 ? 'PASS' : 'FAIL', `(${res4.matchPercentage}%)`);

// 2/3 = 67% (FAIL threshold)
const res5 = calculateMatch(['Node.js', 'React'], ['Node.js', 'React', 'MongoDB']);
console.log('Test 5 (67% < 70%):', res5.matchPercentage < 70 ? 'PASS' : 'FAIL', `(${res5.matchPercentage}%)`);

// Test Case 6: Case Sensitivity
const res6 = calculateMatch(['node.js', 'REACT'], ['Node.js', 'React']);
console.log('Test 6 (Case Sensitivity):', res6.matchPercentage === 100 ? 'PASS' : 'FAIL', `(${res6.matchPercentage}%)`);

// Test Case 7: Empty Skills
const res7 = calculateMatch([], ['Node.js']);
console.log('Test 7 (Empty Skills):', res7.matchPercentage === 0 ? 'PASS' : 'FAIL', `(${res7.matchPercentage}%)`);
