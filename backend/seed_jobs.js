const mongoose = require('mongoose');
require('dotenv').config();

const Job = require('./models/Job');

const jobs = [
    // Frontend Roles
    {
        title: 'Senior Frontend Developer',
        company: 'TechFlow Solutions',
        description: 'Looking for a React expert to build modern, responsive UIs with cutting-edge technologies.',
        requiredSkills: ['React', 'JavaScript', 'Tailwind', 'CSS', 'TypeScript', 'Redux'],
        location: 'Remote',
        salary: '$100,000 - $140,000'
    },
    {
        title: 'UI/UX Developer',
        company: 'DesignHub Inc',
        description: 'Create beautiful user interfaces with React and modern design tools.',
        requiredSkills: ['React', 'JavaScript', 'Figma', 'CSS', 'HTML', 'UI/UX'],
        location: 'Austin, TX',
        salary: '$85,000 - $115,000'
    },
    {
        title: 'Frontend Engineer',
        company: 'StartupXYZ',
        description: 'Build next-generation web applications using Next.js and React.',
        requiredSkills: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind'],
        location: 'San Francisco, CA',
        salary: '$110,000 - $150,000'
    },

    // Backend Roles
    {
        title: 'Backend Engineer',
        company: 'DataStream Systems',
        description: 'Build robust, scalable APIs with Node.js and MongoDB.',
        requiredSkills: ['Node.js', 'MongoDB', 'Express', 'REST API', 'JavaScript'],
        location: 'New York, NY',
        salary: '$95,000 - $135,000'
    },
    {
        title: 'Senior Backend Developer',
        company: 'CloudTech Solutions',
        description: 'Design and implement microservices architecture with Node.js and AWS.',
        requiredSkills: ['Node.js', 'AWS', 'Docker', 'MongoDB', 'Kubernetes', 'Express'],
        location: 'Seattle, WA',
        salary: '$120,000 - $160,000'
    },
    {
        title: 'API Developer',
        company: 'DataFlow Inc',
        description: 'Create RESTful and GraphQL APIs for enterprise applications.',
        requiredSkills: ['Node.js', 'GraphQL', 'REST API', 'PostgreSQL', 'Express'],
        location: 'Remote',
        salary: '$90,000 - $125,000'
    },

    // Full Stack Roles
    {
        title: 'Full Stack Developer',
        company: 'InnovateAI',
        description: 'Join our team to build AI-powered job matching systems using modern tech stack.',
        requiredSkills: ['React', 'Node.js', 'Python', 'MongoDB', 'JavaScript'],
        location: 'San Francisco, CA',
        salary: '$105,000 - $155,000'
    },
    {
        title: 'Full Stack Engineer',
        company: 'WebSolutions Pro',
        description: 'Develop end-to-end web applications with MERN stack.',
        requiredSkills: ['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript', 'CSS'],
        location: 'Boston, MA',
        salary: '$95,000 - $130,000'
    },
    {
        title: 'Senior Full Stack Developer',
        company: 'TechGiants Corp',
        description: 'Lead development of enterprise-level applications with modern frameworks.',
        requiredSkills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'AWS', 'Docker'],
        location: 'Chicago, IL',
        salary: '$115,000 - $165,000'
    },

    // DevOps & Cloud Roles
    {
        title: 'DevOps Engineer',
        company: 'CloudScale Systems',
        description: 'Manage cloud infrastructure and CI/CD pipelines using AWS and Docker.',
        requiredSkills: ['AWS', 'Docker', 'Kubernetes', 'Jenkins', 'Terraform', 'Git'],
        location: 'Remote',
        salary: '$110,000 - $145,000'
    },
    {
        title: 'Cloud Solutions Architect',
        company: 'Enterprise Cloud Co',
        description: 'Design and implement scalable cloud solutions on AWS.',
        requiredSkills: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'Python'],
        location: 'Dallas, TX',
        salary: '$130,000 - $180,000'
    },

    // Data & ML Roles
    {
        title: 'Data Engineer',
        company: 'BigData Analytics',
        description: 'Build data pipelines and analytics systems using Python and SQL.',
        requiredSkills: ['Python', 'SQL', 'MongoDB', 'Pandas', 'AWS'],
        location: 'New York, NY',
        salary: '$100,000 - $140,000'
    },
    {
        title: 'Machine Learning Engineer',
        company: 'AI Innovations Lab',
        description: 'Develop and deploy ML models for production systems.',
        requiredSkills: ['Python', 'Machine Learning', 'Scikit-Learn', 'Pandas', 'AWS', 'Docker'],
        location: 'San Francisco, CA',
        salary: '$125,000 - $175,000'
    },
    {
        title: 'Data Scientist',
        company: 'Analytics Pro',
        description: 'Analyze complex datasets and build predictive models.',
        requiredSkills: ['Python', 'SQL', 'Machine Learning', 'Pandas', 'Scikit-Learn'],
        location: 'Remote',
        salary: '$110,000 - $150,000'
    },

    // Mobile Development
    {
        title: 'React Native Developer',
        company: 'MobileFirst Apps',
        description: 'Build cross-platform mobile applications using React Native.',
        requiredSkills: ['React', 'React Native', 'JavaScript', 'TypeScript', 'Mobile Development'],
        location: 'Los Angeles, CA',
        salary: '$95,000 - $130,000'
    },

    // QA & Testing
    {
        title: 'QA Automation Engineer',
        company: 'QualityTech Solutions',
        description: 'Develop automated testing frameworks using Jest and modern tools.',
        requiredSkills: ['JavaScript', 'Jest', 'Testing', 'Node.js', 'Agile'],
        location: 'Remote',
        salary: '$85,000 - $115,000'
    },

    // Project Management & Agile
    {
        title: 'Scrum Master',
        company: 'AgileWorks Inc',
        description: 'Lead agile teams and facilitate scrum ceremonies for software projects.',
        requiredSkills: ['Agile', 'Scrum', 'Project Management', 'Communication'],
        location: 'Denver, CO',
        salary: '$90,000 - $120,000'
    },

    // Junior Roles
    {
        title: 'Junior Frontend Developer',
        company: 'StartupHub',
        description: 'Entry-level position for developers passionate about React and modern web.',
        requiredSkills: ['React', 'JavaScript', 'HTML', 'CSS', 'Git'],
        location: 'Remote',
        salary: '$60,000 - $80,000'
    },
    {
        title: 'Junior Full Stack Developer',
        company: 'CodeAcademy Solutions',
        description: 'Learn and grow with our team building web applications.',
        requiredSkills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Git'],
        location: 'Portland, OR',
        salary: '$65,000 - $85,000'
    },

    // Specialized Roles
    {
        title: 'GraphQL Developer',
        company: 'API Masters',
        description: 'Build modern GraphQL APIs and integrate with frontend applications.',
        requiredSkills: ['GraphQL', 'Node.js', 'JavaScript', 'React', 'MongoDB'],
        location: 'Remote',
        salary: '$100,000 - $135,000'
    },
    {
        title: 'TypeScript Developer',
        company: 'TypeSafe Solutions',
        description: 'Develop type-safe applications using TypeScript and modern frameworks.',
        requiredSkills: ['TypeScript', 'React', 'Node.js', 'JavaScript', 'Git'],
        location: 'Miami, FL',
        salary: '$95,000 - $130,000'
    },
    {
        title: 'Firebase Developer',
        company: 'RealTime Apps Co',
        description: 'Build real-time applications using Firebase and React.',
        requiredSkills: ['Firebase', 'React', 'JavaScript', 'Node.js', 'NoSQL'],
        location: 'Remote',
        salary: '$90,000 - $120,000'
    },

    // Additional Diverse Roles
    {
        title: 'Solutions Architect',
        company: 'Enterprise Systems Inc',
        description: 'Design comprehensive technical solutions for enterprise clients.',
        requiredSkills: ['AWS', 'Node.js', 'MongoDB', 'Docker', 'Kubernetes', 'System Design'],
        location: 'Washington, DC',
        salary: '$135,000 - $185,000'
    },
    {
        title: 'Platform Engineer',
        company: 'Infrastructure Pro',
        description: 'Build and maintain internal developer platforms and tools.',
        requiredSkills: ['Docker', 'Kubernetes', 'AWS', 'Python', 'Terraform', 'Git'],
        location: 'Remote',
        salary: '$115,000 - $155,000'
    },
    {
        title: 'Software Engineer',
        company: 'Tech Innovations',
        description: 'General software engineering role working across the full stack.',
        requiredSkills: ['JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'Git'],
        location: 'Atlanta, GA',
        salary: '$90,000 - $125,000'
    }
];

async function seedJobs() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB connected...');

        // Clear existing jobs
        await Job.deleteMany({});
        console.log('Cleared existing jobs');

        // Insert new jobs
        const result = await Job.insertMany(jobs);
        console.log(`✅ Successfully added ${result.length} jobs to the database!`);

        // Display summary
        console.log('\n📊 Job Summary:');
        console.log(`- Total Jobs: ${result.length}`);
        console.log(`- Companies: ${new Set(jobs.map(j => j.company)).size}`);
        console.log(`- Remote Jobs: ${jobs.filter(j => j.location === 'Remote').length}`);

        mongoose.connection.close();
        console.log('\n✅ Database connection closed');
    } catch (err) {
        console.error('❌ Error seeding jobs:', err);
        process.exit(1);
    }
}

seedJobs();
