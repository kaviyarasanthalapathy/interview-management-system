exports.calculateMatch = (candidateSkills, requiredSkills, rawText = "", job = null, extracted_fields = null) => {
    if (!requiredSkills || requiredSkills.length === 0) {
        return { matchPercentage: 100, matchedSkills: [], missingSkills: [], status: "MATCH_FOUND" };
    }

    const parserMaps = require('../data/parserMaps');

    // Normalize both for comparison
    const normalize = (s) => parserMaps.skillMap[s.toLowerCase()] || s.toLowerCase();
    const normalizedCandidateSkills = candidateSkills.map(normalize);
    const normalizedRequiredSkills = requiredSkills.map(normalize);

    const matchedSkills = requiredSkills.filter(skill => {
        const normReq = normalize(skill);
        // Check in pre-extracted normalized skills
        if (normalizedCandidateSkills.includes(normReq)) return true;

        // Fallback: check raw text with boundary regex
        const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${escaped}\\b`, 'i');
        return regex.test(rawText.toLowerCase());
    });

    const missingSkills = requiredSkills.filter(skill =>
        !matchedSkills.some(ms => normalize(ms) === normalize(skill))
    );

    let matchPercentage = Math.round((matchedSkills.length / requiredSkills.length) * 100);

    // --- STRUCTURAL MODIFIERS ---
    if (job && extracted_fields) {
        let modifiers = 0;

        // 1. Education Level Match
        if (job.educationLevel && extracted_fields.highestEducationLevel) {
            const levels = ['Primary', 'Secondary', 'Diploma', 'Undergraduate', 'Postgraduate', 'Doctorate'];
            const jobIdx = levels.indexOf(job.educationLevel);
            const candIdx = levels.indexOf(extracted_fields.highestEducationLevel);

            if (candIdx >= jobIdx && jobIdx !== -1) {
                modifiers += 10; // Bonus for meeting or exceeding education requirements
            } else if (jobIdx !== -1 && candIdx < jobIdx) {
                modifiers -= 15; // Penalty for not meeting education requirement
            }
        }

        // 2. Experience Match
        if (job.experience !== undefined) {
            const reqExp = parseInt(job.experience) || 0;
            const candExp = parseInt(extracted_fields.totalExperience?.value) || 0;

            if (candExp >= reqExp && reqExp > 0) {
                modifiers += 15;
            } else if (reqExp > 0 && candExp < reqExp) {
                modifiers -= 10;
            }
        }

        // 3. Passout Year Match (if job specifies a range or specific year in description)
        if (extracted_fields.passoutYear && extracted_fields.passoutYear !== "not found") {
            const gradYear = parseInt(extracted_fields.passoutYear);
            // Example: If job title mentions "2024 Batch"
            if (job.title.includes(gradYear.toString()) || (job.description && job.description.includes(gradYear.toString()))) {
                modifiers += 10;
            }
        }

        matchPercentage += modifiers;
    }

    // Cap results
    matchPercentage = Math.max(0, Math.min(100, matchPercentage));

    return {
        matchPercentage,
        matchedSkills,
        missingSkills,
        status: matchPercentage > 50 ? "STRONG_MATCH" : (matchPercentage > 20 ? "POTENTIAL_MATCH" : "NO_MATCH")
    };
};
