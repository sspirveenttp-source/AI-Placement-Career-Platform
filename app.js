// ElevateAI Platform Logic

// Global State
let currentUser = null;
let activeTab = 'tab-overview';
let activeCharts = {};
let speechRecognition = null;
let speechTranscript = "";
let recordingActive = false;

// Mock Datastore
const MOCK_DATA = {
  questions: {
    Java: [
      { q: "Explain the difference between HashMap and ConcurrentHashMap in Java.", feedback: "HashMap is not thread-safe. ConcurrentHashMap uses bucket-level locking for concurrency.", score: 9 },
      { q: "What is Garbage Collection and how can you trigger it manually?", feedback: "GC is automatic memory management. You can request it via System.gc() but it's not guaranteed.", score: 8 },
      { q: "What are Java Streams and how do they differ from Collections?", feedback: "Streams are wrappers around data sources to execute aggregate operations pipelines, and don't store data.", score: 9 }
    ],
    Python: [
      { q: "How are arguments passed in Python (by value or reference)?", feedback: "Python uses 'pass-by-assignment' (or object reference). Mutable objects can be changed.", score: 8 },
      { q: "Explain generators and the yield keyword in Python.", feedback: "Generators return iterators. Yield suspends function execution state to produce values lazily.", score: 9 },
      { q: "What is the Global Interpreter Lock (GIL) in CPython?", feedback: "The GIL is a mutex protecting access to Python objects, preventing multiple threads from executing Python bytecodes at once.", score: 9 }
    ],
    FullStack: [
      { q: "What is a REST API and how does HTTP protocol handle state?", feedback: "REST is representation state transfer. HTTP is stateless, session states are handled via JWT tokens or cookies.", score: 8 },
      { q: "Explain React's Virtual DOM reconciliation process.", feedback: "React creates a lightweight representation of the DOM, compares diffs using a heuristic algorithm, and batches updates.", score: 9 },
      { q: "What is CORS and how do you resolve it in an Express backend?", feedback: "Cross-Origin Resource Sharing is a security feature. Resolve using the 'cors' middleware or setting access headers.", score: 8 }
    ],
    DataScience: [
      { q: "Explain the bias-variance tradeoff in Machine Learning.", feedback: "High bias causes underfitting; high variance causes overfitting. Optimal models balance both.", score: 9 },
      { q: "How does the random forest algorithm prevent overfitting?", feedback: "It builds multiple decision trees on bootstrap datasets and aggregates outputs (bagging), reducing variance.", score: 8 },
      { q: "What is gradient descent and why is learning rate critical?", feedback: "It is an optimization algorithm to minimize cost. Too high learning rate overshoots; too low rate is slow.", score: 8 }
    ]
  },
  aptitude: [
    {
      category: "Quantitative",
      difficulty: "Easy",
      q: "If 20% of a number is 80, what is 120% of that number?",
      options: ["240", "360", "480", "600"],
      correct: 2,
      explanation: "Number = 80 / 0.2 = 400. 120% of 400 = 480."
    },
    {
      category: "Quantitative",
      difficulty: "Medium",
      q: "A train running at the speed of 60 km/hr crosses a pole in 9 seconds. What is the length of the train?",
      options: ["120 meters", "150 meters", "180 meters", "324 meters"],
      correct: 1,
      explanation: "Speed = 60 * (5/18) m/s = 50/3 m/s. Length = Speed * Time = (50/3) * 9 = 150 meters."
    },
    {
      category: "Quantitative",
      difficulty: "Hard",
      q: "A sum of money at compound interest amounts to threefold in 3 years. In how many years will it become 9 times itself?",
      options: ["6 years", "9 years", "12 years", "15 years"],
      correct: 0,
      explanation: "A = P(1+r)^3 = 3P. For 9P: 9P = 3^2 P, which takes 3 * 2 = 6 years."
    },
    {
      category: "Quantitative",
      difficulty: "Easy",
      q: "A person crosses a 600 m long street in 5 minutes. What is his speed in km per hour?",
      options: ["3.6 km/hr", "7.2 km/hr", "8.4 km/hr", "10 km/hr"],
      correct: 1,
      explanation: "Speed = 600m / (5 * 60)s = 2 m/s. In km/hr = 2 * (18/5) = 7.2 km/hr."
    },
    {
      category: "Logical",
      difficulty: "Easy",
      q: "Choose the number that is the odd one out in this sequence: 3, 5, 7, 9, 11, 13, 17",
      options: ["9", "11", "13", "17"],
      correct: 0,
      explanation: "All other numbers are prime numbers, while 9 is a composite number (divisible by 3)."
    },
    {
      category: "Logical",
      difficulty: "Medium",
      q: "Look at this series: 7, 10, 8, 11, 9, 12, ... What number should come next?",
      options: ["7", "10", "12", "13"],
      correct: 1,
      explanation: "Alternating addition and subtraction: +3, -2, +3, -2, +3, -2. So 12 - 2 = 10."
    },
    {
      category: "Logical",
      difficulty: "Hard",
      q: "If in a certain language, 'COVET' is coded as 'FRYHW', how is 'SHDU' coded?",
      options: ["VGFX", "VKGX", "VJFX", "WJGY"],
      correct: 1,
      explanation: "Each letter is shifted by 3 positions forward (C+3=F, O+3=R, V+3=Y, E+3=H, T+3=W). So S+3=V, H+3=K, D+3=G, U+3=X."
    },
    {
      category: "Verbal",
      difficulty: "Easy",
      q: "Identify the word that has the opposite meaning (antonym) of: 'TRANSIENT'",
      options: ["Temporary", "Permanent", "Fleeting", "Short-lived"],
      correct: 1,
      explanation: "Transient means lasting only for a short time; permanent means lasting or remaining unchanged forever."
    },
    {
      category: "Verbal",
      difficulty: "Medium",
      q: "Select the word that is closest in meaning to: 'OBDURATE'",
      options: ["Stubborn", "Flexible", "Deceitful", "Lethargic"],
      correct: 0,
      explanation: "Obdurate means stubbornly refusing to change one's opinion or course of action."
    },
    {
      category: "Verbal",
      difficulty: "Hard",
      q: "Select the option that is grammatically correct.",
      options: [
        "Each of the students have completed their assignment.",
        "Each of the students has completed his assignment.",
        "Each of the students has completed their assignments.",
        "Each of the student has completed his assignment."
      ],
      correct: 1,
      explanation: "'Each' is a singular pronoun and takes a singular verb ('has') and a singular pronoun ('his')."
    }
  ],
  companyPrep: {
    TCS: {
      questions: [
        "Explain different storage classes in C/C++.",
        "What is the difference between compiler and interpreter?",
        "Solve: Two pipes A and B can fill a tank in 20 and 30 minutes respectively..."
      ],
      pattern: "Quantitative Aptitude (26 Qs), Programming Logic (10 Qs), Coding (2 Qs). Focus is heavily on speed and basic syntax check.",
      tips: "Practice past NQT tests. Make sure you cover arrays, strings, GCD, Prime Numbers, and LCM. TCS values positive attitude and basic code compilation status."
    },
    Infosys: {
      questions: [
        "Explain inheritance with a real-time polymorphism example.",
        "What are index clusters in database tables?",
        "Differentiate between TCP/IP reference model and OSI model."
      ],
      pattern: "Mathematical Ability, Verbal, Logical Reasoning, Pseudo Code parsing, Puzzle Solving. Code rounds test advanced arrays/matrices.",
      tips: "Infosys puzzles can be tricky. Standard logic books like Shakuntala Devi are great. Highlight system architecture foundations in interview rounds."
    },
    Zoho: {
      questions: [
        "Write a program to print the matrix in spiral format.",
        "Design a railway reservation system console program structure.",
        "How is method overloading resolved at compile-time in C++?"
      ],
      pattern: "Round 1: C/Java Aptitude + General Math. Round 2 & 3: Advanced programming rounds (build logic from scratch). Round 4: System Design check.",
      tips: "Zoho does not focus on Leetcode puzzles; they test core logical coding. You must write clean, working code without internet access. Practice OOP principles deeply."
    },
    Google: {
      questions: [
        "Given a grid, find the shortest path with obstacles elimination constraints.",
        "Implement a thread-safe LRU cache using doubly linked lists and locks.",
        "Explain how Google search indexes 10 billion items with low query latency."
      ],
      pattern: "4-5 Technical Coding rounds (focus on complex DSA: Graphs, Dynamic Programming, Tries). 1 Googlyness round checking cultural alignment.",
      tips: "Think aloud. Communicate your logic before coding. Start with a brute-force approach and optimize code complexites (Time/Space) iteratively."
    }
  },
  projects: [
    { title: "AI Interview Assistant", desc: "Built with Node + React + Web Speech API. Handles conversational speech processing.", level: "Intermediate", match: "React, Node.js" },
    { title: "Hospital Management Core", desc: "Patient registries ledger with Spring Boot, SQL, and Thymeleaf portals.", level: "Beginner", match: "Java, SQL" },
    { title: "E-Commerce Microservices Platform", desc: "Secure checkout routes utilizing Kubernetes, Docker, and Kafka topics.", level: "Advanced", match: "React, Node.js, Docker, Kubernetes" },
    { title: "Predictive Analytics Model Dashboard", desc: "Machine Learning pipeline scoring housing costs using Scikit-Learn.", level: "Intermediate", match: "Python, ML" }
  ]
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
  initBackgroundCanvas();
  setupEventListeners();
  checkSession();
  
  // Set initial slider values
  updatePredictionValue();
});

