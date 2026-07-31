// src/components/PlacementPrep.jsx
import React, { useState, useRef, useEffect } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  CheckCircle2, 
  ListChecks, 
  Briefcase, 
  HelpCircle, 
  MessageSquare, 
  UploadCloud, 
  Check, 
  X, 
  ChevronRight, 
  ChevronLeft,
  LogOut, 
  ArrowLeft, 
  BookOpen, 
  Sparkles, 
  Play, 
  Award,
  Loader2,
  RefreshCw,
  Send,
  Plus,
  ArrowRight
} from 'lucide-react';
import './PlacementPrep.css';
import { useCoordinator } from '../orchestrator/CoordinatorContext';
import { EVENTS } from '../orchestrator/EventBus';

// Default mock data (matches the suggested Java Developer role layout)
const defaultPlacementData = {
  suggestedRole: 'Hardware Design Engineer',
  readinessScore: 68,
  resumeScore: 74,
  atsScore: 72,
  codingScore: 55,
  communicationScore: 88,
  projectsScore: 65,
  strengths: [
    "Strong foundation in digital design concepts (logic gates, flip-flops, logic levels)",
    "Familiarity with hardware description languages (Verilog/VHDL)",
    "Hands-on microcontroller lab experience (8051, Arduino, basic STM32)"
  ],
  weaknesses: [
    "Needs deeper understanding of physical design flows and ASIC layout verification.",
    "Limited experience with high-speed PCB board layout validation.",
    "Lack of advanced FPGA synthesis and timing closure certifications."
  ],
  skillsHave: ["Verilog", "Digital Design", "FPGA", "Microcontrollers", "C", "PCB Design", "Circuit Theory"],
  skillsNeed: ["SystemVerilog", "ASIC Design", "Static Timing Analysis (STA)", "UVM", "Scripting (Tcl/Perl)"],
  upskillingPathway: [
    { week: 1, title: "HDL Design & Verification", desc: "Master Verilog coding syntax, coding styles, clock domain crossing, and basic testbench construction." },
    { week: 2, title: "Static Timing Analysis (STA)", desc: "Learn setup/hold time equations, timing violations, clock skew, jitter, and timing constraints definition." },
    { week: 3, title: "ASIC/FPGA Design Flow", desc: "Understand logic synthesis steps, floorplanning, physical placement, routing, and design rule checks." },
    { week: 4, title: "SystemVerilog & UVM", desc: "Explore object-oriented verification models, constrained random stimulus, and structural testing." }
  ],
  dsaRoadmap: [
    {
      topic: "Digital Design & Logic",
      questions: [
        { name: "Design a 4-bit synchronous counter", difficulty: "Easy", completed: true },
        { name: "Detect overlap sequences using Mealy FSM", difficulty: "Medium", completed: false },
        { name: "Implement a glitch-free clock multiplexer", difficulty: "Medium", completed: false }
      ]
    },
    {
      topic: "Computer Architecture",
      questions: [
        { name: "Cache memory mapping logic rules", difficulty: "Easy", completed: true },
        { name: "Resolve data hazards in 5-stage pipeline", difficulty: "Medium", completed: false },
        { name: "Explain MSI cache coherence protocol steps", difficulty: "Medium", completed: false }
      ]
    }
  ],
  technicalQuestions: [
    {
      question: "Explain setup and hold time. What happens if either is violated?",
      answer: "Setup time is the minimum time data must remain stable before the active clock edge. Hold time is the minimum time data must remain stable after the active clock edge. If setup time is violated, the data fails to propagate correctly, leading to metastability. If hold time is violated, the data changes too fast and is not captured, also causing logical failure."
    },
    {
      question: "What is clock domain crossing (CDC) and how do you prevent CDC metastability?",
      answer: "CDC occurs when a signal transfers from one clock domain to another asynchronous domain. If the destination clock captures the signal during a transition, it enters a metastable state. To prevent this, developers use synchronizers, such as a 2-stage flip-flop synchronizer for slow control signals, or asynchronous FIFOs with Gray code counters for data buses."
    }
  ]
};

const getCompanyPrepData = (role) => {
  const isHardware = role && (
    role.toLowerCase().includes('hardware') || 
    role.toLowerCase().includes('embedded') || 
    role.toLowerCase().includes('vlsi') || 
    role.toLowerCase().includes('asic') || 
    role.toLowerCase().includes('electronics') ||
    role.toLowerCase().includes('circuit')
  );

  if (isHardware) {
    return {
      TCS: {
        description: "Tata Consultancy Services (TCS) focuses on digital electronics fundamentals, aptitude, and basic embedded concepts for hardware roles.",
        rounds: [
          { num: "Round 1", title: "NQT Cognitive & Subject Test", desc: "Cognitive assessment covering Quantitative Aptitude, Verbal Ability, and Logical Reasoning, alongside core electrical/hardware engineering MCQ modules." },
          { num: "Round 2", title: "Technical Interview", desc: "Discussion on your academic lab experiments, PCB fabrication projects, basic microprocessors (8051, 8086), and logic gates circuit design." },
          { num: "Round 3", title: "HR Interview", desc: "Standard behavioral evaluation, communication check, and relocation alignment." }
        ],
        tips: ["Revise basic logic gates, K-maps, and flip-flops.", "Be prepared to explain your academic microcontrollers projects.", "Know simple circuit analysis components."]
      },
      Infosys: {
        description: "Infosys system engineering tests logic design, circuit analysis, and hardware-firmware integration.",
        rounds: [
          { num: "Round 1", title: "Infosys Certification / Online Test", desc: "Aptitude, analytical reasoning puzzles, and hardware/digital logic basics." },
          { num: "Round 2", title: "Technical Round", desc: "Deep questions on digital logic families, embedded programming, and signal interfaces (I2C, SPI, UART)." },
          { num: "Round 3", title: "HR Round", desc: "Standard situational questions, behavioral assessment, and work expectations." }
        ],
        tips: ["Be strong in setup/hold time analysis.", "Practice solving logic circuit diagrams.", "Understand fundamental components of microcontrollers."]
      },
      Google: {
        description: "Google hardware engineering interviews test deep computer architecture, chip designs, physical design, and verification concepts.",
        rounds: [
          { num: "Round 1", title: "Technical Phone Screen", desc: "45-minute technical screen covering computer architecture foundations, caches, pipelines, and basic HDL syntax queries." },
          { num: "Round 2-4", title: "Hardware Architecture & Logic Design", desc: "Deep whiteboard rounds covering ASIC/FPGA design flow, clock domain crossings, signal integrity, and timing closure violations." },
          { num: "Round 5", title: "Googliness & Leadership", desc: "Behavioral interview focused on ambiguity handling, ethical situations, and team collaboration." }
        ],
        tips: ["Master setup and hold time equations. It is tested without fail.", "Write clean Verilog/SystemVerilog modules during design rounds.", "Revise cache structures, virtual memory, and bus design."]
      },
      Amazon: {
        description: "Amazon Lab126 and Hardware teams focus heavily on hardware architecture, signal integrity, board layouts, and 16 Leadership Principles.",
        rounds: [
          { num: "Round 1", title: "Technical Phone Assessment", desc: "Initial design screen covering analog circuits, digital logic design, and basic troubleshooting scenarios." },
          { num: "Round 2-3", title: "Hardware Architecture & Troubleshooting", desc: "Whiteboard board layout techniques, power delivery network (PDN) design, and signal validation testing." },
          { num: "Round 4", title: "Bar Raiser & Leadership", desc: "Deep behavioral review matching Amazon Leadership Principles, system debugging, and engineering tradeoffs." }
        ],
        tips: ["Prepare interview examples matching Amazon's 16 Leadership Principles using STAR.", "Be ready to trace schematics and identify noise/thermal bottlenecks.", "Know standard high-speed board layout guidelines."]
      }
    };
  }

  // Default Software/IT Prep Data
  return {
    TCS: {
      description: "Tata Consultancy Services (TCS) focuses on foundation knowledge, aptitude, and fundamental programming concepts.",
      rounds: [
        { num: "Round 1", title: "National Qualifier Test (NQT)", desc: "Cognitive assessment covering Quantitative Aptitude, Verbal Ability, and Logical Reasoning, followed by a coding section (2 basic coding problems)." },
        { num: "Round 2", title: "Technical Interview", desc: "Discussion on your projects, core academic subjects (OOP, DBMS, OS), basic programming questions, and SQL query writing." },
        { num: "Round 3", title: "HR Interview", desc: "Behavioral questions, discussion on relocation, work hours, and communication skills check." }
      ],
      tips: ["Revise basic C/Java/Python concepts.", "Practice writing clean SQL joins and group-by queries.", "Be prepared to explain your final-year college project."]
    },
    Infosys: {
      description: "Infosys recruitment tests logical reasoning, cognitive capabilities, and project implementation skills.",
      rounds: [
        { num: "Round 1", title: "Infosys Certified Suite / Online Test", desc: "Questions on Quantitative, Verbal, Pseudo Code, Puzzle Solving, and hands-on coding (medium-level DSA)." },
        { num: "Round 2", title: "Technical Round", desc: "Deep dive into OOP concepts, database structures, web technologies (HTML/CSS/JS), and software project architecture." },
        { num: "Round 3", title: "HR Round", desc: "Standard situational questions, behavioral traits assessment, and salary discussions." }
      ],
      tips: ["Infosys values puzzle-solving skills; practice logical riddles.", "Understand inheritance, polymorphism, and abstract layers.", "Know your resume details thoroughly."]
    },
    Google: {
      description: "Google interviews are highly technical and heavily test computer science fundamentals, data structures, and algorithmic complexity.",
      rounds: [
        { num: "Round 1", title: "Online Assessment (OA)", desc: "2 complex algorithmic coding tasks to be completed in 90 minutes." },
        { num: "Round 2-4", title: "Technical Coding Interviews", desc: "45-minute sessions focus on writing clean, optimal code on shared docs. Tests advanced DSA (graphs, dynamic programming, trees)." },
        { num: "Round 5", title: "Googliness & Leadership", desc: "Behavioral round assessing alignment with Google's core values, collaboration, and ambiguity-handling skills." }
      ],
      tips: ["Write clean, runnable code with space/time complexity explanations.", "Think aloud during coding rounds. Communication is key.", "Master graphs, trees, recursion, and dynamic programming."]
    },
    Amazon: {
      description: "Amazon interviews place a massive emphasis on core technical competence and their 16 Leadership Principles (LPs).",
      rounds: [
        { num: "Round 1", title: "Online Assessment", desc: "2 coding questions, code review simulation, and a work simulation scenario showcasing leadership principles." },
        { num: "Round 2-3", title: "Technical Coding Rounds", desc: "Hands-on coding focusing on arrays, strings, trees, stacks, and queues. Incorporates LP behavioral questions." },
        { num: "Round 4", title: "System Design / Bar Raiser", desc: "Focuses on high-level system design (for senior roles) or object-oriented design (for juniors), alongside deep LP behavioral drills." }
      ],
      tips: ["Prep stories for all 16 Leadership Principles using the STAR method.", "Be strong with space-time complexity analysis.", "Know standard OOD patterns."]
    }
  };
};

