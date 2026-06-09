const itRoles = {
    'Software Development': [
        { role: 'Frontend Developer', skills: ['React', 'JavaScript', 'CSS', 'HTML', 'TypeScript', 'Tailwind CSS'] },
        { role: 'Backend Developer', skills: ['Node.js', 'Express', 'MongoDB', 'Python', 'Java', 'SQL', 'PostgreSQL'] },
        { role: 'Full Stack Developer', skills: ['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript', 'SQL'] },
        { role: 'Mobile App Developer', skills: ['React Native', 'Flutter', 'Swift', 'Kotlin', 'Firebase'] },
        { role: 'Game Developer', skills: ['Unity', 'C#', 'C++', 'Unreal Engine', 'DirectX'] },
        { role: 'Software Architect', skills: ['System Design', 'Microservices', 'Cloud Architecture', 'Scalability'] }
    ],
    'Data & AI': [
        { role: 'Data Scientist', skills: ['Python', 'R', 'Machine Learning', 'Statistics', 'Pandas', 'TensorFlow'] },
        { role: 'Data Engineer', skills: ['SQL', 'Spark', 'Hadoop', 'ETL', 'Airflow', 'BigQuery'] },
        { role: 'AI / ML Engineer', skills: ['Python', 'Deep Learning', 'PyTorch', 'TensorFlow', 'Computer Vision', 'NLP'] },
        { role: 'Data Analyst', skills: ['Excel', 'SQL', 'Tableau', 'Power BI', 'Python', 'Data Visualization'] },
        { role: 'Business Intelligence Developer', skills: ['Power BI', 'SQL Server', 'ETL', 'Tableau', 'Data Modeling'] }
    ],
    'Cybersecurity': [
        { role: 'Cybersecurity Analyst', skills: ['Network Security', 'SIEM', 'Incident Response', 'Wireshark', 'Firewalls'] },
        { role: 'Ethical Hacker / Pen-Tester', skills: ['Metasploit', 'Kali Linux', 'Burp Suite', 'Python', 'Vulnerability Assessment'] },
        { role: 'Security Engineer', skills: ['Cryptography', 'Identity Management', 'Cloud Security', 'Networking'] },
        { role: 'CISO / Security Manager', skills: ['Governance', 'Risk Management', 'Compliance (GDPR, ISO27001)', 'Strategy'] }
    ],
    'Cloud & DevOps': [
        { role: 'DevOps Engineer', skills: ['Docker', 'Kubernetes', 'Jenkins', 'Terraform', 'CI/CD', 'Ansible'] },
        { role: 'Cloud Engineer (AWS/Azure/GCP)', skills: ['AWS', 'Azure', 'GCP', 'CloudFormation', 'Serverless', 'Terraform'] },
        { role: 'SRE (Site Reliability Engineer)', skills: ['Linux', 'Monitoring', 'Python', 'Go', 'Scalability', 'Automation'] },
        { role: 'Cloud Architect', skills: ['AWS Architecture', 'Azure Architecture', 'Cost Optimization', 'Migration'] }
    ],
    'Infrastructure & Networking': [
        { role: 'Network Engineer', skills: ['Cisco', 'Routing & Switching', 'TCP/IP', 'VPN', 'Network Monitoring'] },
        { role: 'System Administrator', skills: ['Linux/Unix', 'Windows Server', 'Active Directory', 'Virtualization', 'Scripting'] },
        { role: 'IT Support Engineer', skills: ['Troubleshooting', 'Hardware', 'Software Installation', 'Customer Support'] },
        { role: 'Database Administrator (DBA)', skills: ['Oracle', 'MySQL', 'SQL Server', 'Database Tuning', 'Backup & Recovery'] }
    ],
    'Testing & Quality': [
        { role: 'QA Automation Engineer', skills: ['Selenium', 'Cypress', 'Playwright', 'Junit', 'TestNG', 'Java/Python'] },
        { role: 'Manual Tester', skills: ['Test Cases', 'Regression Testing', 'Bug Tracking', 'SDLC', 'Jira'] },
        { role: 'Performance Tester', skills: ['JMeter', 'LoadRunner', 'Stress Testing', 'Profiling'] },
        { role: 'Security Tester', skills: ['OWASP Top 10', 'Penetration Testing', 'Security Scanning'] }
    ],
    'UI/UX & Design': [
        { role: 'UI Designer', skills: ['Figma', 'Adobe XD', 'Sketch', 'Visual Design', 'Typography'] },
        { role: 'UX Designer', skills: ['User Research', 'Wireframing', 'Prototyping', 'User Flows', 'Usability Testing'] },
        { role: 'Product Designer', skills: ['Figma', 'Product Strategy', 'UI/UX', 'Interaction Design'] },
        { role: 'Graphic Designer', skills: ['Photoshop', 'Illustrator', 'Branding', 'Layout Design'] }
    ],
    'Management & Others': [
        { role: 'Product Manager', skills: ['Agile', 'Scrum', 'Roadmapping', 'User Stories', 'Market Research'] },
        { role: 'Project Manager', skills: ['PMP', 'Scrum Master', 'Budgeting', 'Resource Planning', 'Jira'] },
        { role: 'Business Analyst', skills: ['Requirement Analysis', 'Stakeholder Management', 'Documentation', 'SQL'] },
        { role: 'Technical Writer', skills: ['API Documentation', 'Markdown', 'Instructional Design', 'Confluence'] },
        { role: 'Scrum Master', skills: ['Agile Coaching', 'Facilitation', 'Kanban', 'Sprint Planning'] }
    ],
    'Emerging Tech': [
        { role: 'Blockchain Developer', skills: ['Solidity', 'Web3.js', 'Ethereum', 'Smart Contracts', 'Rust', 'Hyperledger'] },
        { role: 'AR/VR Developer', skills: ['Unity', 'C#', 'Unreal Engine', 'Blender', 'OpenXR'] },
        { role: 'Quantum Computing Scientist', skills: ['Qiskit', 'Quantum Algorithms', 'Python', 'Physics'] }
    ],
    'Enterprise Systems': [
        { role: 'Salesforce Developer', skills: ['Apex', 'Visualforce', 'Lightning Web Components', 'SOQL', 'Sales Cloud'] },
        { role: 'SAP Functional Consultant', skills: ['SAP HANA', 'SAP Fiori', 'SAP MM/SD/FI', 'Business Processes'] },
        { role: 'Oracle Developer', skills: ['PL/SQL', 'Oracle Forms', 'ADF', 'Database Design'] }
    ],
    'Hardware & Embedded': [
        { role: 'Embedded Systems Engineer', skills: ['C', 'C++', 'RTOS', 'Microcontrollers', 'Firmware', 'I2C/SPI'] },
        { role: 'Hardware Engineer', skills: ['PCB Design', 'Verilog/VHDL', 'Digital Logic', 'FPGA', 'Circuit Simulation'] },
        { role: 'IoT Engineer', skills: ['MQTT', 'Raspberry Pi / Arduino', 'Node-RED', 'Wireless Protocols (Zigbee, LoRa)'] }
    ]
};

export default itRoles;