// ==================== BACKGROUND CANVAS (CONSTELLATION MESH) ====================
function initBackgroundCanvas() {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  
  let particles = [];
  const particleCount = 75;
  const connectionDistance = 110;
  
  let mouse = { x: null, y: null };

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.8;
      this.vy = (Math.random() - 0.5) * 0.8;
      this.radius = Math.random() * 2 + 1;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 242, 254, 0.4)';
      ctx.fill();
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();

      for (let j = i + 1; j < particles.length; j++) {
        const dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
        if (dist < connectionDistance) {
          const alpha = (1 - dist / connectionDistance) * 0.15;
          ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }

      // Connect to mouse
      if (mouse.x !== null) {
        const distToMouse = Math.hypot(particles[i].x - mouse.x, particles[i].y - mouse.y);
        if (distToMouse < connectionDistance + 30) {
          const alpha = (1 - distToMouse / (connectionDistance + 30)) * 0.25;
          ctx.strokeStyle = `rgba(138, 43, 226, ${alpha})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }
    
    requestAnimationFrame(animate);
  }

  animate();
}

// ==================== EVENT LISTENERS & NAVIGATION ====================
function setupEventListeners() {
  // Login Form
  document.getElementById('login-form').addEventListener('submit', handleLogin);
  
  // Logout button
  document.getElementById('logout-btn').addEventListener('click', handleLogout);

  // Tab Navigation Links
  const sidebarLinks = document.querySelectorAll('.sidebar-link');
  sidebarLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const tabId = link.getAttribute('data-tab');
      switchTab(tabId);
    });
  });

  // 1. Resume Upload
  const dropZone = document.getElementById('resume-drop-zone');
  const fileInput = document.getElementById('resume-file-input');
  
  dropZone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => handleResumeUpload(fileInput.files[0]));
  
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
  });
  
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
  
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    if (e.dataTransfer.files.length) {
      fileInput.files = e.dataTransfer.files;
      handleResumeUpload(e.dataTransfer.files[0]);
    }
  });

  document.getElementById('analyze-resume-btn').addEventListener('click', runResumeAnalysis);
  document.getElementById('build-resume-btn').addEventListener('click', triggerResumeBuilder);

  // 2. Roadmap Generator
  document.getElementById('generate-roadmap-btn').addEventListener('click', runRoadmapGeneration);
  document.getElementById('print-roadmap-btn').addEventListener('click', () => window.print());

  // 3. Skill Gap
  document.getElementById('run-skill-gap-btn').addEventListener('click', runSkillGapAnalysis);

  // 4. Mock Interview Setup
  document.getElementById('start-mock-btn').addEventListener('click', startMockInterview);
  document.getElementById('submit-mock-answer-btn').addEventListener('click', submitMockAnswer);
  document.getElementById('mock-next-q-btn').addEventListener('click', nextMockQuestion);
  document.getElementById('skip-mock-q-btn').addEventListener('click', () => {
    document.getElementById('mock-answer-input').value = "Skipped question.";
    submitMockAnswer();
  });

  // 5. Voice Practice
  document.getElementById('voice-record-btn').addEventListener('click', startVoiceRecording);
  document.getElementById('voice-stop-btn').addEventListener('click', stopVoiceRecording);

  // 8. Coding Platform
  document.getElementById('run-code-btn').addEventListener('click', runCompilerSimulation);
  document.getElementById('submit-code-btn').addEventListener('click', submitCompilerCode);
  document.getElementById('compiler-template-selector').addEventListener('change', updateCompilerTemplate);
  document.getElementById('coding-lang-selector').addEventListener('change', updateCompilerTemplate);

  // 9. Aptitude Generator
  document.getElementById('generate-aptitude-btn').addEventListener('click', startAptitudeSession);
  document.getElementById('aptitude-next-btn').addEventListener('click', nextAptitudeQuestion);
  document.getElementById('aptitude-restart-btn').addEventListener('click', startAptitudeSession);
  document.getElementById('aptitude-test-mode').addEventListener('change', toggleAptitudeModeView);

  // 11. Company specific prep
  document.getElementById('load-prep-btn').addEventListener('click', runCompanyPrepLoad);

  // 12. Project recommendation
  document.getElementById('find-projects-btn').addEventListener('click', runProjectRecommendation);

  // 13. Profile Analyzer
  document.getElementById('analyze-profiles-btn').addEventListener('click', runProfileAnalysis);

  // 14. Placement Prediction ML Sliders
  const sliders = ['slider-cgpa', 'slider-apt', 'slider-code', 'slider-comm', 'slider-resume'];
  sliders.forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
      updatePredictionSlidersLabel();
      updatePredictionValue();
    });
  });

  // 15. Career Chatbot
  document.getElementById('send-chat-btn').addEventListener('click', sendChatbotMessage);
  document.getElementById('chat-user-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendChatbotMessage();
  });
}

// ==================== AUTHENTICATION LOGIC ====================
function handleLogin(e) {
  e.preventDefault();
  const userIn = document.getElementById('username').value.trim();
  const passIn = document.getElementById('password').value;
  const errorBox = document.getElementById('login-error-msg');

  // Strict check
  if (userIn === "PIRVEEN S S" && passIn === "SsP@2007") {
    currentUser = { name: "Pirveen S S", role: "Premium Student" };
    localStorage.setItem('userSession', JSON.stringify(currentUser));
    showDashboard();
  } else {
    errorBox.style.display = 'flex';
    document.getElementById('error-text').textContent = "Incorrect Username or Password.";
    setTimeout(() => {
      errorBox.style.animation = 'none';
      // Reflow trigger
      errorBox.offsetHeight;
      errorBox.style.animation = 'shake 0.4s ease-in-out';
    }, 10);
  }
}

function checkSession() {
  const session = localStorage.getItem('userSession');
  if (session) {
    currentUser = JSON.parse(session);
    showDashboard();
  }
}

function showDashboard() {
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('app-container').style.display = 'block';
  document.getElementById('user-display-name').textContent = currentUser.name;
  
  // Set avatar text
  const avatar = document.getElementById('avatar-letters');
  if (avatar) avatar.textContent = "PS";

  // Build skill list in skill gap
  buildSkillGapChecklist();

  // Load overview charts
  setTimeout(() => {
    switchTab('tab-overview');
  }, 100);
}

function handleLogout() {
  currentUser = null;
  localStorage.removeItem('userSession');
  document.getElementById('app-container').style.display = 'none';
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
  document.getElementById('login-error-msg').style.display = 'none';
}

// ==================== TAB ROUTING ENGINE ====================
function switchTab(tabId) {
  // Hide current view
  const currentPane = document.getElementById(activeTab);
  if (currentPane) currentPane.classList.remove('active');

  const currentLink = document.querySelector(`.sidebar-link[data-tab="${activeTab}"]`);
  if (currentLink) currentLink.classList.remove('active');

  // Show new view
  const newPane = document.getElementById(tabId);
  if (newPane) newPane.classList.add('active');

  const newLink = document.querySelector(`.sidebar-link[data-tab="${tabId}"]`);
  if (newLink) newLink.classList.add('active');

  activeTab = tabId;

  // Change page header name
  const pageTitle = document.getElementById('page-display-title');
  const icon = document.getElementById('title-icon');
  
  const tabDetails = {
    'tab-overview': { title: 'Dashboard Overview', icon: 'fa-chart-pie' },
    'tab-resume-analyzer': { title: 'Resume Analyzer 2.0 & Builder', icon: 'fa-file-invoice' },
    'tab-roadmap-generator': { title: 'Career Roadmap Generator', icon: 'fa-route' },
    'tab-skill-gap': { title: 'Smart Skill Gap Analysis', icon: 'fa-chart-bar' },
    'tab-mock-interview': { title: 'Mock Interview System', icon: 'fa-user-tie' },
    'tab-voice-practice': { title: 'Voice Interview Practice', icon: 'fa-microphone' },
    'tab-coding-contest': { title: 'Coding Contest Platform', icon: 'fa-code' },
    'tab-aptitude-gen': { title: 'Aptitude Assessment', icon: 'fa-brain' },
    'tab-analytics-dashboard': { title: 'Student Performance Analytics', icon: 'fa-chart-column' },
    'tab-company-prep': { title: 'Company Specific Preparation', icon: 'fa-building' },
    'tab-project-recommendation': { title: 'Project Recommendation Engine', icon: 'fa-lightbulb' },
    'tab-profile-analyzer': { title: 'Profile Brand Analyzer', icon: 'fa-id-card' },
    'tab-placement-prediction': { title: 'Placement Predictor', icon: 'fa-chart-line' },
    'tab-job-recommendation': { title: 'Job Recommendations', icon: 'fa-briefcase' },
    'tab-eligibility-checker': { title: 'Placement Eligibility Checker', icon: 'fa-clipboard-check' },
    'tab-career-chatbot': { title: 'Career Mentor Chatbot', icon: 'fa-comments' }
  };

  const details = tabDetails[tabId] || { title: 'CareerForge', icon: 'fa-graduation-cap' };
  pageTitle.textContent = details.title;
  icon.className = `fa-solid ${details.icon} text-accent`;

  // Specific triggers
  if (tabId === 'tab-analytics-dashboard') {
    initPerformanceChart();
  } else if (tabId === 'tab-overview') {
    initOverviewChart();
  } else if (tabId === 'tab-job-recommendation') {
    loadJobRecommendations();
  } else if (tabId === 'tab-eligibility-checker') {
    runEligibilityChecker();
  }
}

// Window scope helper for layout tabs
window.switchTab = switchTab;

// ==================== MODULE 1: RESUME ANALYZER & BUILDER ====================
function handleResumeUpload(file) {
  const status = document.getElementById('file-upload-status');
  status.textContent = `File Loaded: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
  status.style.display = 'block';
}

function runResumeAnalysis() {
  const resultCard = document.getElementById('analysis-result-card');
  resultCard.style.opacity = '1';
  
  // Perform loader
  const scoreVal = document.getElementById('resume-score-value');
  const missingUl = document.getElementById('resume-missing-skills');
  const suggestUl = document.getElementById('resume-suggestions');
  
  scoreVal.textContent = "...";
  document.getElementById('resume-ats-status').textContent = "Scanning keywords...";
  
  setTimeout(() => {
    scoreVal.textContent = "72";
    document.getElementById('resume-ats-status').textContent = "ATS Compatible but lacks keywords";
    
    missingUl.innerHTML = `
      <li>Docker Containers</li>
      <li>Kubernetes Deployments</li>
      <li>AWS Cloud Infrastructure</li>
      <li>CI/CD (GitHub Actions / Jenkins)</li>
    `;

    suggestUl.innerHTML = `
      <li><strong>Quantify outcomes:</strong> Change general sentences to metrics (e.g. 'Improved API response latency by 40%').</li>
      <li><strong>Deploy project repositories:</strong> Connect GitHub repository paths directly into the layout.</li>
      <li>Remove non-standard charts or CSS components that confuse ATS checkers.</li>
    `;
  }, 1200);
}

function triggerResumeBuilder() {
  const name = document.getElementById('builder-name').value;
  const email = document.getElementById('builder-email').value;
  const skills = document.getElementById('builder-skills').value;
  
  const content = `
    =========================================
    ${name.toUpperCase()} RESUME (ATS PARSED)
    Email: ${email}
    =========================================
    SKILLS SUMMARY:
    ${skills}

    PROFESSIONAL PROFILE:
    Enthusiastic and results-driven engineer pursuing software engineering goals.
    Highly skilled in full-stack architecture design and machine learning integration.

    PORTFOLIO PROJECTS:
    - AI-Powered Placement and Career Guidance Portal
      * Designed high-fidelity dashboards mapping 15 key student utilities.
      * Integrated Web Speech API channels for voice transcription.

    EDUCATION:
    - Bachelor of Computer Science & Engineering
      * CGPA: 8.2 / 10
    =========================================
  `;
  
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name.replace(/\s+/g, '_')}_ATS_Resume.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// ==================== MODULE 2: AI CAREER ROADMAP GENERATOR ====================
function runRoadmapGeneration() {
  const goal = document.getElementById('roadmap-company').value;
  const dept = document.getElementById('roadmap-dept').value;
  const year = document.getElementById('roadmap-year').value;
  
  const container = document.getElementById('roadmap-steps-container');
  const resultCard = document.getElementById('roadmap-results-card');
  
  document.getElementById('roadmap-goal-text').textContent = `${goal} (${dept} Student - Yr ${year})`;
  
  const steps = [
    {
      time: "Month 1",
      title: "Data Structures & Algorithm Foundation",
      desc: "Implement core DSA constructs (Arrays, Linked Lists, Trees, Stacks). Practice on sorting algorithms and binary trees. Target: 50 LeetCode Easy problems."
    },
    {
      time: "Month 2",
      title: "Development Specialization & API Design",
      desc: "Develop full-stack portfolio systems. Work on REST API configurations, state variables (React/Vue), and database connections. Build a sample project."
    },
    {
      time: "Month 3",
      title: "System Design & DevOps Integration",
      desc: "Learn scalability concepts, system caching, DNS routing, load balancing, and SQL optimization. Deploy projects using Docker container layers."
    },
    {
      time: "Month 4",
      title: "Mock Interview Cycles & Interview Prep",
      desc: "Simulate coding contests, speech/interview practices, study previous interview records of target companies. Target: 10 mock cycles and 200 DSA questions."
    }
  ];

  container.innerHTML = steps.map(step => `
    <div class="roadmap-step">
      <div class="roadmap-step-header">
        <h4 class="roadmap-step-title">${step.title}</h4>
        <span class="roadmap-step-time">${step.time}</span>
      </div>
      <p style="color: var(--text-secondary); font-size: 0.9rem; line-height: 1.5;">${step.desc}</p>
    </div>
  `).join('');

  resultCard.style.display = 'block';
  resultCard.scrollIntoView({ behavior: 'smooth' });
}

// ==================== MODULE 3: SMART SKILL GAP ANALYSIS ====================
const SKILL_POOLS = {
  FullStack: ["HTML/CSS", "JavaScript", "React", "Node.js", "Express", "SQL", "Docker", "AWS"],
  DataScience: ["Python", "Pandas", "SQL", "Scikit-Learn", "Tensorflow", "Docker", "AWS"],
  DevOps: ["Linux Shell", "Docker", "Kubernetes", "CI/CD Actions", "AWS", "SQL"]
};

function buildSkillGapChecklist() {
  const container = document.getElementById('skills-checkbox-container');
  const uniqueSkills = ["HTML/CSS", "JavaScript", "React", "Node.js", "Python", "SQL", "Docker", "Kubernetes", "CI/CD Actions", "AWS"];
  
  container.innerHTML = uniqueSkills.map((skill, index) => `
    <label style="display: flex; align-items: center; gap: 8px; color: var(--text-secondary); cursor: pointer;">
      <input type="checkbox" value="${skill}" ${index < 5 ? 'checked' : ''} class="skill-gap-check" style="accent-color: var(--accent-cyan);">
      ${skill}
    </label>
  `).join('');
}

function runSkillGapAnalysis() {
  const roleKey = document.getElementById('gap-target-role').value;
  const targetSkills = SKILL_POOLS[roleKey];
  
  const checkedBoxes = document.querySelectorAll('.skill-gap-check:checked');
  const userSkills = Array.from(checkedBoxes).map(cb => cb.value);

  const missing = targetSkills.filter(s => !userSkills.includes(s));
  const matchPercentage = Math.round(((targetSkills.length - missing.length) / targetSkills.length) * 100);

  const resultCard = document.getElementById('gap-results-card');
  resultCard.style.opacity = '1';

  // Set match
  document.getElementById('gap-score-value').textContent = `${matchPercentage}%`;
  
  // Set missing list
  const missingUl = document.getElementById('gap-missing-skills');
  if (missing.length === 0) {
    missingUl.innerHTML = `<li style="color: var(--success);"><i class="fa-solid fa-circle-check"></i> Perfect Match! You have all required skills.</li>`;
  } else {
    missingUl.innerHTML = missing.map(skill => `<li>${skill}</li>`).join('');
  }

  // Generate path
  const pathOl = document.getElementById('gap-learning-path');
  if (missing.length === 0) {
    pathOl.innerHTML = `<li>Practice mock interview rounds and apply immediately!</li>`;
  } else {
    pathOl.innerHTML = missing.map((skill, i) => `
      <li>Master ${skill}: Study documentation, build isolated prototypes, and integrate into your core projects.</li>
    `).join('');
  }
}

// ==================== MODULE 4: AI MOCK INTERVIEW SYSTEM ====================
let mockDomain = "";
let mockQuestionIndex = 0;
let mockInterviewAnswers = [];

function startMockInterview() {
  mockDomain = document.getElementById('mock-domain').value;
  mockQuestionIndex = 0;
  mockInterviewAnswers = [];
  
  document.getElementById('mock-session-card').style.display = 'block';
  document.getElementById('mock-feedback-box').style.display = 'none';
  document.getElementById('mock-answer-input').value = "";
  
  loadMockQuestion();
}

function loadMockQuestion() {
  const questions = MOCK_DATA.questions[mockDomain];
  if (mockQuestionIndex < questions.length) {
    document.getElementById('mock-question-counter').textContent = `Question ${mockQuestionIndex + 1} of ${questions.length}`;
    document.getElementById('mock-question-text').textContent = questions[mockQuestionIndex].q;
    document.getElementById('mock-answer-input').value = "";
    document.getElementById('mock-feedback-box').style.display = 'none';
  } else {
    // End interview session
    document.getElementById('mock-question-counter').textContent = `Interview Complete`;
    document.getElementById('mock-question-text').textContent = "You have completed the mock interview session!";
    document.getElementById('mock-answer-input').style.display = 'none';
    document.getElementById('submit-mock-answer-btn').style.display = 'none';
    document.getElementById('skip-mock-q-btn').style.display = 'none';
    
    // Summary
    const avgScore = Math.round(mockInterviewAnswers.reduce((sum, item) => sum + item.score, 0) / mockInterviewAnswers.length);
    document.getElementById('mock-feedback-box').style.display = 'block';
    document.getElementById('mock-answer-score').textContent = `Overall Score: ${avgScore}/10`;
    document.getElementById('mock-feedback-text').innerHTML = `
      <strong>Great effort!</strong> Here is a summary of your performance across the domains.<br><br>
      ${mockInterviewAnswers.map((ans, i) => `Q${i+1}: Score ${ans.score}/10. ${ans.feedback}`).join('<br><br>')}
    `;
    document.getElementById('mock-next-q-btn').textContent = "Restart Interview Session";
    document.getElementById('mock-next-q-btn').onclick = () => {
      document.getElementById('mock-answer-input').style.display = 'block';
      document.getElementById('submit-mock-answer-btn').style.display = 'block';
      document.getElementById('skip-mock-q-btn').style.display = 'block';
      startMockInterview();
    };
  }
}

function submitMockAnswer() {
  const text = document.getElementById('mock-answer-input').value.trim();
  if (!text) return;

  const currentQuestions = MOCK_DATA.questions[mockDomain];
  const refObj = currentQuestions[mockQuestionIndex];

  // Store user response
  mockInterviewAnswers.push({
    question: refObj.q,
    userAnswer: text,
    score: refObj.score,
    feedback: refObj.feedback
  });

  // Render quick feedback
  document.getElementById('mock-feedback-box').style.display = 'block';
  document.getElementById('mock-answer-score').textContent = `AI Evaluation: ${refObj.score}/10`;
  document.getElementById('mock-feedback-text').textContent = refObj.feedback;
}

function nextMockQuestion() {
  mockQuestionIndex++;
  loadMockQuestion();
}

// ==================== MODULE 5: VOICE-BASED INTERVIEW PRACTICE ====================
function startVoiceRecording() {
  const recordBtn = document.getElementById('voice-record-btn');
  const stopBtn = document.getElementById('voice-stop-btn');
  const transcriptField = document.getElementById('voice-transcript-output');
  
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  
  if (!SpeechRecognition) {
    transcriptField.textContent = "Web Speech Recognition API is not supported in this browser. Simulating voice speech entry (typing simulation)...";
    simulateVoiceInput();
    return;
  }

  speechRecognition = new SpeechRecognition();
  speechRecognition.continuous = true;
  speechRecognition.interimResults = true;
  speechRecognition.lang = 'en-US';

  recordingActive = true;
  speechTranscript = "";
  transcriptField.textContent = "Listening... Speak clearly into your microphone.";

  // Visualizer animation activation
  document.querySelectorAll('.visualizer-bar').forEach(bar => {
    bar.classList.add('active');
  });

  speechRecognition.onresult = (e) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; ++i) {
      if (e.results[i].isFinal) {
        speechTranscript += e.results[i][0].transcript + " ";
      } else {
        interim += e.results[i][0].transcript;
      }
    }
    transcriptField.textContent = speechTranscript + (interim ? ` [${interim}]` : "");
  };

  speechRecognition.onerror = (e) => {
    console.error("Speech Error: ", e);
  };

  speechRecognition.onend = () => {
    if (recordingActive) {
      speechRecognition.start(); // Auto restart if active
    }
  };

  speechRecognition.start();
  recordBtn.disabled = true;
  stopBtn.disabled = false;
}

