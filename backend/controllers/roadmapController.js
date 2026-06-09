const roadmapData = require('../data/roadmapData');
const itRoles = require('../data/itRoles');

exports.getRoadmapByRole = async (req, res) => {
    try {
        const { role } = req.params;
        const slug = role.toLowerCase().replace(/\s+/g, '-');

        let roadmap = roadmapData[slug];

        if (!roadmap) {
            // Fallback: Try to find the role in itRoles and construct a basic roadmap
            let foundRole = null;
            Object.values(itRoles).forEach(categoryRoles => {
                const r = categoryRoles.find(item => item.role.toLowerCase().replace(/\s+/g, '-') === slug);
                if (r) foundRole = r;
            });

            if (foundRole) {
                roadmap = {
                    roleName: foundRole.role,
                    requiredSkills: foundRole.skills,
                    roadmapSteps: [
                        {
                            step: 'Step 1: Foundational Skills',
                            title: 'Basics',
                            description: 'Master the fundamental skills required for this role.',
                            skills: foundRole.skills.slice(0, 3).map(s => ({
                                name: s,
                                url: `https://www.google.com/search?q=learn+${s.toLowerCase()}+official+documentation`
                            }))
                        },
                        {
                            step: 'Step 2: Core Development',
                            title: 'Core',
                            description: 'Focus on the primary tools and frameworks.',
                            skills: foundRole.skills.slice(3, 6).map(s => ({
                                name: s,
                                url: `https://www.google.com/search?q=learn+${s.toLowerCase()}+official+documentation`
                            }))
                        },
                        {
                            step: 'Step 3: Advanced Concepts',
                            title: 'Advanced',
                            description: 'Deep dive into specialized topics.',
                            skills: foundRole.skills.slice(6).map(s => ({
                                name: s,
                                url: `https://www.google.com/search?q=learn+${s.toLowerCase()}+official+documentation`
                            }))
                        }
                    ],
                    beginnerSkills: foundRole.skills.slice(0, 3),
                    intermediateSkills: foundRole.skills.slice(3, 5),
                    advancedSkills: foundRole.skills.slice(5),
                    recommendedTools: [
                        { name: 'Debugger', url: 'https://developer.mozilla.org/en-US/docs/Learn/Common_questions/What_are_browser_developer_tools' },
                        { name: 'Official Documentation', url: 'https://docs.microsoft.com/en-us/' },
                        { name: 'IDE (VS Code)', url: 'https://code.visualstudio.com/' }
                    ],
                    tutorialUrl: `https://www.google.com/search?q=best+${slug}+tutorials+2024`
                };
            }
        }

        if (!roadmap) {
            return res.status(404).json({ msg: 'Roadmap not found for this role.' });
        }

        res.json(roadmap);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
