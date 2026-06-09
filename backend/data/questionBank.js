const questionBank = {
    'JavaScript': [
        {
            question: "Which keyword is used to declare a block-scoped variable?",
            options: ["var", "let", "const", "both let and const"],
            answer: "both let and const",
            skill: "JavaScript",
            explanation: "In modern JavaScript, both 'let' and 'const' provide block scoping, which restricts the variable's availability to the block (like an if statement or loop) where it's defined."
        },
        {
            question: "What is the output of `typeof null`?",
            options: ["'object'", "'null'", "'undefined'", "'number'"],
            answer: "'object'",
            skill: "JavaScript",
            explanation: "This is a long-standing bug in JavaScript where 'null' is incorrectly identified as an 'object'. Changing it now would break many existing websites."
        },
        {
            question: "Which function is used to convert a JSON string to an object?",
            options: ["JSON.stringify()", "JSON.parse()", "JSON.toObject()", "JSON.convert()"],
            answer: "JSON.parse()",
            skill: "JavaScript",
            explanation: "JSON.parse() takes a JSON string and transforms it into a JavaScript object. JSON.stringify() does the opposite."
        },
        {
            question: "What does `NaN` stand for?",
            options: ["Not a Null", "Not a Number", "Null and Number", "None of the above"],
            answer: "Not a Number",
            skill: "JavaScript",
            explanation: "NaN (Not-a-Number) is a value returned when a mathematical operation fails or produces an undefined result (e.g., dividing zero by zero)."
        },
        {
            question: "Which method adds an element to the end of an array?",
            options: ["push()", "pop()", "shift()", "unshift()"],
            answer: "push()",
            skill: "JavaScript",
            explanation: "The push() method appends one or more elements to the end of an array and returns the new length of the array."
        },
        {
            question: "What is the correct way to write an arrow function?",
            options: ["func => {}", "const func = () => {}", "arrow func() {}", "function => ()"],
            answer: "const func = () => {}",
            skill: "JavaScript",
            explanation: "Arrow functions provide a concise syntax for writing functions. The standard form is: const name = (params) => { body };"
        },
        {
            question: "Which operator checks for both value and type?",
            options: ["==", "===", "=", "!="],
            answer: "===",
            skill: "JavaScript",
            explanation: "The strict equality operator (===) compares both the value and the data type of two operands, returning true only if both match."
        },
        {
            question: "How do you check if an array includes a value?",
            options: ["has()", "contains()", "includes()", "find()"],
            answer: "includes()",
            skill: "JavaScript",
            explanation: "The includes() method returns true if an array contains a specific element, and false otherwise."
        },
        {
            question: "What is a closure?",
            options: ["A function inside a function", "A block of code", "A variable type", "A loop structure"],
            answer: "A function inside a function",
            skill: "JavaScript",
            explanation: "A closure is created when an inner function continues to have access to the scope (variables) of its outer function even after the outer function has finished execution."
        },
        {
            question: "Which statement stops the execution of a function?",
            options: ["stop", "break", "return", "exit"],
            answer: "return",
            skill: "JavaScript",
            explanation: "The return statement ends function execution and specifies the value to be returned to the function caller."
        }
    ],
    'React': [
        {
            question: "What is the default port for a React application?",
            options: ["3000", "8080", "5000", "4200"],
            answer: "3000",
            skill: "React",
            explanation: "By default, tools like 'create-react-app' start the development server on port 3000."
        },
        {
            question: "Which hook is used to manage state in a functional component?",
            options: ["useEffect", "useState", "useContext", "useReducer"],
            answer: "useState",
            skill: "React",
            explanation: "useState is the primary Hook used to add state management to functional components in React."
        },
        {
            question: "What is the virtual DOM?",
            options: ["A direct copy of the real DOM", "A lightweight copy of the real DOM", "A database", "A browser extension"],
            answer: "A lightweight copy of the real DOM",
            skill: "React",
            explanation: "React uses a Virtual DOM—a simplified, in-memory representation of the actual UI—to efficiently determine what changes need to be applied to the real DOM."
        },
        {
            question: "Which method is used to render a React element into the DOM?",
            options: ["ReactDOM.render()", "React.render()", "ReactDOM.createRoot()", "render()"],
            answer: "ReactDOM.createRoot()",
            skill: "React",
            explanation: "In React 18 and later, ReactDOM.createRoot() is the standard way to initialize and render a React application into a DOM container."
        },
        {
            question: "What is the purpose of `useEffect`?",
            options: ["To handle side effects", "To manage state", "To create context", "To optimize performance"],
            answer: "To handle side effects",
            skill: "React",
            explanation: "useEffect allows you to perform side effects in functional components, such as data fetching, subscriptions, or manually changing the DOM."
        },
        {
            question: "How do you pass data from parent to child?",
            options: ["State", "Props", "Context", "Redux"],
            answer: "Props",
            skill: "React",
            explanation: "In React, data flows downwards from parent to child components via properties, or 'props'."
        },
        {
            question: "What is a Higher-Order Component (HOC)?",
            options: ["A component that returns another component", "A component with high priority", "A parent component", "A functional component"],
            answer: "A component that returns another component",
            skill: "React",
            explanation: "A Higher-Order Component is an advanced pattern in React for reusing component logic. It is a function that takes a component and returns a new component."
        },
        {
            question: "What is the use of `key` prop in lists?",
            options: ["Styling", "Identification of elements", "Sorting", "Filtering"],
            answer: "Identification of elements",
            skill: "React",
            explanation: "Keys help React identify which items in a list have changed, been added, or removed, which is crucial for efficient re-rendering."
        },
        {
            question: "Which command creates a new React app?",
            options: ["npm new react-app", "npx create-react-app", "npm install react", "npx new-react"],
            answer: "npx create-react-app",
            skill: "React",
            explanation: "npx create-react-app is the classic command-line tool used to quickly set up a new single-page React application."
        },
        {
            question: "What is JSX?",
            options: ["JavaScript XML", "JavaScript Extension", "Java Syntax", "JSON XML"],
            answer: "JavaScript XML",
            skill: "React",
            explanation: "JSX is a syntax extension for JavaScript that allows you to write HTML-like structures directly within your JavaScript code."
        }
    ],
    'Node.js': [
        {
            question: "Which core module is used for file operations?",
            options: ["fs", "http", "path", "os"],
            answer: "fs",
            skill: "Node.js",
            explanation: "The 'fs' (File System) module provides an API for interacting with the file system in a manner modeled on standard POSIX functions."
        },
        {
            question: "What is the default global object in Node.js?",
            options: ["window", "global", "document", "process"],
            answer: "global",
            skill: "Node.js",
            explanation: "Unlike browsers where 'window' is the global object, Node.js uses 'global' as the top-level scope."
        },
        {
            question: "Which function imports a module?",
            options: ["import()", "require()", "include()", "fetch()"],
            answer: "require()",
            skill: "Node.js",
            explanation: "In CommonJS (the default module system in Node.js), 'require()' is used to import modules from other files or packages."
        },
        {
            question: "What does npm stand for?",
            options: ["Node Process Manager", "Node Package Manager", "New Project Manager", "Node Project Module"],
            answer: "Node Package Manager",
            skill: "Node.js",
            explanation: "npm is the default package manager for Node.js and the world's largest software registry."
        },
        {
            question: "Which event loop phase processes `setTimeout` callbacks?",
            options: ["Timers", "Pending Callbacks", "Poll", "Check"],
            answer: "Timers",
            skill: "Node.js",
            explanation: "The 'timers' phase of the Node.js event loop is responsible for executing callbacks scheduled by setTimeout() and setInterval()."
        },
        {
            question: "What is middleware in Express?",
            options: ["A database", "A function that access req and res", "A frontend framework", "A styling tool"],
            answer: "A function that access req and res",
            skill: "Node.js",
            explanation: "Middleware functions in Express have access to the request object (req), the response object (res), and the next middleware function in the application’s request-response cycle."
        },
        {
            question: "Which method starts a Node.js server?",
            options: ["server.start()", "app.listen()", "http.run()", "node.serve()"],
            answer: "app.listen()",
            skill: "Node.js",
            explanation: "In Express.js, the app.listen() method binds and listens for connections on the specified host and port."
        },
        {
            question: "What is `package.json` used for?",
            options: ["Database config", "Project metadata and dependencies", "Server settings", "Frontend styles"],
            answer: "Project metadata and dependencies",
            skill: "Node.js",
            explanation: "The package.json file resides in the root directory of your project and holds metadata relevant to the project, as well as managing project dependencies."
        },
        {
            question: "Which API is used for asynchronous operations?",
            options: ["Callbacks", "Promises", "Async/Await", "All of the above"],
            answer: "All of the above",
            skill: "Node.js",
            explanation: "Node.js supports multiple ways to handle asynchronous operations: callback functions, Promises, and the modern async/await syntax."
        },
        {
            question: "What is `process.env`?",
            options: ["Global variables", "Environment variables", "Process status", "System memory"],
            answer: "Environment variables",
            skill: "Node.js",
            explanation: "The process.env property returns an object containing the user environment variables (e.g., database URLs or API keys)."
        }
    ],
    'MongoDB': [
        {
            question: "What type of database is MongoDB?",
            options: ["Relational", "NoSQL", "Graph", "Key-Value"],
            answer: "NoSQL",
            skill: "MongoDB",
            explanation: "MongoDB is a source-available cross-platform document-oriented database program. Classified as a NoSQL database program, MongoDB uses JSON-like documents with optional schemas."
        },
        {
            question: "What is a 'collection' in MongoDB equivalent to in SQL?",
            options: ["Table", "Database", "Row", "Column"],
            answer: "Table",
            skill: "MongoDB",
            explanation: "In MongoDB, documents are stored in collections. Collections are roughly the equivalent of tables in a relational database."
        },
        {
            question: "Which command is used to insert a document?",
            options: ["insert()", "add()", "save()", "push()"],
            answer: "insert()",
            skill: "MongoDB",
            explanation: "The insert() or insertOne()/insertMany() methods are used to add new documents to a collection."
        }
    ],
    'TypeScript': [
        {
            question: "What is TypeScript?",
            options: ["A new language", "A superset of JavaScript", "A CSS framework", "A database"],
            answer: "A superset of JavaScript",
            skill: "TypeScript",
            explanation: "TypeScript is a strongly typed programming language that builds on JavaScript, giving you better tooling at any scale."
        }
    ],
    'HTML': [
        {
            question: "What does HTML stand for?",
            options: ["HyperText Markup Language", "Hyperlink Text Management Language", "High Tech Multi Language", "None of the above"],
            answer: "HyperText Markup Language",
            skill: "HTML",
            explanation: "HTML is the standard markup language for documents designed to be displayed in a web browser."
        }
    ],
    'CSS': [
        {
            question: "Which property is used to change text color?",
            options: ["text-color", "font-style", "color", "background-color"],
            answer: "color",
            skill: "CSS",
            explanation: "The 'color' property defines the foreground color of an element's text content."
        }
    ],
    'General': [
        {
            question: "What does HTTP stand for?",
            options: ["HyperText Transfer Protocol", "HyperText Transmission Process", "High Transfer Text Protocol", "HyperLink Transfer Package"],
            answer: "HyperText Transfer Protocol",
            skill: "General",
            explanation: "HTTP is the foundational protocol used by the World Wide Web to define how messages are formatted and transmitted."
        },
        {
            question: "Which status code indicates success?",
            options: ["200", "404", "500", "301"],
            answer: "200",
            skill: "General",
            explanation: "The HTTP 200 OK success status response code indicates that the request has succeeded."
        },
        {
            question: "What is the purpose of Git?",
            options: ["Text Editor", "Version Control", "Operating System", "Browser"],
            answer: "Version Control",
            skill: "General",
            explanation: "Git is a distributed version control system designed to track changes in source code during software development."
        },
        {
            question: "What does API stand for?",
            options: ["Application Programming Interface", "Advanced Programming Interaction", "Application Process Integration", "Automated Program Interface"],
            answer: "Application Programming Interface",
            skill: "General",
            explanation: "An API is a set of rules and protocols for building and interacting with software applications, allowing different systems to communicate."
        },
        {
            question: "Which data structure is LIFO?",
            options: ["Queue", "Stack", "Array", "Linked List"],
            answer: "Stack",
            skill: "General",
            explanation: "A Stack follows the Last-In-First-Out (LIFO) principle, where the last element added is the first one to be removed."
        }
    ],
    'Scenario': [
        {
            question: "A high-priority production bug is reported, but the lead developer is on leave. How would you approach identifying and fixing the issue?",
            options: ["Wait for the lead developer", "Revert the last deployment immediately", "Check logs, reproduce locally, and coordinate with the team", "None of the above"],
            answer: "Check logs, reproduce locally, and coordinate with the team",
            skill: "Scenario",
            explanation: "In a production crisis, systematic debugging (logs, reproduction) and communication are key to ensuring a safe and effective fix."
        },
        {
            question: "You are asked to implement a feature that requires a new library. However, the library hasn't been updated in 2 years. What do you do?",
            options: ["Use it anyway", "Look for actively maintained alternatives", "Write the entire functionality from scratch", "Ask the client to change the requirement"],
            answer: "Look for actively maintained alternatives",
            skill: "Scenario",
            explanation: "Using unmaintained libraries introduces security and compatibility risks. Always prioritize supported alternatives."
        },
        {
            question: "How would you handle a situation where a database query is taking 30 seconds to execute in a live application?",
            options: ["Restart the database", "Add indexes and analyze the query plan", "Delete old data", "Increase RAM immediately"],
            answer: "Add indexes and analyze the query plan",
            skill: "Scenario",
            explanation: "Optimization starts with understanding the execution plan and ensuring proper indexing before upgrading hardware."
        },
        {
            question: "A client wants a feature that conflicts with the core architecture of the product. How do you handle this?",
            options: ["Implement it exactly as asked", "Explain the technical debt and suggest a scalable alternative", "Refuse without explanation", "Quit the project"],
            answer: "Explain the technical debt and suggest a scalable alternative",
            skill: "Scenario"
        },
        {
            question: "You find a security vulnerability in a colleague's code during a peer review. What is your reaction?",
            options: ["Shame them in public", "Fix it yourself silently", "Privately share findings and suggest the fix to the developer", "Ignore it if it's small"],
            answer: "Privately share findings and suggest the fix to the developer",
            skill: "Scenario"
        }
    ],
    'Managerial': [
        {
            question: "You have a disagreement with a team member about the technical architecture of a module. How do you resolve it?",
            options: ["Escalate to the manager immediately", "Follow your own path", "Discuss pros/cons objectively and seek a consensus or peer review", "Ignore the teammate"],
            answer: "Discuss pros/cons objectively and seek a consensus or peer review",
            skill: "Managerial",
            explanation: "Healthy collaboration involves objective discussion and leveraging team expertise to reach the best technical decision."
        },
        {
            question: "A project deadline is approaching, and your team is behind schedule. What is your first action?",
            options: ["Work 20 hours a day", "Communicate the risk to stakeholders and prioritize core features", "Blame the slow developers", "Cancel the project"],
            answer: "Communicate the risk to stakeholders and prioritize core features",
            skill: "Managerial",
            explanation: "Transparency and prioritization (MVP approach) are essential when timelines are at risk."
        },
        {
            question: "How do you handle a high-performing team member who is toxic to the team culture?",
            options: ["Ignore it since they perform well", "Have a private 1-on-1 to address behavior and set expectations", "Fire them immediately", "Give them a promotion shadowing their behavior"],
            answer: "Have a private 1-on-1 to address behavior and set expectations",
            skill: "Managerial"
        }
    ],
    'HR': [
        {
            question: "Why do you want to join our company specifically?",
            options: ["High salary", "Company culture and growth opportunities", "Just need a job", "Remote work only"],
            answer: "Company culture and growth opportunities",
            skill: "HR",
            explanation: "Employers look for candidates whose values align with the company and who seek long-term growth."
        },
        {
            question: "Describe your biggest professional weakness and how you are working on it.",
            options: ["I have no weaknesses", "I work too hard", "Self-identify a real growth area and explain the improvement plan", "I am always late"],
            answer: "Self-identify a real growth area and explain the improvement plan",
            skill: "HR",
            explanation: "Self-awareness and a proactive mindset toward self-improvement are highly valued traits."
        },
        {
            question: "Where do you see yourself in the next 5 years?",
            options: ["Retired", "In a more senior or specialized role within the industry", "Working at a competitor", "Unemployed"],
            answer: "In a more senior or specialized role within the industry",
            skill: "HR",
            explanation: "Shows ambition and commitment to a professional career path."
        }
    ],
    'Problem Solving': [
        {
            question: "What is the time complexity of searching for an element in a balanced binary search tree?",
            options: ["O(1)", "O(n)", "O(log n)", "O(n log n)"],
            answer: "O(log n)",
            skill: "Problem Solving"
        },
        {
            question: "Which algorithm is most suitable for finding the shortest path in a weighted graph with positive weights?",
            options: ["Breadth-First Search", "Dijkstra's Algorithm", "Depth-First Search", "Kruskal's Algorithm"],
            answer: "Dijkstra's Algorithm",
            skill: "Problem Solving"
        },
        {
            question: "What does the 'S' in SOLID principles stand for?",
            options: ["Simple Design", "Single Responsibility", "State Management", "Synchronous Logic"],
            answer: "Single Responsibility",
            skill: "Problem Solving"
        }
    ]
};

module.exports = questionBank;