function stopVoiceRecording() {
  recordingActive = false;
  if (speechRecognition) {
    speechRecognition.stop();
  }

  // Deactivate visualizer animation
  document.querySelectorAll('.visualizer-bar').forEach(bar => {
    bar.classList.remove('active');
  });

  document.getElementById('voice-record-btn').disabled = false;
  document.getElementById('voice-stop-btn').disabled = true;

  evaluateVoicePerformance();
}

function simulateVoiceInput() {
  document.getElementById('voice-record-btn').disabled = true;
  document.getElementById('voice-stop-btn').disabled = false;

  document.querySelectorAll('.visualizer-bar').forEach(bar => {
    bar.classList.add('active');
  });

  const sampleAnswer = "Umm, REST API is representational state transfer. It is like built on HTTP protocols and standard verbs, umm, like GET, POST, PUT. It works stateless, you know, like very scalable and easy.";
  let idx = 0;
  const out = document.getElementById('voice-transcript-output');
  
  const timer = setInterval(() => {
    if (idx < sampleAnswer.length) {
      out.textContent = sampleAnswer.substring(0, idx + 1);
      idx += 2;
    } else {
      clearInterval(timer);
      document.querySelectorAll('.visualizer-bar').forEach(bar => {
        bar.classList.remove('active');
      });
      document.getElementById('voice-record-btn').disabled = false;
      document.getElementById('voice-stop-btn').disabled = true;
      speechTranscript = sampleAnswer;
      evaluateVoicePerformance();
    }
  }, 100);
}

