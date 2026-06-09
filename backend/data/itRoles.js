const itRoles = {
    'Software Development': [
        { role: 'Frontend Developer', skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Vue.js', 'Angular', 'TypeScript', 'Responsive Design'] },
        { role: 'Backend Developer', skills: ['Node.js', 'Express', 'Python', 'Java', 'PHP', 'Ruby on Rails', 'SQL', 'NoSQL', 'REST API'] },
        { role: 'Full Stack Developer', skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'MongoDB', 'PostgreSQL', 'Git'] },
        { role: 'Mobile App Developer', skills: ['React Native', 'Flutter', 'Swift', 'Kotlin', 'iOS Development', 'Android Development'] },
        { role: 'Desktop Application Developer', skills: ['C#', '.NET', 'Java', 'C++', 'Qt', 'Electron', 'WPF'] },
        { role: 'Software Architect', skills: ['System Design', 'Microservices', 'Clean Architecture', 'Scalability', 'Design Patterns'] },
        { role: 'Game Developer', skills: ['Unity', 'C#', 'C++', 'Unreal Engine', 'Game Design', '3D Modeling'] },
        { role: 'Embedded Systems Engineer', skills: ['C', 'C++', 'RTOS', 'Microcontrollers', 'Firmware', 'Assembly'] }
    ],
    'Data & AI': [
        { role: 'Data Scientist', skills: ['Python', 'R', 'Machine Learning', 'Statistics', 'Pandas', 'NumPy', 'Scikit-Learn'] },
        { role: 'Data Analyst', skills: ['SQL', 'Excel', 'Tableau', 'Power BI', 'Data Visualization', 'Python'] },
        { role: 'AI / ML Engineer', skills: ['Python', 'TensorFlow', 'PyTorch', 'Deep Learning', 'Neural Networks', 'NLP'] },
        { role: 'Data Engineer', skills: ['Python', 'SQL', 'Spark', 'Hadoop', 'ETL', 'Airflow', 'Big Data'] },
        { role: 'BI Developer', skills: ['SQL Server', 'Power BI', 'ETL', 'Data Modeling', 'Tableau', 'SSIS'] },
        { role: 'MLOps Engineer', skills: ['MLflow', 'Docker', 'Kubernetes', 'CI/CD for ML', 'Python', 'Cloud Platforms'] }
    ],
    'Cloud & DevOps': [
        { role: 'DevOps Engineer', skills: ['Docker', 'Kubernetes', 'Jenkins', 'Terraform', 'CI/CD', 'Ansible', 'Linux'] },
        { role: 'Cloud Engineer', skills: ['AWS', 'Azure', 'GCP', 'Cloud Computing', 'Serverless', 'Infrastructure as Code'] },
        { role: 'SRE (Site Reliability Engineer)', skills: ['Monitoring', 'Automation', 'Python', 'Go', 'Incidence Response', 'Linux'] },
        { role: 'Platform Engineer', skills: ['Internal Developer Platforms', 'Kubernetes', 'Cloud Native', 'Go', 'Infrastructure'] },
        { role: 'Cloud Architect', skills: ['Cloud Strategy', 'Governance', 'Security', 'Scalable Architecture', 'AWS/Azure/GCP'] }
    ],
    'Cybersecurity': [
        { role: 'Cybersecurity Analyst', skills: ['Vulnerability Assessment', 'Firewalls', 'SIEM', 'Network Security', 'Incident Response'] },
        { role: 'Ethical Hacker', skills: ['Penetration Testing', 'Metasploit', 'Burp Suite', 'Network Hacking', 'Security Auditing'] },
        { role: 'Security Engineer', skills: ['Encryption', 'Identity Access Management', 'VPN', 'Zero Trust', 'Cloud Security'] },
        { role: 'Information Security Manager', skills: ['Risk Management', 'Compliance', 'ISO 27001', 'Security Awareness', 'Governance'] },
        { role: 'Security Architect', skills: ['Network Security Design', 'Cryptography', 'Identity Management', 'Threat Modeling'] }
    ],
    'UI/UX & Design': [
        { role: 'UI Designer', skills: ['Figma', 'Adobe XD', 'Sketch', 'Visual Design', 'Typography', 'Prototyping'] },
        { role: 'UX Designer', skills: ['User Research', 'Wireframing', 'Usability Testing', 'User Flows', 'Information Architecture'] },
        { role: 'Product Designer', skills: ['Figma', 'Product Strategy', 'UI/UX Design', 'Design Systems', 'Interaction Design'] },
        { role: 'UX Researcher', skills: ['Qualitative Research', 'Quantitative Research', 'Surveys', 'Interviews', 'Data Analysis'] }
    ],
    'Testing & Quality': [
        { role: 'QA Automation Engineer', skills: ['Selenium', 'Cypress', 'Playwright', 'Java', 'Python', 'Test Automation'] },
        { role: 'Manual Tester', skills: ['Test Cases', 'Bug Tracking', 'Regression Testing', 'Jira', 'SDLC'] },
        { role: 'Performance Tester', skills: ['JMeter', 'LoadRunner', 'Stress Testing', 'Analyzing Bottlenecks'] },
        { role: 'Software Test Engineer', skills: ['UTP', 'TDD', 'BDD', 'Integration Testing', 'Unit Testing'] }
    ],
    'Management': [
        { role: 'Product Manager', skills: ['Product Discovery', 'Roadmapping', 'Agile', 'Market Analysis', 'Stakeholder Management'] },
        { role: 'Project Manager', skills: ['Scrum', 'Kanban', 'Jira', 'Budgeting', 'Risk Planning', 'Team Coordination'] },
        { role: 'Business Analyst', skills: ['Requirement Gathering', 'Functional Specifications', 'SQL', 'User Stories', 'Visio'] },
        { role: 'Scrum Master', skills: ['Facilitation', 'Agile Coaching', 'Impediment Removal', 'Sprint Planning', 'Metrics'] }
    ],
    'Infrastructure': [
        { role: 'System Administrator', skills: ['Linux Administration', 'Windows Server', 'Active Directory', 'Scripting', 'Virtualization'] },
        { role: 'Network Engineer', skills: ['Cisco', 'Routing', 'Switching', 'TCP/IP', 'Firewalls', 'Network Design'] },
        { role: 'Database Administrator (DBA)', skills: ['Oracle', 'MySQL', 'SQL Server', 'Database Performance', 'Backups'] },
        { role: 'IT Support Engineer', skills: ['Hardware Troubleshooting', 'OS Installation', 'Customer Support', 'Ticketing Systems'] }
    ]
};

module.exports = itRoles;