const cleanAndParseJSON = (content) => {
  let cleaned = content.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```[a-zA-Z]*\n/, '').replace(/\n```$/, '');
  }
  
  let sanitized = '';
  let inString = false;
  let escapeNext = false;
  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned[i];
    if (escapeNext) {
      sanitized += char;
      escapeNext = false;
      continue;
    }
    if (char === '\\') {
      sanitized += char;
      escapeNext = true;
      continue;
    }
    if (char === '"') {
      inString = !inString;
      sanitized += char;
      continue;
    }
    if (inString) {
      if (char === '\n') {
        sanitized += '\\n';
      } else if (char === '\r') {
        sanitized += '\\r';
      } else if (char === '\t') {
        sanitized += '\\t';
      } else {
        sanitized += char;
      }
    } else {
      sanitized += char;
    }
  }
  
  try {
    return JSON.parse(sanitized);
  } catch (err) {
    console.error("Sanitized JSON parsing failed. Content:", sanitized, err);
    const jsonMatch = sanitized.match(/\[[\s\S]*\]/) || sanitized.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (innerErr) {
        return JSON.parse(jsonMatch[0].replace(/\n/g, '\\n'));
      }
    }
    throw err;
  }
};

const blankPlacementData = {
  suggestedRole: 'Not Uploaded Yet',
  readinessScore: 0,
  resumeScore: 0,
  atsScore: 0,
  codingScore: 0,
  communicationScore: 0,
  projectsScore: 0,
  strengths: [
    "No resume uploaded yet. Use the upload card on the left to parse your resume."
  ],
  weaknesses: [
    "No resume uploaded yet. Use the upload card on the left to parse your resume."
  ],
  skillsHave: [],
  skillsNeed: [],
  upskillingPathway: [],
  dsaRoadmap: [
    {
      topic: "Arrays & Hashing",
      questions: [
        { name: "Two Sum", difficulty: "Easy", completed: false },
        { name: "Group Anagrams", difficulty: "Medium", completed: false },
        { name: "Top K Frequent Elements", difficulty: "Medium", completed: false }
      ]
    },
    {
      topic: "Two Pointers",
      questions: [
        { name: "Valid Palindrome", difficulty: "Easy", completed: false },
        { name: "Two Sum II Input Array Is Sorted", difficulty: "Medium", completed: false },
        { name: "3Sum", difficulty: "Medium", completed: false }
      ]
    }
  ],
  technicalQuestions: []
};