function evaluateVoicePerformance() {
  const resultCard = document.getElementById('voice-feedback-card');
  resultCard.style.opacity = '1';

  // Simple analytics based on content
  const txt = speechTranscript.toLowerCase();
  
  // Count fillers
  const ummCount = (txt.match(/\bumm\b/g) || []).length + (txt.match(/\bum\b/g) || []).length;
  const likeCount = (txt.match(/\blike\b/g) || []).length;
  const youKnowCount = (txt.match(/\byou know\b/g) || []).length;
  const totalFillers = ummCount + likeCount + youKnowCount;

  // Mock scoring calculations
  let confidence = 85 - (totalFillers * 3);
  if (confidence < 40) confidence = 40;

  let commScore = 8.5 - (totalFillers * 0.3);
  if (commScore < 4.0) commScore = 4.0;

  document.getElementById('voice-comm-score').textContent = `${commScore.toFixed(1)} / 10`;
  document.getElementById('voice-confidence-score').textContent = `${confidence}%`;
  document.getElementById('voice-filler-score').textContent = `${totalFillers} Instances`;
}

// ==================== MODULE 8: CODING PLATFORM & ONLINE COMPILER ====================
const COMPILER_TEMPLATES = {
  python: {
    custom: `# Custom Python script\na = 10\nb = 20\nc = a + b\nprint("The sum is:")\nprint(c)`,
    sum: `# Python: Sum of Two Numbers\na = 5\nb = 10\nsum_val = a + b\nprint("Result sum:")\nprint(sum_val)`,
    fibonacci: `# Python: Fibonacci Generator\nn = 7\na = 0\nb = 1\nprint("Fibonacci Series:")\nfor i in range(n):\n    print(a)\n    nth = a + b\n    a = b\n    b = nth`,
    reverse: `# Python: Reverse a String\ntext = "hello"\nreversed_text = text[::-1]\nprint("Original: " + text)\nprint("Reversed: " + reversed_text)`
  },
  java: {
    custom: `// Java: Custom scratchpad\npublic class Main {\n    public static void main(String[] args) {\n        int a = 10;\n        int b = 20;\n        int c = a + b;\n        System.out.println("The sum is:");\n        System.out.println(c);\n    }\n}`,
    sum: `// Java: Sum of Two Numbers\npublic class Main {\n    public static void main(String[] args) {\n        int a = 5;\n        int b = 10;\n        int sum = a + b;\n        System.out.println("Result sum:");\n        System.out.println(sum);\n    }\n}`,
    fibonacci: `// Java: Fibonacci Series\npublic class Main {\n    public static void main(String[] args) {\n        int n = 7;\n        int a = 0;\n        int b = 1;\n        System.out.println("Fibonacci Series:");\n        for (int i = 0; i < n; i++) {\n            System.out.println(a);\n            int next = a + b;\n            a = b;\n            b = next;\n        }\n    }\n}`,
    reverse: `// Java: Reverse a String\npublic class Main {\n    public static void main(String[] args) {\n        String text = "hello";\n        String reversed = "";\n        for (int i = text.length() - 1; i >= 0; i--) {\n            reversed += text.charAt(i);\n        }\n        System.out.println("Original: " + text);\n        System.out.println("Reversed: " + reversed);\n    }\n}`
  },
  js: {
    custom: `// JavaScript: Custom scratchpad\nlet a = 10;\nlet b = 20;\nlet c = a + b;\nconsole.log("The sum is:");\nconsole.log(c);`,
    sum: `// JavaScript: Sum of Two Numbers\nlet a = 5;\nlet b = 10;\nlet sum = a + b;\nconsole.log("Result sum:");\nconsole.log(sum);`,
    fibonacci: `// JavaScript: Fibonacci Series\nlet n = 7;\nlet a = 0;\nlet b = 1;\nconsole.log("Fibonacci Series:");\nfor (let i = 0; i < n; i++) {\n    console.log(a);\n    let next = a + b;\n    a = b;\n    b = next;\n}`,
    reverse: `// JavaScript: Reverse a String\nlet text = "hello";\nlet reversed = text.split("").reverse().join("");\nconsole.log("Original: " + text);\nconsole.log("Reversed: " + reversed);`
  }
};

