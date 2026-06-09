const parserMaps = require('../data/parserMaps');

class ResumeParser {
    constructor(text) {
        this.rawText = text;
        this.normalizedText = this.normalizeText(text);
        this.lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        this.sections = this.splitIntoSections();
    }

    /**
     * Basic text cleaning
     */
    normalizeText(text) {
        return text.toLowerCase()
            .replace(/[^a-z0-9+#.\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    /**
     * Identifies sections in the resume by looking for known headers
     */
    splitIntoSections() {
        const sectionsData = {};
        const sectionKeywords = parserMaps.sections;
        let currentSection = 'Header';
        sectionsData[currentSection] = [];

        for (const line of this.lines) {
            let found = false;
            // Check if line is a section header
            for (const [sectionKey, aliases] of Object.entries(sectionKeywords)) {
                if (aliases.some(alias => new RegExp(`^${alias}\\s*:?$`, 'i').test(line))) {
                    currentSection = sectionKey;
                    sectionsData[currentSection] = [];
                    found = true;
                    break;
                }
            }

            if (!found) {
                sectionsData[currentSection].push(line);
            }
        }

        // Convert line arrays to strings
        for (const key in sectionsData) {
            sectionsData[key] = sectionsData[key].join('\n');
        }

        return sectionsData;
    }

    /**
     * Extracts Name from the first few lines
     */
    extractName() {
        const nameExcludes = /experience|education|skills|summary|curriculum|vitae|resume|engineer|developer|designer|manager|contact|profile|about|me/i;
        for (let i = 0; i < Math.min(this.lines.length, 5); i++) {
            const line = this.lines[i];
            if (line.length > 2 && line.length < 40 && !nameExcludes.test(line)) {
                return { value: line, confidence: 90 };
            }
        }
        return { value: "not found", confidence: 0 };
    }

    /**
     * Extracts Email using regex (Robust search across entire text)
     */
    extractEmail() {
        // Requested robust email regex
        const emailRegex = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

        // 1. Pre-process text to handle common spacing issues around @ and .
        // Example: "name @ domain . com" -> "name@domain.com"
        const preProcessText = this.rawText.replace(/([a-zA-Z0-9._%+-]+)\s*@\s*([a-zA-Z0-9.-]+)\s*\.\s*([a-zA-Z]{2,})/g, '$1@$2.$3');

        let emails = preProcessText.match(emailRegex) || [];

        if (emails.length === 0) {
            // Fallback: search in original text
            emails = this.rawText.match(emailRegex) || [];
        }

        // Clean trailing punctuation (e.g., if email is at end of sentence)
        const cleanedEmails = emails.map(email => {
            return email.trim().replace(/[.,;:\-\|]+$/, '').trim();
        });

        const finalEmail = cleanedEmails[0] || "not found";

        return {
            value: finalEmail,
            confidence: finalEmail !== "not found" ? 100 : 0
        };
    }

    /**
     * Extracts Phone using regex
     */
    extractPhone() {
        const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
        const phones = this.rawText.match(phoneRegex) || [];
        return { value: phones[0] || "not found", confidence: phones.length > 0 ? 95 : 0 };
    }

    /**
     * Extracts and normalizes skills from all sections
     */
    extractSkills(skillLibrary = []) {
        const allText = this.rawText.toLowerCase();
        const foundRawSkills = new Set();
        const foundNormalizedSkills = new Set();

        // Use provided library + our maps
        const combinedLibrary = [...new Set([...skillLibrary, ...Object.keys(parserMaps.skillMap)])];

        for (const skill of combinedLibrary) {
            const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = /[^a-zA-Z0-9]/.test(skill)
                ? new RegExp(`(?:^|[^a-zA-Z0-9])${escapedSkill}(?=[^a-zA-Z0-9]|$)`, 'i')
                : new RegExp(`\\b${escapedSkill}\\b`, 'i');

            if (regex.test(allText)) {
                foundRawSkills.add(skill);
                // Map to normalized form
                const normalized = parserMaps.skillMap[skill.toLowerCase()] || skill;
                foundNormalizedSkills.add(normalized);
            }
        }

        return {
            raw: Array.from(foundRawSkills),
            normalized: Array.from(foundNormalizedSkills),
            confidence: foundNormalizedSkills.size > 0 ? 95 : 0
        };
    }

    /**
     * Extracts structured education entries
     */
    extractEducation() {
        const eduSection = this.sections.education || '';
        const lines = (eduSection + '\n' + this.rawText).split('\n'); // Look in section first, then global
        const entries = [];
        const seenLines = new Set();

        const yearRegex = /\b(19|20)\d{2}\b/g;
        const rangeRegex = /\b((?:19|20)\d{2})\s*(?:-|to)\s*((?:19|20)\d{2}|Present|Current)\b/i;

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line || seenLines.has(line)) continue;

            const entry = this.parseEducationLine(line);
            if (entry) {
                // If years missing on current line, look ahead 2 lines for context
                if (!entry.passoutYear) {
                    for (let j = 1; j <= 2; j++) {
                        if (i + j < lines.length) {
                            const nextLine = lines[i + j].trim();
                            const yearMatch = nextLine.match(yearRegex);
                            if (yearMatch) {
                                const rangeMatch = nextLine.match(rangeRegex);
                                if (rangeMatch) {
                                    entry.startYear = rangeMatch[1];
                                    entry.passoutYear = rangeMatch[2];
                                } else {
                                    entry.passoutYear = yearMatch[yearMatch.length - 1];
                                }
                                if (nextLine.toLowerCase().includes('expected') || nextLine.toLowerCase().includes('pursuing')) {
                                    entry.status = 'pursuing';
                                }
                                break;
                            }
                        }
                    }
                }
                seenLines.add(line);
                entries.push(entry);
            }
        }

        // Deduplicate and filter noise
        const uniqueEntries = entries.filter((obj, index, self) =>
            index === self.findIndex((t) => (t.degree === obj.degree && t.passoutYear === obj.passoutYear))
        );

        return uniqueEntries;
    }

    parseEducationLine(line) {
        const lowerLine = line.toLowerCase();
        let degree = null;
        let eduLevel = null;
        let spec = null;

        // Check for degree aliases
        for (const [alias, fullDegree] of Object.entries(parserMaps.degreeMap)) {
            const regex = new RegExp(`\\b${alias.replace('.', '\\.')}\\b`, 'i');
            if (regex.test(lowerLine)) {
                degree = fullDegree;
                break;
            }
        }

        if (!degree) return null;

        // Check for education level
        for (const level of parserMaps.educationLevels) {
            if (level.aliases.some(alias => new RegExp(`\\b${alias.replace('.', '\\.')}\\b`, 'i').test(lowerLine))) {
                eduLevel = level.name;
                break;
            }
        }

        // Extract years
        const years = line.match(/\b(19|20)\d{2}\b/g);
        let startYear = null;
        let passoutYear = null;
        let status = 'completed';

        if (years) {
            if (years.length >= 2) {
                startYear = years[0];
                passoutYear = years[1];
            } else {
                passoutYear = years[0];
            }
        }

        if (lowerLine.includes('expected') || lowerLine.includes('pursuing')) {
            status = 'pursuing';
        }

        // Simple specialization heuristic (text after degree)
        const specMatch = line.match(/(?:in|of|specialize in)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3})/i);
        if (specMatch) spec = specMatch[1];

