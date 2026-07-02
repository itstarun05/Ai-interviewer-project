
window.questions = [];


function generateQuestions(skills) {
    const qList = [];

    qList.push({
        question: "Tell me about yourself and your experience?",
        keywords: ["experience","work","project","team"]
    });

    skills.forEach(skill => {
        const skillQs = getSkillQuestions(skill);
        qList.push(...skillQs);
    });

    qList.push({
        question: "Why should we hire you?",
        keywords: ["hire","strength","skill","contribute"]
    });

    qList.push({
        question: "What are your strengths and weaknesses?",
        keywords: ["strength","weakness","improve"]
    });

    return qList.slice(0,8); 
}


function getSkillQuestions(skill) {
    const skillDB = {
        "Python": [
            { question: "What Python projects have you built?", keywords: ["project","code","python","django","flask"] },
            { question: "Explain Python decorators?", keywords: ["decorator","@","function"] }
        ],
        "JavaScript": [
            { question: "What is closure in JavaScript?", keywords: ["closure","scope","function"] },
            { question: "Explain async/await vs promises?", keywords: ["async","await","promise"] }
        ],
        "React": [
            { question: "What are React hooks?", keywords: ["hook","useState","useEffect"] },
            { question: "Difference between useState and useReducer?", keywords: ["useState","useReducer","state"] }
        ],
        "AI": [
            { question: "Explain machine learning in simple terms?", keywords: ["machine","learning","ai","model"] },
            { question: "What is overfitting in ML?", keywords: ["overfit","underfit","train","test"] }
        ],
        "Web Development": [
            { question: "Explain REST API?", keywords: ["rest","api","http","post","get"] },
            { question: "What is responsive design?", keywords: ["responsive","media","css","mobile"] }
        ],
        "Node.js": [
            { question: "What is event loop in Node.js?", keywords: ["event","loop","async","node"] },
            { question: "Difference between Node.js and Python?", keywords: ["node","python","speed","io"] }
        ],
        "Database": [
            { question: "SQL vs NoSQL difference?", keywords: ["sql","nosql","mongodb","mysql"] },
            { question: "What is indexing in database?", keywords: ["index","query","speed","database"] }
        ],
        "default": [
            { question: "Tell me about your experience with this skill?", keywords: ["experience","project","work"] }
        ]
    };

    return skillDB[skill] || skillDB["default"];
}


window.generateQuestions = generateQuestions;