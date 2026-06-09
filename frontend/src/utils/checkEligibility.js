export const checkEligibility = (job, resume) => {
    if (!resume || !resume.analysisResults) {
        return { isEligible: true, reason: '' };
    }

    const { analysisResults } = resume;

    // --- 1. Robust Education Level Check ---
    if (job.educationLevel && job.educationLevel !== 'Any') {
        const levels = ['Primary', 'Secondary', 'Diploma', 'Undergraduate', 'Postgraduate', 'Doctorate'];
        const userLevel = analysisResults.highestEducationLevel || 'Undergraduate';
        const jobLevel = job.educationLevel;

        const userIdx = levels.indexOf(userLevel);
        const jobIdx = levels.indexOf(jobLevel);

        if (userIdx < jobIdx && jobIdx !== -1) {
            return {
                isEligible: false,
                reason: `Requires ${jobLevel} qualification (Detected: ${userLevel})`
            };
        }
    }

    // --- 2. Advanced Degree/Specialization Match ---
    if (job.educationRequirements && job.educationRequirements.length > 0) {
        let hasEligibleDegree = false;
        const userEducationEntries = analysisResults.education || [];

        for (const req of job.educationRequirements) {
            const reqDegree = (req.degree || '').toLowerCase().replace(/\./g, '');
            const reqSpec = (req.specialization || '').toLowerCase();

            const match = userEducationEntries.some(edu => {
                const eduDegree = (edu.degree || '').toLowerCase().replace(/\./g, '');
                const eduSpec = (edu.specialization || '').toLowerCase();

                const degreeMatch = eduDegree.includes(reqDegree) || reqDegree.includes(eduDegree);
                const specMatch = !reqSpec || eduSpec.includes(reqSpec) || eduSpec === 'general';

                return degreeMatch && specMatch;
            });

            if (match) {
                hasEligibleDegree = true;
                break;
            }
        }

        const isStrict = job.educationRequirements.some(r => r.isRequired);
        if (isStrict && !hasEligibleDegree) {
            return {
                isEligible: false,
                reason: `Specific degree requirements not met (Requires: ${job.educationRequirements[0].degree})`
            };
        }
    }

    // --- 3. Passout Year Verification ---
    const jobPassout = job.passoutYear || job.minPassingYear;
    const jobMaxYear = job.maxPassingYear;

    if (jobPassout || jobMaxYear) {
        const userYearStr = analysisResults.passoutYear;
        const userYear = parseInt(userYearStr);
        const hasYear = !isNaN(userYear) && userYearStr !== 'not found';

        if (!hasYear) {
            // Only fail if the job strictly requires a year
            return {
                isEligible: false,
                reason: "Graduation year or batch information not found in resume"
            };
        }

        // Check Min Year
        if (jobPassout && userYear < parseInt(jobPassout)) {
            return {
                isEligible: false,
                reason: `Graduation batch must be ${jobPassout} or later (Detected: ${userYear})`
            };
        }

        // Check Max Year
        if (jobMaxYear && userYear > parseInt(jobMaxYear)) {
            return {
                isEligible: false,
                reason: `Graduation batch must be ${jobMaxYear} or earlier (Detected: ${userYear})`
            };
        }
    }

    // --- 4. Experience Validation ---
    const minExp = parseInt(job.minExperienceYears || job.experience) || 0;
    if (minExp > 0) {
        const expVal = analysisResults.experience || "0";
        const userExp = parseInt(expVal.match(/\d+/) || [0]);

        if (userExp < minExp) {
            return {
                isEligible: false,
                reason: `Requires ${minExp}+ years of experience (Detected: ${userExp})`
            };
        }
    }

    return { isEligible: true, reason: '' };
};