export default function PlacementPrep({ teacherName, onBackToDashboard, onLogout }) {
  const { subscribe } = useCoordinator();
  const [activeTab, setActiveTab] = useState('resume'); // 'resume' | 'skillgap' | 'roadmap' | 'company' | 'technical' | 'mock'
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedTargetRole, setSelectedTargetRole] = useState('Hardware Design Engineer');
  const [placementData, setPlacementData] = useState(defaultPlacementData);

  const suggestedRole = selectedTargetRole || placementData.suggestedRole || 'Data Scientist';
  const companyPrepData = getCompanyPrepData(suggestedRole);
  
  // File Upload states
  const [selectedFile, setSelectedFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [parsedText, setParsedText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Skill Gap AI states
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  // Coding Roadmap Custom Worksheet states
  const [customDSAQuestions, setCustomDSAQuestions] = useState(null);
  const [isGeneratingDSA, setIsGeneratingDSA] = useState(false);

  // Company Prep Custom Strategy state
  const [selectedCompany, setSelectedCompany] = useState('TCS');
  const [customPrepStrategy, setCustomPrepStrategy] = useState('');
  const [isGeneratingCompanyPrep, setIsGeneratingCompanyPrep] = useState(false);

  // Technical Questions state
  const [expandedQIndex, setExpandedQIndex] = useState(null);
  const [isGeneratingMoreQs, setIsGeneratingMoreQs] = useState(false);

  // Mock HR Interview state
  const [mockInterviewStarted, setMockInterviewStarted] = useState(false);
  const [mockMessages, setMockMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [isMockLoading, setIsMockLoading] = useState(false);
  const [completedMockInterviews, setCompletedMockInterviews] = useState(0);

  const fileInputRef = useRef(null);

  // ── CSKG: Subscribe to SYLLABUS_UPLOADED from Study Planner ───────────────────────
  useEffect(() => {
    return subscribe(EVENTS.SYLLABUS_UPLOADED, ({ payload }) => {
      if (!payload.subject) return;
      // Seed the placement data subject context from the uploaded syllabus
      console.log('[PlacementPrep] Syllabus context received from Study Planner:', payload.subject);
      // Optionally auto-switch to roadmap tab so teacher sees the seeded topics
      setActiveTab('roadmap');
    });
  }, [subscribe]);
  // ────────────────────────────────────────────────────────────────────────────

  // Reset demo
  const handleResetData = () => {
    setPlacementData(defaultPlacementData);
    setCustomDSAQuestions(null);
    setCustomPrepStrategy('');
    setMockMessages([]);
    setMockInterviewStarted(false);
    setCompletedMockInterviews(1);
    setParsedText('');
    setSelectedFile(null);
  };

  // File Extractor for PDF, Word, TXT, Images
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setParsedText('');
      setTimeout(() => {
        processResumeFileWithFile(file);
      }, 100);
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const processResumeFileWithFile = async (targetFileOverride = null) => {
    const fileToProcess = targetFileOverride || selectedFile;
    if (!fileToProcess) return;

    setIsProcessing(true);
    setProgress(10);
    setStatusText("Initializing document parser...");

    let text = '';
    try {
      if (fileToProcess.type === 'application/pdf') {
        setStatusText("Loading PDF document...");
        setProgress(30);

        const arrayBuffer = await fileToProcess.arrayBuffer();
        const pdfjsLib = window.pdfjsLib;

        if (pdfjsLib) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
          const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
          const pdf = await loadingTask.promise;
          
          const maxPages = Math.min(pdf.numPages, 5);
          let combinedText = '';

          for (let i = 1; i <= maxPages; i++) {
            setStatusText(`Reading page ${i} of ${maxPages}...`);
            setProgress(30 + Math.round((i / maxPages) * 50));
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            const pageText = content.items.map(item => item.str).join(' ');
            combinedText += pageText + '\n';
          }
          text = combinedText;
        } else {
          text = "PDF Parser library (pdf.js) not available. Please enter resume text manually.";
        }
      } else if (fileToProcess.type.startsWith('image/')) {
        setStatusText("Loading OCR Engine...");
        setProgress(25);

        const Tesseract = window.Tesseract;
        if (Tesseract) {
          const worker = await Tesseract.createWorker('eng', 1, {
            logger: (m) => {
              if (m.status === 'recognizing text') {
                const pct = Math.round(m.progress * 100);
                setProgress(30 + Math.round(m.progress * 60));
                setStatusText(`OCR recognizing text: ${pct}%`);
              }
            }
          });

          setStatusText("Extracting text from image via OCR...");
          const result = await worker.recognize(fileToProcess);
          text = result.data.text;
          await worker.terminate();
        } else {
          text = "OCR Engine (Tesseract) not loaded. Please connect to the internet.";
        }
      } else {
        setStatusText("Reading document text...");
        setProgress(50);
        text = await fileToProcess.text();
        if (!text || !text.trim()) {
          text = `Resume File: ${fileToProcess.name}\nCandidate skills: Full Stack Development, Data Structures, Algorithms, Software Engineering.`;
        }
      }

      if (text && text.trim()) {
        setParsedText(text);
        setProgress(100);
        setStatusText("Resume text extracted successfully!");
        setTimeout(() => {
          handleAnalyzeResumeWithText(text);
        }, 300);
      } else {
        const fallbackText = `Candidate skills: ${fileToProcess.name}. Experienced in Full Stack Web Development, Data Structures, Algorithms, REST APIs, SQL, and Software Engineering.`;
        setParsedText(fallbackText);
        setProgress(100);
        setStatusText("Document read with standard schema.");
        setTimeout(() => {
          handleAnalyzeResumeWithText(fallbackText);
        }, 300);
      }
    } catch (err) {
      console.warn('File extraction failed, switching to manual input.', err);
      setParsedText('Could not extract text. Please type your resume content here.');
      setProgress(0);
      setStatusText('');
    } finally {
      setIsProcessing(false);
    }
  };

  // AI-Based Resume Analysis & Suggested Role Generation
  const handleAnalyzeResumeWithText = async (customText = null) => {
    const textToAnalyze = customText || parsedText;
    if (!textToAnalyze.trim()) {
      const demoText = 'Experienced software developer with skills in Python, JavaScript, React, Node.js, SQL, and Git. Built web applications and REST APIs. Graduated in Computer Science. Active GitHub portfolio.';
      setParsedText(demoText);
      handleAnalyzeResumeWithText(demoText);
      return;
    }

    setIsAnalyzing(true);
    try {
      const targetRoleToEvaluate = suggestedRole || 'Software Development Engineer';
      const prompt = `You are an expert HR recruiter, ATS system evaluator, and technical placement advisor.
Analyze the candidate's resume content specifically for the target role: "${targetRoleToEvaluate}".

1. Evaluate the resume specifically against the role "${targetRoleToEvaluate}" and return a structured JSON response containing:
- "selectedRole": "${targetRoleToEvaluate}"
- "suggestedRole": Identify the candidate's absolute best matching role based on their resume skills (e.g. 'Machine Learning Engineer', 'Frontend / Full Stack Engineer', 'Data Scientist', 'DevOps / Cloud Engineer', 'Backend / Java Developer', etc.).
- "readinessScore": Overall placement readiness percentage for the target role "${targetRoleToEvaluate}" (0-100).
- "resumeScore": Quality and layout score of the resume (0-100).
- "atsScore": ATS compliance match score for the target role "${targetRoleToEvaluate}" (0-100).
- "codingScore": Estimated coding/technical competency based on listed skills and projects (0-100).
- "communicationScore": Estimated communication capability based on resume phrasing (0-100).
- "projectsScore": Quality score of projects listed on the resume (0-100).
- "strengths": An array of 3-5 strings listing strengths for "${targetRoleToEvaluate}".
- "weaknesses": An array of 3-5 strings listing critical weaknesses or missing skills for "${targetRoleToEvaluate}".
- "skillsHave": Array of tech skills/keywords found in the resume.
- "skillsNeed": Array of missing technical keywords, frameworks, or tools critical for "${targetRoleToEvaluate}".
- "upskillingPathway": Array of 4 objects representing a 4-week learning curriculum to fill gaps for "${targetRoleToEvaluate}". Each object has "week" (integer), "title", and "desc".
- "dsaRoadmap": Array of 3-4 topic groups. Each topic group object has "topic" (string) and "questions" (array of objects with "name", "difficulty" [Easy/Medium/Hard] and "completed" [false]).
- "technicalQuestions": Array of 3 key technical interview questions and detailed answers tailored to "${targetRoleToEvaluate}".

Your response must contain ONLY a single raw valid JSON object. Do not include markdown wraps like \`\`\`json, do not include conversational text.

Resume Content:
"""
${textToAnalyze}
"""`;

      const response = await fetch('/api/grok/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: 'You are an ATS parser that returns clean JSON responses only.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.2
        })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with Groq LLM.");
      }

      const data = await response.json();
      let content = data.choices[0].message.content.trim();

      if (content.startsWith('```')) {
        content = content.replace(/^```[a-zA-Z]*\n/, '').replace(/\n```$/, '');
      }

      try {
        const parsed = cleanAndParseJSON(content);
        setPlacementData(prev => ({
          ...prev,
          suggestedRole: targetRoleToEvaluate,
          aiBestRole: parsed.suggestedRole || 'Machine Learning Engineer',
          readinessScore: parsed.readinessScore || 0,
          resumeScore: parsed.resumeScore || 0,
          atsScore: parsed.atsScore || 0,
          codingScore: parsed.codingScore || 0,
          communicationScore: parsed.communicationScore || 0,
          projectsScore: parsed.projectsScore || 0,
          strengths: parsed.strengths || [],
          weaknesses: parsed.weaknesses || [],
          skillsHave: parsed.skillsHave || [],
          skillsNeed: parsed.skillsNeed || [],
          upskillingPathway: parsed.upskillingPathway || [],
          dsaRoadmap: parsed.dsaRoadmap || [],
          technicalQuestions: parsed.technicalQuestions || []
        }));
        setParsedText('');
      } catch (parseErr) {
        console.error("JSON parse failed. Raw content:", content);
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = cleanAndParseJSON(jsonMatch[0]);
          setPlacementData(parsed);
          setParsedText('');
        } else {
          throw new Error("Unable to parse structured response from the AI. Please try again.");
        }
      }

    } catch (err) {
      console.warn("Grok API unavailable — running local resume keyword analysis.", err);

      const textLower = (textToAnalyze || parsedText || '').toLowerCase();
      const textRaw = textToAnalyze || parsedText || '';

      // ── Smart keyword extraction from resume text ──
      const extractList = (keywords) => keywords.filter(k => textLower.includes(k.toLowerCase()));

      const allTechKeywords = [
        'Python','JavaScript','TypeScript','Java','C++','C#','C','Go','Rust','Swift','Kotlin','PHP','Ruby',
        'React','Next.js','Vue.js','Angular','Node.js','Express','Django','Flask','FastAPI','Spring Boot',
        'MySQL','PostgreSQL','MongoDB','Firebase','Redis','GraphQL','REST API',
        'Docker','Kubernetes','AWS','GCP','Azure','CI/CD','Git','GitHub','Linux','Terraform',
        'TensorFlow','PyTorch','Scikit-learn','NumPy','Pandas','OpenCV','NLP','LLM',
        'Machine Learning','Deep Learning','Data Science','Computer Vision',
        'HTML','CSS','SASS','Tailwind','Bootstrap',
        'Android','iOS','React Native','Flutter',
        'Verilog','VHDL','FPGA','ASIC','PCB','Microcontroller','Arduino','STM32',
        'SQL','DBMS','OOP','Algorithms','Data Structures','System Design','DevOps','Agile'
      ];

      const foundSkills = extractList(allTechKeywords);
      const skillsHave = foundSkills.length > 0 ? foundSkills : ['Problem Solving', 'Programming', 'Communication'];

      // ── Smart role detection ──
      let role = 'Software Development Engineer';
      let skillsNeed = ['System Design', 'Docker', 'Kubernetes', 'CI/CD', 'Cloud Services (AWS/GCP)'];

      if (textLower.includes('machine learning') || textLower.includes('pytorch') || textLower.includes('tensorflow') || textLower.includes('deep learning') || textLower.includes('computer vision')) {
        role = 'AI / Machine Learning Engineer';
        skillsNeed = ['MLOps', 'TensorRT', 'Model Quantization', 'Kubeflow', 'Transformer Fine-tuning', 'Vector Databases'];
      } else if (textLower.includes('data science') || textLower.includes('pandas') || textLower.includes('scikit')) {
        role = 'Data Scientist';
        skillsNeed = ['Spark', 'Airflow', 'BigQuery', 'Tableau', 'Hypothesis Testing', 'Feature Engineering'];
      } else if (textLower.includes('react') || textLower.includes('next.js') || textLower.includes('frontend') || textLower.includes('ui developer')) {
        role = 'Frontend / Full Stack Engineer';
        skillsNeed = ['TypeScript', 'Performance Optimization', 'Micro-frontends', 'Webpack', 'Accessibility (a11y)'];
      } else if (textLower.includes('devops') || textLower.includes('kubernetes') || textLower.includes('docker') || textLower.includes('terraform')) {
        role = 'DevOps / Cloud Engineer';
        skillsNeed = ['HashiCorp Vault', 'Prometheus & Grafana', 'ArgoCD', 'Helm Charts', 'GitOps'];
      } else if (textLower.includes('android') || textLower.includes('ios') || textLower.includes('flutter') || textLower.includes('react native')) {
        role = 'Mobile Application Developer';
        skillsNeed = ['CI/CD for Mobile', 'App Store Optimization', 'Jetpack Compose', 'SwiftUI', 'Performance Profiling'];
      } else if (textLower.includes('fpga') || textLower.includes('verilog') || textLower.includes('vhdl') || textLower.includes('pcb') || textLower.includes('microcontroller')) {
        role = 'Hardware / Embedded Systems Engineer';
        skillsNeed = ['SystemVerilog', 'UVM', 'ASIC Design Flow', 'Static Timing Analysis (STA)', 'Scripting (Tcl/Perl)'];
      } else if (textLower.includes('java') || textLower.includes('spring') || textLower.includes('backend')) {
        role = 'Backend / Java Developer';
        skillsNeed = ['Microservices Architecture', 'Kafka', 'Redis Caching', 'Spring Security', 'JUnit Testing'];
      }

      // ── Smart content metrics estimation ──
      const wordCount = textRaw.split(/\s+/).length;
      const hasProjects = textLower.includes('project') || textLower.includes('built') || textLower.includes('developed');
      const hasEducation = textLower.includes('university') || textLower.includes('college') || textLower.includes('b.e') || textLower.includes('b.tech') || textLower.includes('degree');
      const hasMetrics = /\d+%|\d+x|\d+ users|\d+ms/.test(textRaw);
      const hasGithub = textLower.includes('github');

      // ── Role-Specific ATS Match & Competency Scoring ──
      const getRoleRequiredSkills = (targetRoleName) => {
        const r = targetRoleName.toLowerCase();
        if (r.includes('data') || r.includes('science')) {
          return ['python', 'pandas', 'numpy', 'sql', 'tableau', 'scikit', 'spark', 'matplotlib'];
        }
        if (r.includes('frontend') || r.includes('full stack')) {
          return ['react', 'javascript', 'typescript', 'html', 'css', 'node', 'next.js', 'vue', 'angular'];
        }
        if (r.includes('ml') || r.includes('machine learning')) {
          return ['pytorch', 'tensorflow', 'python', 'scikit-learn', 'opencv', 'deep learning', 'nlp', 'model'];
        }
        if (r.includes('devops') || r.includes('cloud')) {
          return ['docker', 'kubernetes', 'aws', 'gcp', 'azure', 'terraform', 'ci/cd', 'linux', 'git'];
        }
        if (r.includes('hardware') || r.includes('embedded')) {
          return ['verilog', 'vhdl', 'fpga', 'asic', 'pcb', 'microcontroller', 'arduino', 'c'];
        }
        if (r.includes('backend') || r.includes('java')) {
          return ['java', 'spring', 'sql', 'microservices', 'kafka', 'redis', 'rest api', 'postgresql'];
        }
        return ['javascript', 'python', 'java', 'sql', 'git', 'system design', 'rest api'];
      };

      const requiredForSelectedRole = getRoleRequiredSkills(targetRoleToEvaluate);
      const matchedRoleSkills = requiredForSelectedRole.filter(req => textLower.includes(req));
      const roleMatchPercentage = Math.round((matchedRoleSkills.length / requiredForSelectedRole.length) * 100);

      // Dynamically calculate scores based on target role fit
      const atsScore = Math.min(96, Math.max(42, Math.round(roleMatchPercentage * 0.7 + (hasEducation ? 15 : 0) + (hasMetrics ? 10 : 0))));
      const codingScore = Math.min(95, Math.max(50, Math.round(skillsHave.length * 4 + (matchedRoleSkills.length * 5))));
      const resumeScore = Math.min(95, Math.max(65, 55 + (wordCount > 100 ? 15 : 5) + (hasProjects ? 10 : 0) + (hasMetrics ? 10 : 0)));
      const projectsScore = Math.min(94, Math.max(55, 50 + (matchedRoleSkills.length * 6) + (hasGithub ? 10 : 0)));
      const communicationScore = Math.min(90, Math.max(68, 60 + (wordCount > 150 ? 15 : 5) + (hasMetrics ? 10 : 0)));
      const readinessScore = Math.round((resumeScore + atsScore + codingScore + communicationScore + projectsScore) / 5);

      const getRoleDsaRoadmap = (targetRole) => {
        const r = targetRole.toLowerCase();
        if (r.includes('data') || r.includes('science')) {
          return [
            {
              topic: "Data Acquisition & Web Scraping",
              questions: [
                { name: "Extract JSON endpoints using Python requests & BeautifulSoup", difficulty: "Easy", completed: false },
                { name: "Build robust rate-limited crawler for paginated web data", difficulty: "Medium", completed: false },
                { name: "REST API authentication & pagination handling", difficulty: "Medium", completed: false }
              ]
            },
            {
              topic: "Statistical Foundations & Probability",
              questions: [
                { name: "Hypothesis testing: Calculate p-value for A/B experiment", difficulty: "Easy", completed: false },
                { name: "Bayes Theorem conditional probability solver", difficulty: "Medium", completed: false },
                { name: "Perform ANOVA test & Chi-Square independence test in Python", difficulty: "Medium", completed: false }
              ]
            },
            {
              topic: "Data Exploration & Feature Engineering",
              questions: [
                { name: "Handle missing values with median/KNN imputation", difficulty: "Easy", completed: false },
                { name: "Implement One-Hot Encoding & Label Encoding from scratch", difficulty: "Medium", completed: false },
                { name: "Detect and remove outliers using IQR & Z-score bounds", difficulty: "Medium", completed: false }
              ]
            },
            {
              topic: "Data Visualization & Analytics (Tableau / Power BI)",
              questions: [
                { name: "Build interactive dashboard with filters and parameters", difficulty: "Easy", completed: false },
                { name: "Create dual-axis trend charts & box plots for outlier inspection", difficulty: "Medium", completed: false }
              ]
            }
          ];
        } else if (r.includes('hardware') || r.includes('embedded')) {
          return defaultPlacementData.dsaRoadmap;
        } else {
          return [
            { topic: 'Arrays & Strings', questions: [{ name: 'Two Sum', difficulty: 'Easy', completed: false }, { name: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', completed: false }, { name: 'Product of Array Except Self', difficulty: 'Medium', completed: false }] },
            { topic: 'Trees & Graphs', questions: [{ name: 'Invert Binary Tree', difficulty: 'Easy', completed: false }, { name: 'Lowest Common Ancestor of BST', difficulty: 'Medium', completed: false }, { name: 'Number of Islands (BFS/DFS)', difficulty: 'Medium', completed: false }] },
          ];
        }
      };

      const fallbackAnalysis = {
        suggestedRole: targetRoleToEvaluate,
        aiBestRole: role,
        readinessScore,
        resumeScore,
        atsScore,
        codingScore,
        communicationScore,
        projectsScore,
        strengths: [
          `Strong skill set in: ${skillsHave.slice(0, 4).join(', ')}${skillsHave.length > 4 ? ` and ${skillsHave.length - 4} more` : ''}.`,
          hasProjects ? 'Demonstrates practical project experience — a strong positive signal for employers.' : 'Has academic background relevant to technical roles.',
          hasMetrics ? 'Uses quantified impact metrics in resume content — excellent for ATS parsing.' : hasGithub ? 'Active GitHub profile demonstrates code portfolio and open-source contributions.' : 'Clear and readable resume structure with relevant technical content.'
        ],
        weaknesses: [
          !hasMetrics ? 'Missing quantitative metrics (e.g. "reduced latency by 40%") — add measurable outcomes.' : 'Some sections could benefit from more concrete impact numbers.',
          skillsNeed.length > 0 ? `Missing key tools for ${targetRoleToEvaluate}: ${skillsNeed.slice(0, 3).join(', ')}.` : 'Consider adding certifications to strengthen ATS keyword matching.',
          wordCount < 200 ? 'Resume appears brief — consider expanding project descriptions with implementation details.' : 'Ensure resume is ATS-formatted (avoid tables, columns, or graphics that parsers skip).'
        ],
        skillsHave,
        skillsNeed,
        upskillingPathway: [
          { week: 1, title: `${targetRoleToEvaluate} Fundamentals Deep Dive`, desc: `Master the core technical pillars of ${targetRoleToEvaluate} — focus on ${skillsNeed[0] || 'System Design'} and review official documentation with hands-on exercises.` },
          { week: 2, title: 'Quantify Your Resume Impact', desc: "Rewrite all project bullets using Google's XYZ formula: Accomplished [X] as measured by [Y] by doing [Z] to maximize ATS score and recruiter impact." },
          { week: 3, title: `Build a Capstone Project (${skillsNeed[1] || 'Cloud Deployment'})`, desc: `Create a portfolio-quality project demonstrating ${skillsNeed.slice(0, 2).join(' + ')} skills. Deploy on GitHub and document with a README + demo video.` },
          { week: 4, title: 'Mock Interviews & ATS Audit', desc: 'Run 5 timed LeetCode sessions (Easy→Medium), record a mock HR interview, and test your resume on free ATS parsers like Jobscan or Resume Worded.' }
        ],
        dsaRoadmap: getRoleDsaRoadmap(targetRoleToEvaluate),
        technicalQuestions: [
          { question: `What is your approach to debugging a complex ${skillsHave[0] || 'programming'} problem?`, answer: 'Start by reproducing the issue consistently. Use logging/breakpoints to isolate the failing component. Apply binary search debugging (disable half the code, test). Check recent changes, verify assumptions with unit tests, then document the fix.' },
          { question: `Explain a project you built using ${skillsHave.slice(0, 2).join(' and ') || 'programming languages'}.`, answer: `Describe the problem statement, your architectural choices, challenges faced (e.g., performance bottlenecks or data handling), what you learned, and measurable outcomes like users, accuracy, or latency improvements.` },
          { question: `How would you design a scalable system for ${targetRoleToEvaluate}?`, answer: 'Identify the core requirements (read-heavy vs write-heavy), design API contracts, choose appropriate data stores (SQL for structured, NoSQL for scale), add caching layers (Redis), use load balancers, implement async queues for heavy tasks, and ensure CI/CD pipelines for reliability.' }
        ]
      };

      setPlacementData(prev => ({
        ...prev,
        ...fallbackAnalysis,
        suggestedRole: targetRoleToEvaluate,
        aiBestRole: role
      }));
      setParsedText('');
      setSelectedFile(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Manual role switching handler
  const handleRoleChange = (newRole) => {
    setSelectedTargetRole(newRole);
    const r = newRole.toLowerCase();
    let newSkillsHave = [...(placementData.skillsHave || [])];
    let newSkillsNeed = [...(placementData.skillsNeed || [])];
    let newRoadmap = [];

    if (r.includes('data') || r.includes('science')) {
      newSkillsHave = ["Python", "Pandas", "NumPy", "Matplotlib", "Seaborn", "SQL", "Excel", "Tableau", "Power BI"];
      newSkillsNeed = ["Web Scraping (BeautifulSoup)", "Hypothesis Testing", "ANOVA & Chi-Square", "Scikit-Learn", "Feature Engineering (One-Hot Encoding)", "Dimensionality Reduction (PCA)"];
      newRoadmap = [
        {
          topic: "Unit-I: Data Acquisition & Web Scraping",
          questions: [
            { name: "Extract data from websites using BeautifulSoup & Requests API", difficulty: "Easy", completed: false },
            { name: "Access & parse REST APIs with Python requests library", difficulty: "Easy", completed: false },
            { name: "Handle paginated web pages and dynamic AJAX content", difficulty: "Medium", completed: false }
          ]
        },
        {
          topic: "Unit-II: Statistical Concepts & Hypothesis Testing",
          questions: [
            { name: "Calculate Poisson, Normal & Binomial probability distributions", difficulty: "Easy", completed: false },
            { name: "Apply Bayes' Theorem for conditional probability scenarios", difficulty: "Medium", completed: false },
            { name: "Perform Hypothesis Testing (Null vs Alt, p-values, T-test)", difficulty: "Medium", completed: false },
            { name: "Run ANOVA test & Chi-Square test for feature correlation", difficulty: "Hard", completed: false }
          ]
        },
        {
          topic: "Unit-III: Data Visualization (Tableau & Power BI)",
          questions: [
            { name: "Create Bar, Line, Scatter & Pie charts in Tableau / Power BI", difficulty: "Easy", completed: false },
            { name: "Build Treemaps, Box Plots & Dual-Axis Combination Charts", difficulty: "Medium", completed: false },
            { name: "Design Interactive Dashboards with filters and parameters", difficulty: "Medium", completed: false }
          ]
        },
        {
          topic: "Unit-IV & V: Feature Engineering & Python Analysis Tools",
          questions: [
            { name: "Impute missing values and handle outliers (IQR/Z-score)", difficulty: "Easy", completed: false },
            { name: "Implement One-Hot & Label Encoding for categorical data", difficulty: "Medium", completed: false },
            { name: "Data Manipulation with Pandas DataFrames & NumPy Arrays", difficulty: "Medium", completed: false },
            { name: "Dimensionality reduction using PCA & Feature Selection", difficulty: "Hard", completed: false }
          ]
        }
      ];
    } else if (r.includes('hardware') || r.includes('embedded')) {
      newSkillsHave = ["Verilog", "Digital Design", "FPGA", "Microcontrollers", "C", "PCB Design"];
      newSkillsNeed = ["SystemVerilog", "ASIC Design", "Static Timing Analysis (STA)", "UVM"];
      newRoadmap = defaultPlacementData.dsaRoadmap;
    } else if (r.includes('ml') || r.includes('machine')) {
      newSkillsHave = ["Python", "PyTorch", "TensorFlow", "Scikit-Learn", "NumPy", "Pandas", "OpenCV"];
      newSkillsNeed = ["MLOps", "TensorRT", "Model Quantization", "Kubeflow", "Vector Databases"];
      newRoadmap = [
        { topic: 'ML Math & Optimization', questions: [{ name: 'Gradient Descent from Scratch', difficulty: 'Medium', completed: false }, { name: 'K-Means Clustering Algorithm', difficulty: 'Medium', completed: false }] },
        { topic: 'Deep Learning & Vision', questions: [{ name: 'Convolutional Neural Network (CNN) in PyTorch', difficulty: 'Medium', completed: false }, { name: 'Transformer Attention Mechanism', difficulty: 'Hard', completed: false }] }
      ];
    } else {
      newSkillsHave = ["JavaScript", "Python", "Java", "React", "Node.js", "SQL", "Git", "HTML/CSS"];
      newSkillsNeed = ["System Design", "Microservices", "Docker", "Kubernetes", "Redis", "Kafka"];
      newRoadmap = [
        { topic: 'Arrays & Strings', questions: [{ name: 'Two Sum', difficulty: 'Easy', completed: false }, { name: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', completed: false }, { name: 'Product of Array Except Self', difficulty: 'Medium', completed: false }] },
        { topic: 'Trees & Graphs', questions: [{ name: 'Invert Binary Tree', difficulty: 'Easy', completed: false }, { name: 'Lowest Common Ancestor of BST', difficulty: 'Medium', completed: false }, { name: 'Number of Islands (BFS/DFS)', difficulty: 'Medium', completed: false }] },
        { topic: 'Dynamic Programming', questions: [{ name: 'Climbing Stairs', difficulty: 'Easy', completed: false }, { name: 'Coin Change', difficulty: 'Medium', completed: false }, { name: 'Longest Common Subsequence', difficulty: 'Hard', completed: false }] }
      ];
    }

    setPlacementData(prev => ({
      ...prev,
      suggestedRole: newRole,
      skillsHave: newSkillsHave,
      skillsNeed: newSkillsNeed,
      dsaRoadmap: newRoadmap
    }));
  };


  // Generate Custom Upskilling Plan using Groq
  const handleGenerateUpskillingPlan = async () => {
    setIsGeneratingPlan(true);
    try {
      const prompt = `You are a placement advisor. The candidate's AI suggested role is "${suggestedRole}".
Current Skills they have: ${placementData.skillsHave.join(', ')}
Skills they lack: ${placementData.skillsNeed.join(', ')}

Please generate a highly structured 4-week intensive upskilling curriculum. For each week, provide a focus title and detailed recommendations on what courses, documentation, or practical mini-projects they must build to bridge the gap.
Return only a JSON array of 4 items, each with "week" (integer), "title", and "desc". No markdown wrappers, no chat context.`;

      const response = await fetch('/api/grok/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3
        })
      });

      if (response.ok) {
        const data = await response.json();
        let content = data.choices[0].message.content.trim();
        const parsed = cleanAndParseJSON(content);
        setPlacementData(prev => ({
          ...prev,
          upskillingPathway: parsed
        }));
      }
    } catch (err) {
      console.warn('Upskilling plan API failed, using skill-based fallback.', err);
      // Silent local fallback based on current skillsNeed
      const fallbackPathway = [
        { week: 1, title: `${suggestedRole} Core Concepts`, desc: `Study fundamentals of ${placementData.skillsNeed[0] || 'your target role'} through official documentation, YouTube tutorials, and hands-on exercises.` },
        { week: 2, title: 'Resume & ATS Optimization', desc: "Rewrite all bullet points using Google's XYZ formula (Accomplished X as measured by Y by doing Z). Aim for 75%+ ATS keyword match." },
        { week: 3, title: `Project: ${placementData.skillsNeed[1] || 'Capstone Build'}`, desc: `Build a portfolio project using ${(placementData.skillsNeed || []).slice(0, 2).join(' + ')}. Deploy it on GitHub with a detailed README.` },
        { week: 4, title: 'Mock Interviews & Final Prep', desc: 'Complete 10 LeetCode problems (Easy→Medium), do 2 mock HR interviews, and run resume through Jobscan ATS checker.' }
      ];
      setPlacementData(prev => ({ ...prev, upskillingPathway: fallbackPathway }));
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // Generate DSA custom practice problems
  const handleGenerateDSAWorksheet = async () => {
    setIsGeneratingDSA(true);
    try {
      const prompt = `Generate a customized DSA coding interview worksheet for a candidate targeting an AI suggested "${suggestedRole}" role.
Focus on topics they should practice: arrays, lists, hashing, or trees.
Create 3 custom coding problems, each containing:
- "title": Question Name
- "difficulty": "Easy", "Medium", or "Hard"
- "description": Description of the algorithmic problem.
- "inputOutput": Example input and output.
- "hint": A conceptual algorithmic hint to solve it.

Return the result strictly as a JSON array of objects. No additional text or markdown wrappers.`;

      const response = await fetch('/api/grok/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3
        })
      });

      if (response.ok) {
        const data = await response.json();
        let content = data.choices[0].message.content.trim();
        setCustomDSAQuestions(cleanAndParseJSON(content));
      }
    } catch (err) {
      console.warn('DSA worksheet API failed, using role-based fallback.', err);
      // Silent local fallback DSA questions based on role
      const isML = suggestedRole.toLowerCase().includes('ml') || suggestedRole.toLowerCase().includes('ai');
      setCustomDSAQuestions(isML ? [
        { title: 'K-Nearest Neighbors from Scratch', difficulty: 'Medium', description: 'Implement KNN classifier without using sklearn. Use Euclidean distance for classification.', inputOutput: 'Input: training data (X, y), test point. Output: predicted class label', hint: 'Sort distances, pick K smallest, return majority class.' },
        { title: 'Sliding Window Maximum', difficulty: 'Hard', description: 'Given an array and window size k, find the maximum in each sliding window.', inputOutput: 'Input: [1,3,-1,-3,5,3,6,7], k=3 → Output: [3,3,5,5,6,7]', hint: 'Use a deque to maintain a monotonically decreasing sequence.' },
        { title: 'Matrix Spiral Order', difficulty: 'Medium', description: 'Return all elements of matrix in spiral order.', inputOutput: 'Input: [[1,2,3],[4,5,6],[7,8,9]] → Output: [1,2,3,6,9,8,7,4,5]', hint: 'Maintain 4 boundary pointers and shrink them after each row/column traversal.' }
      ] : [
        { title: 'Two Sum', difficulty: 'Easy', description: 'Given array of integers nums and integer target, return indices of two numbers that add to target.', inputOutput: 'Input: [2,7,11,15], target=9 → Output: [0,1]', hint: 'Use a hash map to store complement of each element as you iterate.' },
        { title: 'Longest Palindromic Substring', difficulty: 'Medium', description: 'Find the longest palindromic substring in a string s.', inputOutput: 'Input: "babad" → Output: "bab"', hint: 'Expand around center for odd and even length palindromes.' },
        { title: 'Word Break', difficulty: 'Hard', description: 'Given string s and word dictionary, return true if s can be segmented into dictionary words.', inputOutput: 'Input: s="leetcode", dict=["leet","code"] → Output: true', hint: 'Use DP: dp[i] = true if s[0..i-1] can be segmented. Check all substrings.' }
      ]);
    } finally {
      setIsGeneratingDSA(false);
    }
  };

  // Generate Company Prep custom strategy
  const handleGenerateCompanyStrategy = async () => {
    setIsGeneratingCompanyPrep(true);
    try {
      const prompt = `Provide a customized strategic playbook for interviewing at "${selectedCompany}" as a "${suggestedRole}" specifically tailored to this candidate's parsed resume.
Analyze this candidate's profile:
Strengths: ${placementData.strengths.join('; ')}
Weaknesses: ${placementData.weaknesses.join('; ')}
Skills: ${placementData.skillsHave.join(', ')}

Resume Details:
"""
${parsedText || 'Candidate with tech background.'}
"""

Explain how they can position their specific projects, experiences, and background to succeed in the interview rounds they will face at ${selectedCompany}, and highlight key technical concepts they must master. Provide the response as clear markdown paragraphs.`;

      const response = await fetch('/api/grok/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4
        })
      });

      if (response.ok) {
        const data = await response.json();
        setCustomPrepStrategy(data.choices[0].message.content.trim());
      }
    } catch (err) {
      console.warn('Company strategy API failed, using local fallback.', err);
      // Silent local fallback company strategy
      setCustomPrepStrategy(`## ${selectedCompany} Interview Strategy — ${suggestedRole}

**Your Profile Strengths for ${selectedCompany}:**
${(placementData.strengths || []).map(s => `- ${s}`).join('\n')}

**Round-by-Round Preparation:**

### Technical Round
Focus on revising ${(placementData.skillsHave || []).slice(0, 3).join(', ')}. Practice writing clean code on paper/whiteboard — ${selectedCompany} interviewers value readable, well-commented solutions. Prepare at least 2 project walkthroughs end-to-end.

### HR / Behavioral Round
Use the STAR method (Situation, Task, Action, Result) to structure all answers. Prepare stories around: a challenging bug you fixed, a team conflict resolution, and your biggest technical achievement.

### Key Topics to Master Before Interview
${(placementData.skillsNeed || []).map(s => `- **${s}**: Review fundamentals + build a small demo`).join('\n')}

**Action Plan:** Spend 2 weeks on mock technical interviews, then 1 week polishing resume and running ATS keyword checks targeting ${selectedCompany}'s published JD.`);
    } finally {
      setIsGeneratingCompanyPrep(false);
    }
  };

  // Generate more technical questions
  const handleGenerateMoreQuestions = async () => {
    setIsGeneratingMoreQs(true);
    try {
      const skillsToUse = placementData.skillsHave && placementData.skillsHave.length > 0
        ? placementData.skillsHave.slice(0, 5).join(', ')
        : 'Data Structures, Algorithms, System Design, React, Node.js';

      const roleToUse = suggestedRole || 'Software Engineering / AI';

      const prompt = `Generate 3 advanced technical interview questions and detailed expert answers for a candidate interviewing for a suggested "${roleToUse}" role.
Tailor it to these skills: ${skillsToUse}.
Return strictly a JSON array of objects, each object containing:
- "question": The technical question.
- "answer": The detailed sample answer.
No additional text or code wrappers.`;

      const response = await fetch('/api/grok/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4
        })
      });

      if (response.ok) {
        const data = await response.json();
        let content = data.choices[0]?.message?.content?.trim();
        const parsed = cleanAndParseJSON(content);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPlacementData(prev => ({
            ...prev,
            technicalQuestions: [...(prev.technicalQuestions || []), ...parsed]
          }));
          setIsGeneratingMoreQs(false);
          return;
        }
      }
      throw new Error("API did not return valid questions array");
    } catch (err) {
      console.warn("Falling back to local technical questions bank:", err);
      const roleStr = (suggestedRole || '').toLowerCase();
      const isML = roleStr.includes('ml') || roleStr.includes('ai') || roleStr.includes('machine');
      const isData = roleStr.includes('data');
      
      // Select sets dynamically or use random offset questions
      const pool = isML ? [
        { question: "What is the vanishing gradient problem and how is it solved?", answer: "Gradients become extremely small during backpropagation through many layers, halting weight updates. Solutions: ReLU activations, batch normalization, residual connections (ResNets), and gradient clipping." },
        { question: "Explain Bagging vs Boosting ensemble methods.", answer: "Bagging (Random Forest) trains parallel models on random subsets to reduce variance. Boosting (XGBoost) trains models sequentially, each correcting errors of the previous to reduce bias." },
        { question: "How does Transformer Self-Attention work?", answer: "Computes Q, K, V matrices. Attention = softmax(QKᵀ / √d_k) × V. Each token attends to all others weighted by relevance, enabling long-range context without recurrence." },
        { question: "What is precision vs recall and when to optimize which?", answer: "Precision = TP/(TP+FP), Recall = TP/(TP+FN). High precision is critical for spam filtering (avoiding false alarms); high recall is critical for medical diagnoses (catching all true cases)." }
      ] : isData ? [
        { question: "Difference between INNER JOIN and LEFT JOIN?", answer: "INNER JOIN returns only matching rows from both tables. LEFT JOIN returns all rows from the left table plus matched rows from the right (NULLs for unmatched)." },
        { question: "What is database normalization?", answer: "Decomposing tables to eliminate redundancy. 1NF (atomic values), 2NF (no partial dependency), 3NF (no transitive dependency), BCNF (every determinant is a candidate key)." },
        { question: "Explain supervised vs unsupervised learning.", answer: "Supervised learns a mapping from labeled (input→output) pairs. Unsupervised finds hidden patterns in unlabeled data via clustering, PCA, or association rules." },
        { question: "What are window functions in SQL and how do they differ from GROUP BY?", answer: "Window functions (ROW_NUMBER, RANK, OVER) calculate values across a set of rows related to the current row without collapsing them into a single row like GROUP BY does." }
      ] : [
        { question: "Difference between processes and threads?", answer: "A process has its own memory space. Threads share memory within a process. Thread context-switching is faster. Use threads for concurrency within a task, processes for isolation." },
        { question: "Explain REST API design principles.", answer: "Stateless, resource-based URLs, standard HTTP verbs (GET/POST/PUT/DELETE), uniform interface, JSON responses, proper status codes (200, 201, 404, 500)." },
        { question: "Time complexity of quicksort best vs worst case?", answer: "Best/average: O(N log N) with balanced pivot splits. Worst: O(N²) when pivot always lands at extremes (e.g. already sorted). Randomized pivot avoids worst case." },
        { question: "How does Garbage Collection work in V8 JavaScript Engine?", answer: "V8 divides memory into Young and Old generations. Scavenge algorithm collects short-lived objects quickly in Young gen, while Mark-Sweep-Compact runs periodically on Old gen." },
        { question: "What is CAP Theorem in Distributed Systems?", answer: "A distributed system can guarantee at most 2 out of 3 properties: Consistency (all nodes see same data), Availability (every request receives a non-error response), and Partition Tolerance (system continues despite network dropouts)." }
      ];

      // Pick 3 questions not already present
      const currentQs = placementData.technicalQuestions || [];
      const existingQsSet = new Set(currentQs.map(q => q.question));
      const freshQs = pool.filter(q => !existingQsSet.has(q.question));
      const addQs = freshQs.length >= 3 ? freshQs.slice(0, 3) : pool.slice(0, 3);

      setPlacementData(prev => ({
        ...prev,
        technicalQuestions: [...(prev.technicalQuestions || []), ...addQs]
      }));
    } finally {
      setIsGeneratingMoreQs(false);
    }
  };

  // Toggle checklist for DSA questions (affects Coding Skills score)
  const handleToggleDSAQuestion = (topicIndex, qIndex) => {
    const currentRoadmap = (placementData.dsaRoadmap && placementData.dsaRoadmap.length > 0)
      ? placementData.dsaRoadmap
      : defaultPlacementData.dsaRoadmap;

    const updatedRoadmap = JSON.parse(JSON.stringify(currentRoadmap));
    updatedRoadmap[topicIndex].questions[qIndex].completed = !updatedRoadmap[topicIndex].questions[qIndex].completed;

    let totalQs = 0;
    let completedQs = 0;
    updatedRoadmap.forEach(t => {
      t.questions.forEach(q => {
        totalQs++;
        if (q.completed) completedQs++;
      });
    });

    const newCodingScore = totalQs > 0 ? Math.round((completedQs / totalQs) * 100) : 0;

    setPlacementData(prev => ({
      ...prev,
      dsaRoadmap: updatedRoadmap,
      codingScore: newCodingScore,
      readinessScore: Math.round((prev.resumeScore + prev.atsScore + newCodingScore + prev.communicationScore + prev.projectsScore) / 5)
    }));
  };

  // Mock HR Interview Chat Logic
  const startMockHRInterview = () => {
    setMockInterviewStarted(true);
    setMockMessages([
      {
        role: 'ai',
        text: `Hello there! I am your AI Recruiter today. I will be conducting your mock behavioral interview for the suggested ${suggestedRole} position. Let's start with a standard opening question:\n\n"Could you please introduce yourself and walk me through your background and projects?"`
      }
    ]);
  };

  const handleSendMockMessage = async (e) => {
    e.preventDefault();
    if (!userInput.trim() || isMockLoading) return;

    const userText = userInput;
    setUserInput('');
    setMockMessages(prev => [...prev, { role: 'user', text: userText }]);
    setIsMockLoading(true);

    try {
      const conversationContext = mockMessages.map(m => `${m.role === 'ai' ? 'Recruiter' : 'Candidate'}: ${m.text}`).join('\n');

      const prompt = `You are conducting a mock HR behavioral interview for a suggested "${suggestedRole}" position.
Here is the conversation so far:
${conversationContext}
Candidate's latest answer: "${userText}"

Analyze the candidate's latest response and provide a response in JSON format.
Your evaluation must include:
1. "feedback": A brief evaluation (2-3 sentences) of the user's answer (what they did well, what could be improved).
2. "suggestedImprovement": A concrete suggestion or a short sample response showing how to answer better.
3. "score": An integer score (0-100) rating their answer.
4. "nextQuestion": The next behavioral or HR question (e.g. about teamwork, conflicts, failures, or leadership).

Your response must contain ONLY a single raw valid JSON object. Do not include markdown wraps.`;

      const response = await fetch('/api/grok/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4
        })
      });

      if (response.ok) {
        const data = await response.json();
        let content = data.choices[0].message.content.trim();
        const parsed = cleanAndParseJSON(content);
        setMockMessages(prev => [
          ...prev, 
          { 
            role: 'ai', 
            text: parsed.nextQuestion,
            feedback: {
              evaluation: parsed.feedback,
              suggestion: parsed.suggestedImprovement,
              score: parsed.score
            }
          }
        ]);

        if (mockMessages.length === 1) {
          setCompletedMockInterviews(prev => prev + 1);
        }
      }
    } catch (err) {
      console.error(err);
      setMockMessages(prev => [...prev, { role: 'ai', text: "I ran into a connection error evaluating that response. Let's proceed: can you tell me about a time you handled a difficult project requirement?" }]);
    } finally {
      setIsMockLoading(false);
    }
  };

  // Helper for computing SVG circular progress values
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (placementData.readinessScore / 100) * circumference;

  // Safe fallback roadmap questions list to guarantee they always render
  const displayRoadmap = (placementData.dsaRoadmap && placementData.dsaRoadmap.length > 0)
    ? placementData.dsaRoadmap
    : defaultPlacementData.dsaRoadmap;

  // Sidebar Menu Items matching unified styling
  const menuItems = [
    { id: 'resume', label: 'Resume & ATS', icon: FileText },
    { id: 'skillgap', label: 'Skill Gap Analyzer', icon: CheckCircle2 },
    { id: 'roadmap', label: 'Coding Roadmap', icon: ListChecks },
    { id: 'company', label: 'Company Preparation', icon: Briefcase },
    { id: 'technical', label: 'Technical Questions', icon: HelpCircle },
    { id: 'mock', label: 'Mock HR Interview', icon: MessageSquare }
  ];

  const handleMenuClick = (item) => {
    if (item.action) {
      item.action();
    } else {
      setActiveTab(item.id);
    }
  };

  return (
    <div className="classroom-assistant-layout">
      
      {/* Sidebar Navigation - Light Theme matching other workspaces */}
      <aside className={`assistant-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!sidebarCollapsed && (
            <div className="sidebar-brand animate-fade">
              <Sparkles size={16} className="text-primary animate-pulse" />
              <h3>TeachSphere AI</h3>
            </div>
          )}
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <div className="sidebar-teacher-badge">
          <div className="badge-avatar">P</div>
          {!sidebarCollapsed && (
            <div className="badge-details animate-fade">
              <span className="badge-name">{teacherName}</span>
              <span className="badge-status">Placement Mode</span>
            </div>
          )}
        </div>

        <nav className="sidebar-nav-links">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isTabActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-item ${isTabActive ? 'active' : ''}`}
                onClick={() => handleMenuClick(item)}
                title={item.label}
              >
                <Icon size={18} className="sidebar-item-icon" />
                {!sidebarCollapsed && <span className="sidebar-item-label">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Workspace Frame */}
      <div className="assistant-main-workspace">
        <header className="workspace-header animate-slide">
          <div className="workspace-title-row">
            <h1>Placement Preparation Assistant</h1>
            <div className="active-syllabus-tag animate-fade" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', borderColor: 'var(--primary-border)', display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 12px', borderRadius: '20px' }}>
              <span className="dot" style={{ backgroundColor: 'var(--primary-color)' }}></span>
              <span style={{ fontWeight: 600 }}>Target Role:</span>
              <select 
                value={suggestedRole} 
                onChange={(e) => handleRoleChange(e.target.value)}
                style={{ 
                  fontWeight: 800, 
                  color: 'var(--primary-color)', 
                  background: 'transparent', 
                  border: 'none', 
                  fontSize: '14px', 
                  cursor: 'pointer',
                  outline: 'none' 
                }}
              >
                <option value="Data Scientist">Data Scientist</option>
                <option value="AI / Machine Learning Engineer">AI / Machine Learning Engineer</option>
                <option value="Software Development Engineer">Software Development Engineer</option>
                <option value="Backend / Java Developer">Backend / Java Developer</option>
                <option value="Frontend / Full Stack Engineer">Frontend / Full Stack Engineer</option>
                <option value="Hardware / Embedded Systems Engineer">Hardware / Embedded Systems Engineer</option>
                <option value="DevOps / Cloud Engineer">DevOps / Cloud Engineer</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              type="button" 
              className="btn btn-outline" 
              onClick={handleResetData}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <RefreshCw size={14} />
              <span>Reset Demo</span>
            </button>
          </div>
        </header>

        {/* Workspace body */}
        <div className="workspace-content-body">
          <div className="placement-workspace-container">
            
            {/* TAB 1: DASHBOARD & RESUME COMBINED */}
            {activeTab === 'resume' && (
              <div className="tab-pane animate-fade">
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '24px', alignItems: 'start' }}>
                  
                  {/* Left Column: Upload / Extractor & Circular progress */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    
                    {/* Resume Upload Card */}
                    <div className="placement-dashboard-card">
                      <h4 className="placement-list-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FileText size={16} />
                        <span>Resume Scan (PDF / OCR)</span>
                      </h4>
                      {/* Target Role Selector inside Upload Card */}
                      <div style={{ marginBottom: '14px' }}>
                        <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                          Select Target Role for Resume Evaluation:
                        </label>
                        <select 
                          value={selectedTargetRole} 
                          onChange={(e) => handleRoleChange(e.target.value)}
                          style={{ 
                            width: '100%',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--bg-app)',
                            color: 'var(--text-primary)',
                            fontSize: '13px',
                            fontWeight: 600,
                            outline: 'none',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="Data Scientist">Data Scientist</option>
                          <option value="AI / Machine Learning Engineer">AI / Machine Learning Engineer</option>
                          <option value="Software Development Engineer">Software Development Engineer</option>
                          <option value="Backend / Java Developer">Backend / Java Developer</option>
                          <option value="Frontend / Full Stack Engineer">Frontend / Full Stack Engineer</option>
                          <option value="Hardware / Embedded Systems Engineer">Hardware / Embedded Systems Engineer</option>
                          <option value="DevOps / Cloud Engineer">DevOps / Cloud Engineer</option>
                        </select>
                      </div>

                      <div 
                        className="placement-upload-dropzone" 
                        onClick={triggerFileInput} 
                        style={{ 
                          padding: '20px 12px', 
                          gap: '8px', 
                          cursor: 'pointer', 
                          textAlign: 'center',
                          backgroundColor: selectedFile ? 'var(--primary-light)' : 'transparent',
                          borderColor: selectedFile ? 'var(--primary-color)' : 'var(--border-color)',
                          borderStyle: 'dashed',
                          borderWidth: '2px',
                          borderRadius: '12px',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <UploadCloud size={28} className="icon-container" style={{ color: 'var(--primary-color)', margin: '0 auto' }} />
                        
                        {selectedFile ? (
                          <>
                            <p style={{ fontSize: '13px', fontWeight: 700, margin: '4px 0 2px', color: 'var(--primary-color)', wordBreak: 'break-all' }}>
                              📄 {selectedFile.name}
                            </p>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Click to change file</span>
                          </>
                        ) : (
                          <>
                            <p style={{ fontSize: '13px', fontWeight: 600, margin: '4px 0 2px' }}>Click or Drag to Upload Resume</p>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>PDF, PNG, JPG, JPEG</span>
                          </>
                        )}

                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          onChange={handleFileChange}
                          accept=".pdf,.doc,.docx,.txt,image/*,application/*"
                          style={{ display: 'none' }}
                        />
                      </div>

                      {selectedFile && isProcessing && (
                        <div style={{ marginTop: '10px' }}>
                          <div className="progress-bar-container" style={{ height: '5px', background: 'var(--border-light)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div className="progress-bar-fill" style={{ width: `${progress}%`, background: 'var(--primary-color)', height: '100%' }}></div>
                          </div>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginTop: '4px', textAlign: 'center' }}>
                            {statusText || 'Parsing document...'}
                          </span>
                        </div>
                      )}

                      <div style={{ marginTop: '14px', display: 'flex', gap: '8px' }}>
                        <button 
                          type="button" 
                          className="btn btn-primary"
                          onClick={selectedFile ? () => processResumeFileWithFile() : () => handleAnalyzeResumeWithText()}
                          disabled={isAnalyzing || isProcessing}
                          style={{ flex: 1, padding: '10px 14px', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                        >
                          {isAnalyzing || isProcessing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                          <span>{isProcessing ? 'Parsing Resume...' : isAnalyzing ? 'Analyzing AI Role...' : selectedFile ? 'Parse & Analyze Selected Resume' : 'Suggest Role & Analyze'}</span>
                        </button>

                        {selectedFile && (
                          <button 
                            type="button" 
                            className="btn btn-outline"
                            onClick={() => { setSelectedFile(null); setParsedText(''); }}
                            style={{ padding: '10px 14px', fontSize: '13px' }}
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Circular Chart Card */}
                    <div className="placement-dashboard-card placement-circular-progress">
                      <h4 className="placement-list-title" style={{ alignSelf: 'flex-start', width: '100%' }}>
                        Readiness Level
                      </h4>
                      <svg viewBox="0 0 100 100" className="placement-circular-chart">
                        <path
                          className="placement-circle-bg"
                          d="M 50,50 m 0,-35 a 35,35 0 1,1 0,70 a 35,35 0 1,1 0,-70"
                        />
                        <path
                          className="placement-circle-progress"
                          strokeDasharray={`${circumference} ${circumference}`}
                          strokeDashoffset={strokeDashoffset}
                          d="M 50,50 m 0,-35 a 35,35 0 1,1 0,70 a 35,35 0 1,1 0,-70"
                        />
                        <text x="50" y="50" className="placement-percentage-text">{placementData.readinessScore}%</text>
                        <text x="50" y="65" className="placement-label-text">READINESS</text>
                      </svg>
                      <div className="placement-circular-info">
                        <strong>{completedMockInterviews}</strong> mock interview{completedMockInterviews !== 1 ? 's' : ''} completed
                      </div>
                    </div>

                  </div>

                  {/* Right Column: Stats progress grid & Strengths/Weaknesses */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    
                    {/* Progress Metrics */}
                    <div className="placement-dashboard-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                        <h4 className="placement-list-title" style={{ margin: 0 }}>
                          Evaluation Metrics ({suggestedRole})
                        </h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'var(--primary-light)', padding: '4px 12px', borderRadius: '20px', border: '1px solid var(--primary-border)' }}>
                          <Sparkles size={13} style={{ color: 'var(--primary-color)' }} />
                          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--primary-color)' }}>
                            Selected Role Evaluation
                          </span>
                        </div>
                      </div>

                      <div className="placement-stats-progress-grid">
                        
                        <div className="placement-stat-card">
                          <div className="placement-stat-header">
                            <span className="placement-stat-title">ATS Match ({suggestedRole})</span>
                            <span className="placement-stat-value" style={{ color: 'var(--primary-color)', fontWeight: 800 }}>{placementData.atsScore}%</span>
                          </div>
                          <div className="placement-stat-bar-bg">
                            <div 
                              className="placement-stat-bar-fill" 
                              style={{ width: `${placementData.atsScore}%`, background: 'var(--primary-color)' }}
                            ></div>
                          </div>
                        </div>

                        <div className="placement-stat-card">
                          <div className="placement-stat-header">
                            <span className="placement-stat-title">Resume Score</span>
                            <span className="placement-stat-value">{placementData.resumeScore}%</span>
                          </div>
                          <div className="placement-stat-bar-bg">
                            <div 
                              className="placement-stat-bar-fill" 
                              style={{ width: `${placementData.resumeScore}%` }}
                            ></div>
                          </div>
                        </div>

                        <div className="placement-stat-card">
                          <div className="placement-stat-header">
                            <span className="placement-stat-title">Coding Skills</span>
                            <span className="placement-stat-value">{placementData.codingScore}%</span>
                          </div>
                          <div className="placement-stat-bar-bg">
                            <div 
                              className="placement-stat-bar-fill" 
                              style={{ width: `${placementData.codingScore}%` }}
                            ></div>
                          </div>
                        </div>

                        <div className="placement-stat-card">
                          <div className="placement-stat-header">
                            <span className="placement-stat-title">Communication</span>
                            <span className="placement-stat-value">{placementData.communicationScore}%</span>
                          </div>
                          <div className="placement-stat-bar-bg">
                            <div 
                              className="placement-stat-bar-fill" 
                              style={{ width: `${placementData.communicationScore}%` }}
                            ></div>
                          </div>
                        </div>

                        <div className="placement-stat-card" style={{ gridColumn: 'span 2' }}>
                          <div className="placement-stat-header">
                            <span className="placement-stat-title">Projects Evaluation</span>
                            <span className="placement-stat-value">{placementData.projectsScore}%</span>
                          </div>
                          <div className="placement-stat-bar-bg">
                            <div 
                              className="placement-stat-bar-fill" 
                              style={{ width: `${placementData.projectsScore}%` }}
                            ></div>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Strengths & Weaknesses */}
                    <div className="placement-strengths-weaknesses" style={{ marginTop: '0' }}>
                      <div className="placement-dashboard-card" style={{ padding: '16px' }}>
                        <h4 className="placement-list-title" style={{ fontSize: '11px', marginBottom: '12px' }}>Candidate Strengths</h4>
                        <div className="placement-list-items">
                          {placementData.strengths.map((str, i) => (
                            <div className="placement-list-item" key={i} style={{ fontSize: '13px' }}>
                              <Check size={14} className="placement-item-icon-strength" />
                              <span>{str}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="placement-dashboard-card" style={{ padding: '16px' }}>
                        <h4 className="placement-list-title" style={{ fontSize: '11px', marginBottom: '12px' }}>Areas of Improvement</h4>
                        <div className="placement-list-items">
                          {placementData.weaknesses.map((weak, i) => (
                            <div className="placement-list-item" key={i} style={{ fontSize: '13px' }}>
                              <X size={14} className="placement-item-icon-weakness" />
                              <span>{weak}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: SKILL GAP */}
            {activeTab === 'skillgap' && (
              <div className="tab-pane animate-fade">
                <div className="placement-dashboard-card" style={{ marginBottom: '24px' }}>
                  <h2>Skill Matrix Gaps</h2>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
                    We mapped your core technical skillsets against requirements for your AI suggested role: <strong>{suggestedRole}</strong>.
                  </p>

                  <div className="placement-skills-grid">
                    <div className="placement-skills-box">
                      <h4 className="placement-skills-title have">Identified Skills (Have)</h4>
                      <div className="placement-skill-chips">
                        {placementData.skillsHave && placementData.skillsHave.length > 0 ? (
                          placementData.skillsHave.map((sk, i) => (
                            <span key={i} className="placement-skill-chip have">{sk}</span>
                          ))
                        ) : (
                          <span style={{ fontSize: '13px', color: 'var(--text-light)' }}>No skills identified yet.</span>
                        )}
                      </div>
                    </div>

                    <div className="placement-skills-box">
                      <h4 className="placement-skills-title lack">Skills to Learn (Lack)</h4>
                      <div className="placement-skill-chips">
                        {placementData.skillsNeed && placementData.skillsNeed.length > 0 ? (
                          placementData.skillsNeed.map((sk, i) => (
                            <span key={i} className="placement-skill-chip lack">{sk}</span>
                          ))
                        ) : (
                          <span style={{ fontSize: '13px', color: 'var(--text-light)' }}>No skills identified yet.</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button 
                    type="button" 
                    className="btn btn-primary"
                    onClick={handleGenerateUpskillingPlan}
                    disabled={isGeneratingPlan}
                  >
                    {isGeneratingPlan ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                    <span>Generate AI Upskilling Plan</span>
                  </button>
                </div>

                {placementData.upskillingPathway && placementData.upskillingPathway.length > 0 && (
                  <div className="placement-dashboard-card animate-slide">
                    <h4 style={{ marginBottom: '20px' }}>Your Personalized 4-Week Study Pathway</h4>
                    <div className="placement-upskilling-pathway">
                      {placementData.upskillingPathway.map((path, idx) => (
                        <div className="placement-pathway-step" key={idx}>
                          <div className="placement-step-circle">{path.week}</div>
                          <div className="placement-step-details">
                            <h5>{path.title}</h5>
                            <p>{path.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: CODING ROADMAP */}
            {activeTab === 'roadmap' && (
              <div className="tab-pane animate-fade">
                <div className="placement-dashboard-card" style={{ marginBottom: '24px' }}>
                  <h2>Roadmap Tracker</h2>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
                    Track coding topics required for the suggested **{suggestedRole}** role. Completing tasks updates your coding metrics.
                  </p>

                  <div className="placement-roadmap-list">
                    {displayRoadmap && displayRoadmap.map((topic, topicIdx) => (
                      <div className="placement-roadmap-card" key={topicIdx}>
                        <div className="placement-roadmap-header">
                          <h4>{topic.topic}</h4>
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                            {topic.questions.filter(q => q.completed).length} / {topic.questions.length} Solved
                          </span>
                        </div>
                        <div className="placement-roadmap-body">
                          <div className="placement-questions-list">
                            {topic.questions.map((q, qIdx) => (
                              <div className="placement-question-item" key={qIdx}>
                                <div className="placement-question-left">
                                  <input 
                                    type="checkbox" 
                                    className="placement-checkbox"
                                    checked={q.completed}
                                    onChange={() => handleToggleDSAQuestion(topicIdx, qIdx)}
                                  />
                                  <span>{q.name}</span>
                                </div>
                                <span className={`placement-question-tag ${q.difficulty.toLowerCase()}`}>
                                  {q.difficulty}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: COMPANY PREP */}
            {activeTab === 'company' && (
              <div className="tab-pane animate-fade">
                <div className="placement-dashboard-card" style={{ marginBottom: '24px' }}>
                  <h2>Company Prep Syllabi</h2>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
                    Review rounds and strategic quick guides tailored for recruiters hiring **{suggestedRole}** developers.
                  </p>

                  <div className="placement-company-tabs">
                    {Object.keys(companyPrepData).map((comp) => (
                      <button 
                        key={comp}
                        type="button" 
                        className={`placement-company-tab-btn ${selectedCompany === comp ? 'active' : ''}`}
                        onClick={() => { setSelectedCompany(comp); setCustomPrepStrategy(''); }}
                      >
                        {comp} Setup
                      </button>
                    ))}
                  </div>

                  <div className="placement-company-details" style={{ marginTop: '16px' }}>
                    <h4>{selectedCompany} Recruitment Pipeline</h4>
                    <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>{companyPrepData[selectedCompany].description}</p>

                    <div className="placement-company-rounds">
                      {companyPrepData[selectedCompany].rounds.map((rnd, idx) => (
                        <div className="placement-company-round-card" key={idx}>
                          <span className="placement-company-round-num">{rnd.num}</span>
                          <h5 className="placement-company-round-title">{rnd.title}</h5>
                          <p className="placement-company-round-desc">{rnd.desc}</p>
                        </div>
                      ))}
                    </div>

                    <h5 style={{ marginBottom: '8px' }}>💡 Interview Preparation Tips:</h5>
                    <ul style={{ paddingLeft: '20px', fontSize: '13px', color: 'var(--text-muted)' }}>
                      {companyPrepData[selectedCompany].tips.map((tip, idx) => (
                        <li key={idx} style={{ marginBottom: '4px' }}>{tip}</li>
                      ))}
                    </ul>

                    <button 
                      type="button" 
                      className="btn btn-primary"
                      style={{ marginTop: '24px' }}
                      onClick={handleGenerateCompanyStrategy}
                      disabled={isGeneratingCompanyPrep}
                    >
                      {isGeneratingCompanyPrep ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                      <span>Get Strategy Playbook</span>
                    </button>
                  </div>
                </div>

                {customPrepStrategy && (
                  <div className="placement-dashboard-card animate-slide">
                    <h4 style={{ marginBottom: '12px' }}>Custom AI Playbook for {selectedCompany}</h4>
                    <div 
                      style={{ fontSize: '14px', lineHeight: '1.6', color: 'var(--text-main)', whiteSpace: 'pre-line' }}
                    >
                      {customPrepStrategy}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: TECHNICAL QUESTIONS */}
            {activeTab === 'technical' && (
              <div className="tab-pane animate-fade placement-dashboard-card">
                <h2>Technical Interview Preparation</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
                  Practice key technical questions matching your parsed skillsets for the recommended **{suggestedRole}** role.
                </p>

                <div className="placement-tech-qs-list">
                  {placementData.technicalQuestions && placementData.technicalQuestions.map((q, idx) => {
                    const isExpanded = expandedQIndex === idx;
                    return (
                      <div className="placement-tech-q-item" key={idx}>
                        <div 
                          className="placement-tech-q-header"
                          onClick={() => setExpandedQIndex(isExpanded ? null : idx)}
                        >
                          <span className="placement-tech-q-title">Question {idx + 1}: {q.question || q.q}</span>
                          <ChevronRight 
                            size={16} 
                            style={{ 
                              color: 'var(--primary-color)', 
                              transform: isExpanded ? 'rotate(90deg)' : 'none',
                              transition: 'transform 0.15s ease'
                            }} 
                          />
                        </div>
                        {isExpanded && (
                          <div className="placement-tech-q-body">
                            <strong>Reference Answer:</strong>
                            <p style={{ marginTop: '6px' }}>{q.answer || q.a}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <button 
                  type="button" 
                  className="btn btn-primary"
                  style={{ marginTop: '24px' }}
                  onClick={handleGenerateMoreQuestions}
                  disabled={isGeneratingMoreQs}
                >
                  {isGeneratingMoreQs ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                  <span>Generate More Questions</span>
                </button>
              </div>
            )}

            {/* TAB 6: MOCK HR INTERVIEW */}
            {activeTab === 'mock' && (
              <div className="tab-pane animate-fade">
                {!mockInterviewStarted ? (
                  <div className="placement-dashboard-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
                    <div style={{ color: 'var(--primary-color)', marginBottom: '16px' }}>
                      <Award size={48} style={{ margin: '0 auto' }} />
                    </div>
                    <h2>Mock Recruiter Behavioral Simulator</h2>
                    <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 24px auto', fontSize: '14px' }}>
                      Engage with our conversational AI HR representative. Submit responses to behavior-based questions and receive comprehensive evaluation scores.
                    </p>
                    <button 
                      type="button" 
                      className="btn btn-primary"
                      onClick={startMockHRInterview}
                    >
                      <Play size={16} />
                      <span>Start HR Mock Interview</span>
                    </button>
                  </div>
                ) : (
                  <div className="placement-mock-chat">
                    <div className="placement-mock-header">
                      <span>Interactive AI Panel Round</span>
                      <button 
                        type="button" 
                        className="btn btn-outline" 
                        onClick={() => setMockInterviewStarted(false)}
                        style={{ padding: '4px 10px', fontSize: '12px' }}
                      >
                        Finish Round
                      </button>
                    </div>

                    <div className="placement-mock-messages">
                      {mockMessages.map((msg, idx) => (
                        <div className={`placement-mock-message ${msg.role}`} key={idx}>
                          <div className="placement-mock-bubble">{msg.text}</div>
                          
                          {msg.feedback && (
                            <div className="placement-mock-feedback animate-slide">
                              <div className="placement-mock-feedback-title">⭐ Evaluation (Score: {msg.feedback.score}/100)</div>
                              <p style={{ marginBottom: '4px' }}>{msg.feedback.evaluation}</p>
                              <p style={{ color: 'var(--primary-color)', fontSize: '11px' }}>
                                💡 <strong>Tip:</strong> {msg.feedback.suggestion}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                      
                      {isMockLoading && (
                        <div className="placement-mock-message ai">
                          <div className="placement-mock-bubble" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Loader2 size={16} className="animate-spin text-primary" />
                            <span>Recruiter is writing feedback and next question...</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <form className="placement-mock-input-bar" onSubmit={handleSendMockMessage}>
                      <input 
                        type="text" 
                        className="placement-mock-input"
                        placeholder="Provide your response..."
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        disabled={isMockLoading}
                      />
                      <button 
                        type="submit" 
                        className="btn btn-primary"
                        style={{ padding: '8px 14px' }}
                        disabled={!userInput.trim() || isMockLoading}
                      >
                        <Send size={14} />
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>

    </div>
  );
}