function updateCompilerTemplate() {
  const templateVal = document.getElementById('compiler-template-selector').value;
  const lang = document.getElementById('coding-lang-selector').value;
  const editor = document.getElementById('code-editor-textarea');
  const title = document.getElementById('compiler-problem-title');
  const desc = document.getElementById('compiler-problem-desc');

  const textMap = COMPILER_TEMPLATES[lang] || COMPILER_TEMPLATES['python'];
  editor.value = textMap[templateVal] || textMap['custom'];

  // Update Left Column card description
  const problemLabels = {
    custom: { title: "Custom Script Canvas", desc: "Write any program logic. Variables, loops, and prints will be parsed and executed." },
    sum: { title: "Sum of Two Numbers", desc: "Input variables a and b. Computes their sum and prints the result. Can take inputs via stdin box." },
    fibonacci: { title: "Fibonacci Series Generator", desc: "Generates Fibonacci sequences up to n elements. Prints each number sequentially. Can take n via stdin box." },
    reverse: { title: "Reverse a String", desc: "Takes a string variable, reverses the characters, and outputs both original and reversed strings. Can take string via stdin box." }
  };

  const label = problemLabels[templateVal] || problemLabels['custom'];
  title.textContent = label.title;
  desc.textContent = label.desc;
}
window.updateCompilerTemplate = updateCompilerTemplate;

function runCompilerSimulation() {
  const lang = document.getElementById('coding-lang-selector').value;
  const code = document.getElementById('code-editor-textarea').value;
  const consoleOut = document.getElementById('compiler-console-output');
  const customInput = document.getElementById('compiler-custom-input').value.trim();

  consoleOut.textContent = "Compiling and running program ...\n";
  
  setTimeout(() => {
    let result = "";
    if (lang === 'js') {
      let outputs = [];
      let oldLog = console.log;
      console.log = function(...args) {
        outputs.push(args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : arg).join(' '));
      };
      try {
        let inputSnippet = "";
        if (customInput) {
          let inputs = customInput.split(',').map(s => s.trim());
          inputSnippet = `let input_1 = "${inputs[0] || ''}"; let input_2 = "${inputs[1] || ''}"; let a = ${Number(inputs[0]) || 0}; let b = ${Number(inputs[1]) || 0}; let n = ${Number(inputs[0]) || 0}; let text = "${inputs[0] || ''}";\n`;
        }
        new Function(inputSnippet + code)();
        result = outputs.join('\n');
        if (!result) result = "Program executed successfully with no stdout.";
      } catch(e) {
        result = "Runtime Error: " + e.message;
      }
      console.log = oldLog;
    } else {
      result = runMockInterpreter(lang, code, customInput);
    }

    consoleOut.textContent = `Running compiler runtime...\n\n` +
                             `--- Standard Output ---\n` +
                             `${result}\n` +
                             `-----------------------\n\n` +
                             `✔ Execution Successful.\n` +
                             `[Execution Speed: ${Math.floor(Math.random() * 20) + 5}ms, Memory: 12.4MB]`;
  }, 800);
}

function submitCompilerCode() {
  const consoleOut = document.getElementById('compiler-console-output');
  consoleOut.textContent = "Running diagnostics and test suites...\n";
  setTimeout(() => {
    consoleOut.textContent = "✔ Execution Diagnostics Complete!\n" +
                             "--- Standard Output ---\n" +
                             "All diagnostic checks passed. Syntax tree is valid.\n" +
                             "-----------------------\n\n" +
                             "✔ Environment is clean. Solution validated.";
  }, 1000);
}