        return {
            raw: line,
            degree: degree,
            educationLevel: eduLevel || 'Undergraduate',
            specialization: spec || 'General',
            startYear: startYear,
            passoutYear: passoutYear,
            status: status
        };
    }

    /**
     * Extracts total experience in years
     */
    extractExperience() {
        const expRegex = /(\d+(?:\.\d+)?)\+?\s*(?:years|yrs?)(?:\s+(?:of\s+)?(?:total\s+)?experience)?/gi;
        const matches = this.rawText.match(expRegex);
        if (matches) {
            const num = matches[0].match(/\d+(\.\d+)?/);
            return { value: num ? num[0] : "0", confidence: 90 };
        }
        return { value: "0", confidence: 10 };
    }

    /**
     * Fallback to search for year labels anywhere in text
     */
    extractGlobalPassoutYear() {
        // 1. Check for explicit labels: "Graduation: 2024"
        const labels = parserMaps.passoutLabels || [];
        for (const label of labels) {
            const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`${escaped}\\s*[:\\-]?\\s*(\\d{4})`, 'i');
            const match = this.rawText.match(regex);
            if (match) return match[1];
        }

        // 2. Check for ranges: "2021-2024" anywhere
        const rangeRegex = /\b(?:19|20)\d{2}\s*(?:-|to)\s*((?:19|20)\d{2})\b/g;
        let lastYearFromRange = 0;
        let rMatch;
        while ((rMatch = rangeRegex.exec(this.rawText)) !== null) {
            const endYear = parseInt(rMatch[2]);
            if (endYear > lastYearFromRange && endYear < 2035) {
                lastYearFromRange = endYear;
            }
        }
        if (lastYearFromRange > 0) return lastYearFromRange.toString();

        return "not found";
    }

    /**
     * Full Analysis Pipeline
     */
    analyze(skillLibrary = []) {
        const skillsExtracted = this.extractSkills(skillLibrary);
        const education = this.extractEducation();

        // Find highest degree for summary
        const topEducation = education.sort((a, b) => {
            const order = ['Doctorate', 'Postgraduate', 'Undergraduate', 'Diploma', 'Secondary', 'Primary'];
            return order.indexOf(a.educationLevel) - order.indexOf(b.educationLevel);
        })[0];

        // Improve passoutYear: 
        // 1. Prefer year from topEducation
        let passoutYear = topEducation?.passoutYear;

        // 2. If not found, check any other education entries (like HSC or Diploma)
        if (!passoutYear || passoutYear === "not found") {
            const yearInEntries = education.find(e => e.passoutYear && e.passoutYear !== "not found")?.passoutYear;
            if (yearInEntries) passoutYear = yearInEntries;
        }

        // 3. Fallback to global scan
        if (!passoutYear || passoutYear === "not found") {
            const globalYear = this.extractGlobalPassoutYear();
            if (globalYear !== "not found") passoutYear = globalYear;
        }

        return {
            name: this.extractName(),
            email: this.extractEmail(),
            phone: this.extractPhone(),
            skills: skillsExtracted,
            education: education,
            totalExperience: this.extractExperience(),
            highestDegree: topEducation ? topEducation.degree : "not found",
            highestEducationLevel: topEducation ? topEducation.educationLevel : "not found",
            passoutYear: passoutYear || "not found"
        };
    }
}

module.exports = ResumeParser;
