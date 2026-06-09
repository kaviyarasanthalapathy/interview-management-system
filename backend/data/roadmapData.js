const roadmapData = {
    'frontend-developer': {
        roleName: 'Frontend Developer',
        requiredSkills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Tailwind CSS'],
        roadmapSteps: [
            {
                step: 'Step 1: The Basics',
                title: 'Foundation',
                description: 'Master the core building blocks of the web.',
                skills: [
                    { name: 'HTML5 (Semantic)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
                    { name: 'CSS3 (Flexbox/Grid)', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
                    { name: 'JavaScript (ES6+)', url: 'https://javascript.info/' }
                ]
            },
            {
                step: 'Step 2: Version Control & Package Managers',
                title: 'Workflow',
                description: 'Learn how to manage your code and dependencies.',
                skills: [
                    { name: 'Git', url: 'https://git-scm.com/doc' },
                    { name: 'GitHub', url: 'https://docs.github.com/' },
                    { name: 'NPM / Yarn', url: 'https://docs.npmjs.com/' }
                ]
            },
            {
                step: 'Step 3: Frontend Frameworks',
                title: 'Building Modern UIs',
                description: 'Pick a framework to build complex applications.',
                skills: [
                    { name: 'React', url: 'https://react.dev/' },
                    { name: 'Redux / Context API', url: 'https://redux.js.org/' },
                    { name: 'React Router', url: 'https://reactrouter.com/' }
                ]
            },
            {
                step: 'Step 4: Styling & UI Components',
                title: 'Polishing',
                description: 'Style your apps efficiently.',
                skills: [
                    { name: 'Tailwind CSS', url: 'https://tailwindcss.com/' },
                    { name: 'Material UI / Shadcn UI', url: 'https://mui.com/' },
                    { name: 'Responsive Design', url: 'https://web.dev/responsive-web-design-basics/' }
                ]
            },
            {
                step: 'Step 5: Testing & Deployment',
                title: 'Quality & Delivery',
                description: 'Deploy your applications to the cloud.',
                skills: [
                    { name: 'Jest / Cypress', url: 'https://jestjs.io/' },
                    { name: 'Vercel / Netlify', url: 'https://vercel.com/' },
                    { name: 'CI/CD Basics', url: 'https://about.gitlab.com/topics/ci-cd/' }
                ]
            }
        ],
        beginnerSkills: ['HTML', 'CSS', 'Basic JS'],
        intermediateSkills: ['React', 'TypeScript', 'State Management'],
        advancedSkills: ['Performance Optimization', 'Advanced Patterns', 'Micro-Frontends'],
        recommendedTools: [
            { name: 'VS Code', url: 'https://code.visualstudio.com/' },
            { name: 'Chrome DevTools', url: 'https://developer.chrome.com/docs/devtools/' },
            { name: 'Postman', url: 'https://www.postman.com/' }
        ],
        tutorialUrl: 'https://roadmap.sh/frontend'
    },
    'backend-developer': {
        roleName: 'Backend Developer',
        requiredSkills: ['Node.js', 'Express', 'MongoDB', 'SQL', 'Docker', 'Redis'],
        roadmapSteps: [
            {
                step: 'Step 1: Programming Language',
                title: 'Core Language',
                description: 'Master a backend language.',
                skills: [
                    { name: 'Node.js', url: 'https://nodejs.org/en/docs/' },
                    { name: 'Python', url: 'https://docs.python.org/3/' },
                    { name: 'Java', url: 'https://docs.oracle.com/en/java/' }
                ]
            },
            {
                step: 'Step 2: Databases',
                title: 'Storage',
                description: 'Learn how to store and manage data.',
                skills: [
                    { name: 'SQL (PostgreSQL / MySQL)', url: 'https://www.postgresqltutorial.com/' },
                    { name: 'NoSQL (MongoDB)', url: 'https://www.mongodb.com/docs/' },
                    { name: 'Redis (Caching)', url: 'https://redis.io/documentation' }
                ]
            },
            {
                step: 'Step 3: API Development',
                title: 'Communication',
                description: 'Build robust RESTful or GraphQL APIs.',
                skills: [
                    { name: 'Express.js', url: 'https://expressjs.com/' },
                    { name: 'REST API Design', url: 'https://restfulapi.net/' },
                    { name: 'Authentication (JWT)', url: 'https://jwt.io/introduction/' }
                ]
            },
            {
                step: 'Step 4: DevOps & Containers',
                title: 'Infrastructure',
                description: 'Package and deploy your services.',
                skills: [
                    { name: 'Docker', url: 'https://docs.docker.com/' },
                    { name: 'Kubernetes', url: 'https://kubernetes.io/docs/' },
                    { name: 'Linux Basics', url: 'https://linuxjourney.com/' }
                ]
            },
            {
                step: 'Step 5: Cloud & Monitoring',
                title: 'Scale',
                description: 'Manage production environments.',
                skills: [
                    { name: 'AWS / GCP / Azure', url: 'https://aws.amazon.com/getting-started/' },
                    { name: 'Logging (Winston)', url: 'https://github.com/winstonjs/winston' },
                    { name: 'Monitoring (Prometheus)', url: 'https://prometheus.io/docs/introduction/overview/' }
                ]
            }
        ],
        beginnerSkills: ['Basic Programming', 'HTTP Basics', 'JSON'],
        intermediateSkills: ['Database Design', 'Auth Patterns', 'Testing'],
        advancedSkills: ['System Design', 'Scalability', 'Security Hardening'],
        recommendedTools: [
            { name: 'Postman', url: 'https://www.postman.com/' },
            { name: 'Docker Desktop', url: 'https://www.docker.com/products/docker-desktop/' },
            { name: 'MongoDB Compass', url: 'https://www.mongodb.com/products/tools/compass' }
        ],
        tutorialUrl: 'https://roadmap.sh/backend'
    },
    'full-stack-developer': {
        roleName: 'Full Stack Developer',
        requiredSkills: ['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript', 'Docker'],
        roadmapSteps: [
            {
                step: 'Step 1: Frontend Basics',
                title: 'The UI',
                description: 'Build the visual part of the application.',
                skills: [
                    { name: 'HTML', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
                    { name: 'CSS', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
                    { name: 'JavaScript', url: 'https://javascript.info/' }
                ]
            },
            {
                step: 'Step 2: Backend & Database',
                title: 'The Brain',
                description: 'Connect your interface to data.',
                skills: [
                    { name: 'Node.js', url: 'https://nodejs.org/en/docs/' },
                    { name: 'Express', url: 'https://expressjs.com/' },
                    { name: 'MongoDB', url: 'https://www.mongodb.com/docs/' }
                ]
            },
            {
                step: 'Step 3: Framework Mastery',
                title: 'Productivity',
                description: 'Use modern libraries for scale.',
                skills: [
                    { name: 'React', url: 'https://react.dev/' },
                    { name: 'Next.js', url: 'https://nextjs.org/docs' },
                    { name: 'Tailwind CSS', url: 'https://tailwindcss.com/' }
                ]
            },
            {
                step: 'Step 4: Deployment & DevOps',
                title: 'Launch',
                description: 'Take your product to the world.',
                skills: [
                    { name: 'Docker', url: 'https://docs.docker.com/' },
                    { name: 'AWS / DigitalOcean', url: 'https://aws.amazon.com/getting-started/' },
                    { name: 'CI/CD', url: 'https://about.gitlab.com/topics/ci-cd/' }
                ]
            },
            {
                step: 'Step 5: Architecture',
                title: 'Scale',
                description: 'Design systems that grow.',
                skills: [
                    { name: 'Microservices', url: 'https://microservices.io/' },
                    { name: 'GraphQL', url: 'https://graphql.org/learn/' },
                    { name: 'Security Best Practices', url: 'https://owasp.org/www-project-top-ten/' }
                ]
            }
        ],
        beginnerSkills: ['HTML/CSS/JS', 'Node Basics'],
        intermediateSkills: ['React', 'Full Stack Project', 'Database Relations'],
        advancedSkills: ['Cloud Architecture', 'Real-time (Socket.io)', 'Performance'],
        recommendedTools: [
            { name: 'VS Code', url: 'https://code.visualstudio.com/' },
            { name: 'GitHub', url: 'https://github.com/' },
            { name: 'Vercel', url: 'https://vercel.com/' }
        ],
        tutorialUrl: 'https://roadmap.sh/full-stack'
    }
};

module.exports = roadmapData;