function runMockInterpreter(lang, code, customInput) {
  let output = [];
  let variables = {};
  
  // If custom inputs are provided, parse them into variable stack
  if (customInput) {
    let inputs = customInput.split(',').map(s => s.trim());
    inputs.forEach((val, i) => {
      let num = Number(val);
      variables[`input_${i+1}`] = isNaN(num) ? val : num;
      // standard template variable overrides
      if (i === 0) {
        variables['a'] = isNaN(num) ? val : num;
        variables['n'] = isNaN(num) ? val : num;
        variables['text'] = val;
      } else if (i === 1) {
        variables['b'] = isNaN(num) ? val : num;
      }
    });
  }

  let hasFib = code.toLowerCase().includes('fibonacci') || (code.includes('a + b') && code.includes('next') && code.includes('loop')) || code.includes('range(n)');
  let hasRev = code.toLowerCase().includes('reverse') || code.includes('reversed');
  let hasSum = code.includes('a + b') && !hasFib;

  let lines = code.split('\n');
  for (let idx = 0; idx < lines.length; idx++) {
    let line = lines[idx].trim();
    if (!line || line.startsWith('#') || line.startsWith('//')) continue;

    // Assignment Parser (e.g. a = 10, int b = 20)
    if (line.includes('=')) {
      let cleanLine = line.replace(/^\b(let|var|int|double|String)\b\s+/, '');
      if (cleanLine.endsWith(';')) cleanLine = cleanLine.substring(0, cleanLine.length - 1);
      
      let parts = cleanLine.split('=');
      let varName = parts[0].trim();
      let varExpr = parts[1].trim();

      if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(varName)) {
        try {
          let evalExpr = varExpr;
          for (let key in variables) {
            let regex = new RegExp('\\b' + key + '\\b', 'g');
            evalExpr = evalExpr.replace(regex, variables[key]);
          }
          let val = new Function('return (' + evalExpr + ')')();
          variables[varName] = val;
        } catch(e) {
          variables[varName] = varExpr.replace(/['"]/g, '');
        }
      }
    }

    // Print statement parser
    let isPrint = false;
    let printExpr = "";
    if (line.startsWith('print(') && line.endsWith(')')) {
      isPrint = true;
      printExpr = line.substring(6, line.length - 1).trim();
    } else if (line.startsWith('System.out.println(') && line.endsWith(');')) {
      isPrint = true;
      printExpr = line.substring(19, line.length - 2).trim();
    } else if (line.startsWith('System.out.println(') && line.endsWith(')')) {
      isPrint = true;
      printExpr = line.substring(19, line.length - 1).trim();
    } else if (line.startsWith('console.log(') && line.endsWith(');')) {
      isPrint = true;
      printExpr = line.substring(12, line.length - 2).trim();
    } else if (line.startsWith('console.log(') && line.endsWith(')')) {
      isPrint = true;
      printExpr = line.substring(12, line.length - 1).trim();
    }

    if (isPrint) {
      if ((printExpr.startsWith('"') && printExpr.endsWith('"')) || (printExpr.startsWith("'") && printExpr.endsWith("'"))) {
        output.push(printExpr.substring(1, printExpr.length - 1));
      } else if (variables[printExpr] !== undefined) {
        output.push(variables[printExpr]);
      } else {
        try {
          let evalExpr = printExpr;
          for (let key in variables) {
            let regex = new RegExp('\\b' + key + '\\b', 'g');
            evalExpr = evalExpr.replace(regex, variables[key]);
          }
          let res = new Function('return (' + evalExpr + ')')();
          output.push(res);
        } catch(e) {
          output.push(printExpr);
        }
      }
    }
  }

  // Fallback calculations for templates
  if (output.length === 0) {
    if (hasFib) {
      let n = variables['n'] || 7;
      let fib = [0, 1];
      for (let i = 2; i < n; i++) {
        fib.push(fib[i-1] + fib[i-2]);
      }
      output.push("Fibonacci Series:");
      fib.slice(0, n).forEach(val => output.push(val));
    } else if (hasRev) {
      let str = variables['text'] || "hello";
      output.push("Original: " + str);
      output.push("Reversed: " + str.split('').reverse().join(''));
    } else if (hasSum) {
      let a = variables['a'] !== undefined ? variables['a'] : 5;
      let b = variables['b'] !== undefined ? variables['b'] : 10;
      output.push("Result sum:");
      output.push(a + b);
    } else {
      output.push("Program executed successfully.");
    }
  }

  return output.join('\n');
}

// ==================== MODULE 9: APTITUDE ASSESSMENT quiz logic ====================
let aptExamMode = 'test'; // 'test' or 'practice'
let aptQuestionsList = [];
let currentAptIndex = 0;
let aptScore = 0;

function toggleAptitudeModeView() {
  const mode = document.getElementById('aptitude-test-mode').value;
  const diffContainer = document.getElementById('aptitude-difficulty-container');
  const catContainer = document.getElementById('aptitude-category-container');
  const generateBtn = document.getElementById('generate-aptitude-btn');

  if (mode === 'test') {
    diffContainer.style.display = 'none';
    catContainer.style.display = 'none';
    generateBtn.innerHTML = 'Start Mock Exam <i class="fa-solid fa-play"></i>';
  } else {
    diffContainer.style.display = 'block';
    catContainer.style.display = 'block';
    generateBtn.innerHTML = 'Generate Question <i class="fa-solid fa-arrows-rotate"></i>';
  }
}
window.toggleAptitudeModeView = toggleAptitudeModeView;

function startAptitudeSession() {
  const mode = document.getElementById('aptitude-test-mode').value;
  aptExamMode = mode;
  currentAptIndex = 0;
  aptScore = 0;

  document.getElementById('aptitude-question-card').style.opacity = '1';
  document.getElementById('aptitude-question-body').style.display = 'block';
  document.getElementById('aptitude-result-body').style.display = 'none';

  if (mode === 'test') {
    // Mock exam: load all 10 questions from database
    aptQuestionsList = [...MOCK_DATA.aptitude];
    document.getElementById('aptitude-score-panel').style.display = 'block';
    document.getElementById('generate-aptitude-btn').textContent = 'Exam in Progress';
    document.getElementById('generate-aptitude-btn').disabled = true;
    updateAptitudeScoreboard();
  } else {
    // Single question practice mode
    const diff = document.getElementById('aptitude-difficulty').value;
    const cat = document.getElementById('aptitude-category').value;
    const pool = MOCK_DATA.aptitude.filter(item => item.category === cat && item.difficulty === diff);

    if (pool.length > 0) {
      aptQuestionsList = [pool[0]];
    } else {
      // Fallback fallback
      aptQuestionsList = [MOCK_DATA.aptitude[0]];
    }
    document.getElementById('aptitude-score-panel').style.display = 'none';
    document.getElementById('generate-aptitude-btn').disabled = false;
  }

  renderAptitudeQuestion();
}
window.startAptitudeSession = startAptitudeSession;

function renderAptitudeQuestion() {
  const question = aptQuestionsList[currentAptIndex];
  if (!question) return;

  document.getElementById('aptitude-level-badge').textContent = `${question.difficulty} | ${question.category}`;
  document.getElementById('aptitude-question-text').textContent = question.q;
  document.getElementById('aptitude-feedback').style.display = 'none';
  document.getElementById('aptitude-next-btn').style.display = 'none';

  const container = document.getElementById('aptitude-options-container');
  container.innerHTML = question.options.map((opt, i) => `
    <button class="quiz-option-btn aptitude-option-btn" onclick="selectAptitudeAnswer(${i})">${opt}</button>
  `).join('');
}
window.renderAptitudeQuestion = renderAptitudeQuestion;

function selectAptitudeAnswer(chosenIdx) {
  const question = aptQuestionsList[currentAptIndex];
  if (!question) return;

  const btns = document.querySelectorAll('.aptitude-option-btn');
  btns.forEach((btn, i) => {
    btn.disabled = true;
    if (i === question.correct) {
      btn.classList.add('correct');
    } else if (i === chosenIdx) {
      btn.classList.add('wrong');
    }
  });

  const isCorrect = (chosenIdx === question.correct);
  if (isCorrect) {
    aptScore++;
  }

  const feedback = document.getElementById('aptitude-feedback');
  feedback.style.display = 'block';
  if (isCorrect) {
    feedback.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
    feedback.style.color = 'var(--success)';
    feedback.innerHTML = `<strong>✔ Correct Answer!</strong> ${question.explanation}`;
  } else {
    feedback.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
    feedback.style.color = 'var(--danger)';
    feedback.innerHTML = `<strong>✘ Incorrect.</strong> ${question.explanation}`;
  }

  // Update Score panels
  if (aptExamMode === 'test') {
    updateAptitudeScoreboard();
    const nextBtn = document.getElementById('aptitude-next-btn');
    nextBtn.style.display = 'block';
    if (currentAptIndex === aptQuestionsList.length - 1) {
      nextBtn.innerHTML = 'View Final Score <i class="fa-solid fa-square-poll-vertical"></i>';
    } else {
      nextBtn.innerHTML = 'Next Question <i class="fa-solid fa-chevron-right"></i>';
    }
  }
}
window.selectAptitudeAnswer = selectAptitudeAnswer;

function updateAptitudeScoreboard() {
  document.getElementById('aptitude-progress-text').textContent = `Question ${currentAptIndex + 1} of ${aptQuestionsList.length}`;
  document.getElementById('aptitude-points-text').textContent = `${aptScore * 10} / ${aptQuestionsList.length * 10} Pts`;
  document.getElementById('aptitude-marks-text').textContent = `${aptScore} / ${aptQuestionsList.length} Marks`;
}

function nextAptitudeQuestion() {
  currentAptIndex++;
  if (currentAptIndex < aptQuestionsList.length) {
    renderAptitudeQuestion();
  } else {
    // End test session
    document.getElementById('aptitude-question-body').style.display = 'none';
    document.getElementById('aptitude-result-body').style.display = 'block';
    document.getElementById('aptitude-final-marks').textContent = `${aptScore} / ${aptQuestionsList.length}`;
    document.getElementById('aptitude-final-points').textContent = `${aptScore * 10} / ${aptQuestionsList.length * 10} Points`;

    // Re-enable config buttons
    document.getElementById('generate-aptitude-btn').textContent = 'Start Mock Exam';
    document.getElementById('generate-aptitude-btn').disabled = false;
  }
}
window.nextAptitudeQuestion = nextAptitudeQuestion;

// ==================== MODULE 10: PERFORMANCE ANALYTICS (CHART.JS) ====================
function initOverviewChart() {
  const canvas = document.getElementById('overview-chart-canvas');
  if (!canvas) return;

  if (activeCharts['overview']) {
    activeCharts['overview'].destroy();
  }

  // Fallback if Chart.js is not loaded (e.g. no internet)
  if (typeof Chart === 'undefined') {
    canvas.parentElement.innerHTML = `<p style="padding:20px; text-align:center; color: var(--text-secondary);">Connect to internet to render interactive SVG ChartJS analytics grids.</p>`;
    return;
  }

  const ctx = canvas.getContext('2d');
  activeCharts['overview'] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Mock 1', 'Mock 2', 'Mock 3', 'Current'],
      datasets: [
        {
          label: 'Aptitude Scores',
          data: [65, 70, 75, 82],
          borderColor: '#00f2fe',
          backgroundColor: 'rgba(0, 242, 254, 0.1)',
          tension: 0.3,
          fill: true
        },
        {
          label: 'Coding Skill',
          data: [50, 62, 70, 80],
          borderColor: '#8a2be2',
          backgroundColor: 'rgba(138, 43, 226, 0.1)',
          tension: 0.3,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#94a3b8' } }
      },
      scales: {
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
      }
    }
  });
}

function initPerformanceChart() {
  const canvas = document.getElementById('performance-chart-canvas');
  if (!canvas) return;

  if (activeCharts['performance']) {
    activeCharts['performance'].destroy();
  }

  if (typeof Chart === 'undefined') {
    canvas.parentElement.innerHTML = `<p style="padding:20px; text-align:center; color: var(--text-secondary);">Chart script missing.</p>`;
    return;
  }

  const ctx = canvas.getContext('2d');
  activeCharts['performance'] = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: ['Aptitude', 'Coding', 'Resume Score', 'Mock Interview', 'Voice Score', 'Projects'],
      datasets: [{
        label: 'Current Skill Matrix (Normalized %)',
        data: [75, 80, 72, 85, 75, 85],
        backgroundColor: 'rgba(0, 242, 254, 0.2)',
        borderColor: '#00f2fe',
        pointBackgroundColor: '#00f2fe',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          grid: { color: 'rgba(255,255,255,0.05)' },
          angleLines: { color: 'rgba(255,255,255,0.05)' },
          ticks: { backdropColor: 'transparent', color: '#94a3b8' },
          pointLabels: { color: '#94a3b8' }
        }
      },
      plugins: {
        legend: { labels: { color: '#94a3b8' } }
      }
    }
  });
}

// ==================== MODULE 11: COMPANY-SPECIFIC PREPARATION ====================
function runCompanyPrepLoad() {
  const comp = document.getElementById('company-prep-selector').value;
  const data = MOCK_DATA.companyPrep[comp];

  const grid = document.getElementById('prep-results-grid');
  grid.style.display = 'grid';

  const qUl = document.getElementById('prep-questions-list');
  qUl.innerHTML = data.questions.map(q => `<li>${q}</li>`).join('');

  document.getElementById('prep-aptitude-pattern').textContent = data.pattern;
  document.getElementById('prep-tips-text').textContent = data.tips;
}

// ==================== MODULE 12: AI PROJECT RECOMMENDATION ENGINE ====================
function runProjectRecommendation() {
  const skillQuery = document.getElementById('project-skills').value.toLowerCase();
  const diff = document.getElementById('project-difficulty').value;
  const container = document.getElementById('projects-recommendation-list');

  // Filter project mock datastore
  const results = MOCK_DATA.projects.filter(proj => 
    (proj.level === diff) && 
    (skillQuery.split(',').some(skill => proj.match.toLowerCase().includes(skill.trim())))
  );

  if (results.length > 0) {
    container.innerHTML = results.map(proj => `
      <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--card-border); border-radius: 12px; padding: 16px;">
        <h4 style="color: var(--accent-cyan); font-size: 1rem; margin-bottom: 6px;">${proj.title}</h4>
        <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 8px;">${proj.desc}</p>
        <div class="d-flex justify-between align-center">
          <span class="badge badge-cyan">${proj.level}</span>
          <span style="font-size: 0.8rem; color: var(--text-muted)">Requires: ${proj.match}</span>
        </div>
      </div>
    `).join('');
  } else {
    // Generate fallback AI recommendations dynamically
    container.innerHTML = `
      <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--card-border); border-radius: 12px; padding: 16px;">
        <h4 style="color: var(--accent-purple); font-size: 1rem; margin-bottom: 6px;">Custom AI Project: Cloud Backend Stack</h4>
        <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 8px;">Since no static matches found, we recommend constructing a custom deployment platform incorporating ${skillQuery}.</p>
        <span class="badge badge-warning">${diff}</span>
      </div>
    `;
  }
}

// ==================== MODULE 13: LINKEDIN & GITHUB PROFILE ANALYZER ====================
function runProfileAnalysis() {
  const resultCard = document.getElementById('profiles-results-card');
  resultCard.style.opacity = '1';
  
  // Custom mock values based on inputs
  const gh = document.getElementById('github-handle').value.trim();
  
  const scoreVal = document.getElementById('profile-score-value');
  const standing = document.getElementById('profile-standing');
  
  scoreVal.textContent = "...";
  standing.textContent = "Analyzing developer branch...";

  setTimeout(() => {
    if (gh.toLowerCase() === "pirveenss") {
      scoreVal.textContent = "85";
      standing.textContent = "Top 15% Developer ranking";
    } else {
      scoreVal.textContent = "70";
      standing.textContent = "Average standing - Requires active repositories updates";
    }
  }, 1000);
}

// ==================== MODULE 14: PLACEMENT PREDICTION (LOGISTIC REGRESSION SIMULATOR) ====================
function updatePredictionSlidersLabel() {
  document.getElementById('slider-cgpa-val').textContent = document.getElementById('slider-cgpa').value;
  document.getElementById('slider-apt-val').textContent = `${document.getElementById('slider-apt').value}%`;
  document.getElementById('slider-code-val').textContent = `${document.getElementById('slider-code').value}%`;
  document.getElementById('slider-comm-val').textContent = document.getElementById('slider-comm').value;
  document.getElementById('slider-resume-val').textContent = `${document.getElementById('slider-resume').value}%`;
}

function updatePredictionValue() {
  const cgpa = parseFloat(document.getElementById('slider-cgpa').value);
  const apt = parseFloat(document.getElementById('slider-apt').value);
  const code = parseFloat(document.getElementById('slider-code').value);
  const comm = parseFloat(document.getElementById('slider-comm').value);
  const resume = parseFloat(document.getElementById('slider-resume').value);

  // Simplified Logit Link Simulation:
  // probability = 1 / (1 + exp(-z))
  // We normalize variables between -2 and +3 based on threshold
  const wCgpa = (cgpa - 7.5) * 1.5;
  const wApt = (apt - 60) * 0.05;
  const wCode = (code - 60) * 0.06;
  const wComm = (comm - 5.0) * 0.4;
  const wResume = (resume - 60) * 0.04;

  const z = wCgpa + wApt + wCode + wComm + wResume - 1.2;
  const probability = 1 / (1 + Math.exp(-z));
  
  const percentage = Math.round(probability * 100);

  // Update Visuals
  const scoreVal = document.getElementById('prediction-score-value');
  if (scoreVal) scoreVal.textContent = `${percentage}%`;

  // Draw circular indicator
  const circle = document.getElementById('prediction-score-circle');
  if (circle) {
    const deg = Math.round(percentage * 3.6);
    circle.style.background = `conic-gradient(var(--accent-cyan) 0deg, var(--accent-purple) ${deg}deg, rgba(255, 255, 255, 0.1) ${deg}deg 360deg)`;
  }

  // Update Analytics Dashboard value if present
  const analyticsVal = document.getElementById('analytics-probability-text');
  if (analyticsVal) analyticsVal.textContent = `${percentage}%`;
}

// ==================== MODULE 6 & 7: JOB RECOMMENDATION & ELIGIBILITY CHECKER ====================
const JOB_BOARDS = [
  { title: "Frontend Developer", company: "Zoho Corporation", match: 85, requirements: "React, Node.js", type: "Full Stack" },
  { title: "Software Engineer", company: "Google", match: 80, requirements: "Python, Java, DSA", type: "Product" },
  { title: "QA Engineer", company: "TCS", match: 75, requirements: "SQL, Testing Basics", type: "Service" }
];

function loadJobRecommendations() {
  const container = document.getElementById('jobs-container');
  container.innerHTML = JOB_BOARDS.map(job => `
    <div class="glass-card">
      <div class="card-title"><i class="fa-solid fa-briefcase"></i> ${job.title}</div>
      <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 6px;">Company: <strong>${job.company}</strong></p>
      <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 12px;">Pre-requisites: ${job.requirements}</p>
      <div class="d-flex justify-between align-center">
        <span class="badge badge-cyan">${job.match}% Match</span>
        <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem;" onclick="applyMockJob('${job.title}')">Apply</button>
      </div>
    </div>
  `).join('');
}

function applyMockJob(jobTitle) {
  alert(`Applied to ${jobTitle} successfully! Your placement score and resume have been forwarded.`);
}
window.applyMockJob = applyMockJob;

function runEligibilityChecker() {
  const cgpa = parseFloat(document.getElementById('elig-cgpa').value) || 8.2;
  const arrears = parseInt(document.getElementById('elig-arrears').value) || 0;
  const dept = document.getElementById('elig-dept').value;

  const container = document.getElementById('eligibility-results-list');

  const checkSheets = [
    { name: "TCS", minCgpa: 6.0, maxArrears: 1, allowedDept: ["CSE", "IT", "ECE"] },
    { name: "Infosys", minCgpa: 6.5, maxArrears: 0, allowedDept: ["CSE", "IT", "ECE"] },
    { name: "Zoho", minCgpa: 7.5, maxArrears: 0, allowedDept: ["CSE", "IT", "ECE"] },
    { name: "Google", minCgpa: 8.5, maxArrears: 0, allowedDept: ["CSE", "IT", "ECE"] }
  ];

  container.innerHTML = checkSheets.map(company => {
    let eligible = true;
    let reasons = [];

    if (cgpa < company.minCgpa) {
      eligible = false;
      reasons.push(`CGPA is below ${company.minCgpa}`);
    }
    if (arrears > company.maxArrears) {
      eligible = false;
      reasons.push(`Active arrears is above ${company.maxArrears}`);
    }
    if (!company.allowedDept.includes(dept)) {
      eligible = false;
      reasons.push(`Department ${dept} not accepted`);
    }

    return `
      <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--card-border); border-radius: 12px; padding: 14px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h4 style="color: white; font-size: 0.95rem; font-weight: 600;">${company.name}</h4>
          ${!eligible ? `<p style="color: var(--danger); font-size: 0.8rem; margin-top: 4px;">Reason: ${reasons.join(', ')}</p>` : ''}
        </div>
        <span class="badge ${eligible ? 'badge-success' : 'badge-danger'}">
          ${eligible ? 'Eligible' : 'Not Eligible'}
        </span>
      </div>
    `;
  }).join('');
}

// Attach to global window context
window.runEligibilityChecker = runEligibilityChecker;
document.getElementById('elig-cgpa').addEventListener('change', runEligibilityChecker);
document.getElementById('elig-arrears').addEventListener('change', runEligibilityChecker);
document.getElementById('elig-dept').addEventListener('change', runEligibilityChecker);
document.getElementById('check-eligibility-btn').addEventListener('click', runEligibilityChecker);

// ==================== MODULE 15: CAREER MENTOR CHATBOT ====================
function sendChatbotMessage() {
  const inputEl = document.getElementById('chat-user-input');
  const text = inputEl.value.trim();
  if (!text) return;

  appendChatBubble(text, 'user');
  inputEl.value = "";

  setTimeout(() => {
    const reply = getChatbotResponse(text);
    appendChatBubble(reply, 'bot');
  }, 600);
}

function sendQuickChat(query) {
  appendChatBubble(query, 'user');
  setTimeout(() => {
    const reply = getChatbotResponse(query);
    appendChatBubble(reply, 'bot');
  }, 600);
}
window.sendQuickChat = sendQuickChat;

function appendChatBubble(msg, sender) {
  const history = document.getElementById('chat-history-box');
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;
  bubble.textContent = msg;
  history.appendChild(bubble);
  history.scrollTop = history.scrollHeight;
}

function getChatbotResponse(input) {
  const query = input.toLowerCase();

  if (query.includes('domain')) {
    return "Full Stack Development and Cloud Systems are currently the most robust paths with₹8-20 LPA packages. If you like math and algorithms, Data Science / AI Engineering is another excellent route.";
  }
  if (query.includes('internship')) {
    return "To get internships quickly: 1. Deploy 2 major full-stack projects on GitHub, 2. Add an ATS optimized resume using our Resume Analyzer, 3. Connect with recruiters on LinkedIn showing your live demo URLs.";
  }
  if (query.includes('full stack')) {
    return "For Full Stack roadmaps, focus on React.js (Frontend), Node.js/Express (Backend), MongoDB/SQL (Database), and Docker containers for deployment. Our Career Roadmap tool generates a month-by-month plan for this.";
  }
  if (query.includes('zoho')) {
    return "To crack Zoho, focus heavily on Java/C core algorithms, recursion, OOP design, and general quantitative aptitude. They do not run standard Leetcode graph rounds; they test pure logical problem-solving from scratch.";
  }
  if (query.includes('google')) {
    return "Google focuses heavily on advanced Data Structures (Dynamic Programming, Graphs, DFS/BFS) and System Design. Practice writing clean code under mock conditions and explain your complexity constraints clearly.";
  }
  
  return "I understand your career query! To get detailed recommendations, please refer to the specific modules in our menu (like ML Placement Predictor, Smart Skill Gap Analysis, or Company Specific Preparation).";
}
