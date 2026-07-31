import React, { useState, useRef, useEffect } from 'react';
import {
  Calendar,
  BookOpen,
  TrendingUp,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  FileText,
  Image,
  Upload,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  Sparkles,
  Loader2,
  Clock,
  Target,
  BookMarked,
  Flame,
  CheckSquare,
  RefreshCw,
  LayoutDashboard,
  LogOut
} from 'lucide-react';
import { useCoordinator } from '../orchestrator/CoordinatorContext';
import { EVENTS } from '../orchestrator/EventBus';

export default function StudyPlanner({ teacherName, onBackToDashboard, onLogout }) {
  const { dispatch } = useCoordinator();
  const [activeTab, setActiveTab] = useState('config'); // 'config' | 'roadmap' | 'timetable' | 'tracker'
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [inputMethod, setInputMethod] = useState('upload'); // 'upload' | 'manual'

  // Form Parameters
  const [subject, setSubject] = useState('CS-301');
  const [timeLimit, setTimeLimit] = useState('8'); // weeks
  const [customTimeLimit, setCustomTimeLimit] = useState('');
  const [dailyHours, setDailyHours] = useState('2');
  const [studyGoal, setStudyGoal] = useState('mastery'); // 'mastery' | 'exam' | 'quick-review'

  // File Upload State
  const [selectedFile, setSelectedFile] = useState(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [fileProgress, setFileProgress] = useState(0);
  const [fileStatusText, setFileStatusText] = useState('');
  const [ocrEnabled, setOcrEnabled] = useState(true);

  // Syllabus Text State - pre-fill default CS-301 syllabus text so Generate button works right out of the box
  const [syllabusText, setSyllabusText] = useState(
    `CS-301: Data Structures and Algorithms Syllabus
Module 1: Introduction to Data Structures, Big-O Notation, Arrays, and ArrayLists.
Module 2: Linked Lists (Singly, Doubly, Circular) - Operations, complexity, and reversals.
Module 3: Stacks and Queues - Array and Linked List implementations, applications like parenthesis matching, infix to postfix.
Module 4: Recursion and Backtracking - Concepts, Tower of Hanoi, N-Queens problem.
Module 5: Trees and Binary Search Trees (BST) - Traversals (Inorder, Preorder, Postorder), insertion, deletion, and balancing (AVL Trees basics).
Module 6: Graphs - Representation (Adjacency Matrix/List), traversals (BFS, DFS), shortest path (Dijkstra's), Minimum Spanning Tree (Prim's and Kruskal's).
Module 7: Sorting and Searching - Bubble, Insertion, Selection, Merge, Quick sort algorithms and binary vs linear search.
Module 8: Hashing - Hash functions, collision resolution (chaining, open addressing).`
  );

  // Generated Plan State
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStatus, setGenerationStatus] = useState('');
  const [generatedPlan, setGeneratedPlan] = useState(null);

  // Tracker State (keeps track of completed tasks/days)
  const [completedTasks, setCompletedTasks] = useState({}); // { 'week-1-day-Monday': true }

  const fileInputRef = useRef(null);
  const workerRef = useRef(null);
  const loggerRef = useRef(null);

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Warm-up Tesseract OCR worker on mount for fast OCR
  useEffect(() => {
    const initWorker = async () => {
      try {
        const Tesseract = window.Tesseract;
        if (Tesseract && !workerRef.current) {
          console.log("Warm-booting Tesseract OCR Worker for Study Planner...");
          const worker = await Tesseract.createWorker('eng', 1, {
            logger: (m) => {
              if (loggerRef.current) {
                loggerRef.current(m);
              }
            }
          });
          workerRef.current = worker;
          console.log("Tesseract OCR Worker warmed successfully.");
        }
      } catch (err) {
        console.error("Error warming Tesseract worker:", err);
      }
    };

    const timer = setTimeout(initWorker, 1000);
    return () => {
      clearTimeout(timer);
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, []);

  // Pre-load mock syllabus data for easy testing
  const loadSampleSyllabus = (type) => {
    if (type === 'ds') {
      setSubject('CS-301');
      setSyllabusText(
        `CS-301: Data Structures and Algorithms Syllabus
Module 1: Introduction to Data Structures, Big-O Notation, Arrays, and ArrayLists.
Module 2: Linked Lists (Singly, Doubly, Circular) - Operations, complexity, and reversals.
Module 3: Stacks and Queues - Array and Linked List implementations, applications like parenthesis matching, infix to postfix.
Module 4: Recursion and Backtracking - Concepts, Tower of Hanoi, N-Queens problem.
Module 5: Trees and Binary Search Trees (BST) - Traversals (Inorder, Preorder, Postorder), insertion, deletion, and balancing (AVL Trees basics).
Module 6: Graphs - Representation (Adjacency Matrix/List), traversals (BFS, DFS), shortest path (Dijkstra's), Minimum Spanning Tree (Prim's and Kruskal's).
Module 7: Sorting and Searching - Bubble, Insertion, Selection, Merge, Quick sort algorithms and binary vs linear search.
Module 8: Hashing - Hash functions, collision resolution (chaining, open addressing).`
      );
    } else if (type === 'data-science') {
      setSubject('DS-301');
      setSyllabusText(
        `DS-301: Introduction to Data Science Syllabus
Unit 1: Foundations of Data Science - Role of a Data Scientist, Data Science Lifecycle, ethics, and pipeline.
Unit 2: Statistical Methods & Probability - Mean, median, mode, standard deviation, normal distribution, hypothesis testing (t-tests, p-values), correlation.
Unit 3: Data Preprocessing & Cleaning - Handling missing values, outliers, normalization, standardization, and feature encoding.
Unit 4: Exploratory Data Analysis (EDA) - Data visualization with matplotlib and seaborn, identifying distributions and bivariate relations.
Unit 5: Introduction to Machine Learning - Supervised vs unsupervised learning, Linear and Logistic regression, evaluation metrics (accuracy, precision, recall, F1, MSE).
Unit 6: Clustering & Dimensionality Reduction - K-Means clustering, hierarchical clustering, Principal Component Analysis (PCA) basics.
Unit 7: Data Wrangling with Python - NumPy arrays, Pandas DataFrames, merging, grouping, and aggregating datasets.`
      );
    }
    setInputMethod('manual');
  };

  // Helper to auto-detect subject code from syllabus text or filename
  const detectSubjectFromText = (text = '', fileName = '') => {
    const combined = `${fileName} ${text}`.toLowerCase();
    if (
      combined.includes('data science') ||
      combined.includes('ds-301') ||
      combined.includes('ds301') ||
      combined.includes('exploratory data') ||
      combined.includes('predictive modeling') ||
      combined.includes('statistical methods') ||
      combined.includes('data wrangling')
    ) {
      return 'DS-301';
    } else if (
      combined.includes('artificial intelligence') ||
      combined.includes('cs-414') ||
      combined.includes('cs414') ||
      combined.includes('neural networks') ||
      combined.includes('deep learning')
    ) {
      return 'CS-414';
    } else if (
      combined.includes('database') ||
      combined.includes('dbms') ||
      combined.includes('cs-302') ||
      combined.includes('cs302') ||
      combined.includes('sql')
    ) {
      return 'CS-302';
    } else if (
      combined.includes('operating system') ||
      combined.includes('cs-402') ||
      combined.includes('cs402')
    ) {
      return 'CS-402';
    } else if (
      combined.includes('web development') ||
      combined.includes('cs-501') ||
      combined.includes('cs501') ||
      combined.includes('full stack')
    ) {
      return 'CS-501';
    } else if (
      combined.includes('data structure') ||
      combined.includes('cs-301') ||
      combined.includes('cs301') ||
      combined.includes('stack') ||
      combined.includes('binary tree')
    ) {
      return 'CS-301';
    }
    return null;
  };

  // Process File: OCR or PDF text extraction
  const processSyllabusFile = async (fileOverride = null) => {
    const targetFile = fileOverride || selectedFile;
    if (!targetFile) return '';

    setIsProcessingFile(true);
    setFileProgress(10);
    setFileStatusText('Initializing document parser...');

    let extractedText = '';
    try {
      if (targetFile.type.startsWith('image/')) {
        if (!ocrEnabled) {
          extractedText = "OCR was disabled. Please enable 'Use OCR' to parse text from image files.";
        } else {
          setFileStatusText('Initializing OCR Engine...');
          setFileProgress(25);

          loggerRef.current = (m) => {
            if (m.status === 'recognizing text') {
              const pct = Math.round(m.progress * 100);
              setFileProgress(Math.min(90, 30 + Math.round(pct * 0.6)));
              setFileStatusText(`OCR: Analyzing image content... ${pct}%`);
            } else {
              setFileStatusText(`OCR: ${m.status}...`);
            }
          };

          let worker = workerRef.current;
          if (!worker) {
            const Tesseract = window.Tesseract;
            if (Tesseract) {
              worker = await Tesseract.createWorker('eng', 1, {
                logger: (m) => {
                  if (loggerRef.current) loggerRef.current(m);
                }
              });
              workerRef.current = worker;
            }
          }

          if (worker) {
            const result = await worker.recognize(targetFile);
            extractedText = result.data.text;
          } else {
            extractedText = "OCR engine could not be loaded. Please ensure you are connected to the internet.";
          }
          loggerRef.current = null;
        }
      } else if (targetFile.type === 'application/pdf') {
        setFileStatusText('Opening PDF Document...');
        setFileProgress(20);
        
        const arrayBuffer = await targetFile.arrayBuffer();
        const pdfjsLib = window.pdfjsLib;
        
        if (pdfjsLib) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
          const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
          const pdf = await loadingTask.promise;
          let text = '';
          const numPages = Math.min(pdf.numPages, 10); // Parse up to 10 pages for speed
          
          for (let i = 1; i <= numPages; i++) {
            setFileStatusText(`Parsing page ${i} of ${numPages}...`);
            setFileProgress(20 + Math.round((i / numPages) * 70));
            const page = await pdf.getPage(i);
            const tokenContent = await page.getTextContent();
            const pageText = tokenContent.items.map(item => item.str).join(' ');
            text += pageText + '\n';
          }
          extractedText = text;
        } else {
          extractedText = "PDF.js library was not loaded. Cannot parse PDF.";
        }
      }

      if (extractedText && extractedText.trim()) {
        setSyllabusText(extractedText);
        
        // Auto-detect subject code from extracted text & file name
        const detected = detectSubjectFromText(extractedText, targetFile.name);
        if (detected) {
          setSubject(detected);
        }

        setFileProgress(100);
        setFileStatusText('Syllabus extracted successfully!');
        setTimeout(() => {
          setInputMethod('manual');
          setIsProcessingFile(false);
          setFileProgress(0);
          setFileStatusText('');
        }, 1200);
      } else {
        setSyllabusText('Could not extract text from this file. Please type your syllabus content below.');
        setFileProgress(100);
        setFileStatusText('Extraction incomplete — switching to manual input...');
        setTimeout(() => {
          setInputMethod('manual');
          setIsProcessingFile(false);
          setFileProgress(0);
          setFileStatusText('');
        }, 1500);
      }
    } catch (err) {
      console.warn("Text extraction failed, switching to manual input:", err);
      setSyllabusText('File parsing encountered an issue. Please type your syllabus content below.');
      setFileProgress(100);
      setFileStatusText('Switching to manual input...');
      setTimeout(() => {
        setInputMethod('manual');
        setIsProcessingFile(false);
        setFileProgress(0);
        setFileStatusText('');
      }, 1200);
    }
    return extractedText;
  };

  // Handle File Input selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
        setSelectedFile(file);
        const detected = detectSubjectFromText('', file.name);
        if (detected) {
          setSubject(detected);
        }
        // Auto-parse the file text immediately
        processSyllabusFile(file);
      } else {
        console.warn('Invalid file type. Only PDF or image files accepted for syllabus upload.');
        setSelectedFile(null);
      }
    }
  };

  // Generate Study Plan using Groq API
  const handleGenerateStudyPlan = async (e) => {
    e.preventDefault();

    let activeText = syllabusText;
    let activeSubject = subject;

    // If file is selected but text hasn't been parsed yet, parse it now
    if (selectedFile && !activeText.trim()) {
      activeText = await processSyllabusFile(selectedFile);
    }

    // Auto-detect subject code from syllabus text or selected file name
    const detectedSub = detectSubjectFromText(activeText, selectedFile?.name);
    if (detectedSub) {
      activeSubject = detectedSub;
      setSubject(detectedSub);
    }

    if (!activeText.trim()) {
      // Auto-load sample syllabus based on active subject
      if (activeSubject === 'DS-301') {
        loadSampleSyllabus('data-science');
      } else {
        loadSampleSyllabus('ds');
      }
      activeText = syllabusText;
    }

    setIsGenerating(true);
    setGenerationProgress(15);
    setGenerationStatus('Analyzing syllabus curriculum...');

    const resolvedTimeLimit = timeLimit === 'custom' ? (customTimeLimit || '6') : timeLimit;
    const goalLabel = studyGoal === 'mastery' ? 'Comprehensive Deep Mastery' : 
                      studyGoal === 'exam' ? 'Targeted Exam Preparation' : 'Quick Revision';

    try {
      // Call the LLM to structure roadmap + timetable in one JSON payload
      setGenerationStatus('Generating study roadmap and schedule...');
      setGenerationProgress(45);

      const systemPrompt = `You are a professional academic advisor and study strategist.
Analyze the user's syllabus text and construct a tailored study plan structured exactly as a JSON object.
The plan must take into account the time limit of exactly ${resolvedTimeLimit} weeks, with a daily commitment of ${dailyHours} hours, and a strategy focused on ${goalLabel}.

Your response must be a single raw JSON object and contain ONLY valid JSON, with no markdown tags, no \`\`\`json wrappers, and no conversational text.

Required JSON Schema:
{
  "roadmap": {
    "title": "A short descriptive title for the course/study track",
    "description": "A high-level summary of the generated study strategy.",
    "milestones": [
      {
        "id": 1,
        "title": "Milestone Title (e.g. Core Foundations)",
        "weeks": "Week 1-2",
        "description": "Learning objective for this milestone",
        "topics": ["Subtopic 1", "Subtopic 2"],
        "difficulty": "Easy" | "Medium" | "Hard"
      }
    ]
  },
  "timetable": {
    "duration": "${resolvedTimeLimit} Weeks",
    "weeks": [
      {
        "weekNumber": 1,
        "theme": "Theme/Focus of this week",
        "schedule": [
          {
            "day": "Monday",
            "topic": "Topic to study",
            "timeCommitment": "e.g. 2 hours",
            "tasks": ["Read Chapter X", "Solve practice problems A & B"]
          },
          {
            "day": "Tuesday",
            "topic": "Topic to study",
            "timeCommitment": "e.g. 2 hours",
            "tasks": ["Learn next subtopic concepts", "Practice code/questions"]
          },
          {
            "day": "Wednesday",
            "topic": "Topic to study",
            "timeCommitment": "e.g. 2 hours",
            "tasks": ["Implement code challenge", "Review flashcards"]
          },
          {
            "day": "Thursday",
            "topic": "Topic to study",
            "timeCommitment": "e.g. 2 hours",
            "tasks": ["Deconstruct complex examples", "Attempt exercises"]
          },
          {
            "day": "Friday",
            "topic": "Revision and self-assessment",
            "timeCommitment": "e.g. 2 hours",
            "tasks": ["Complete weekly quiz", "Consolidate lecture notes"]
          }
        ],
        "revisionCheckpoint": "What specific conceptual test or practical task is required to verify mastery of this week's content?"
      }
    ]
  }
}

Guidelines:
1. Spread the syllabus modules logically across the ${resolvedTimeLimit} weeks. Do not skip any primary chapters mentioned in the syllabus.
2. In the "schedule", generate study sessions for Monday, Tuesday, Wednesday, Thursday, and Friday to cover the weekly load comprehensively, ensuring each session aligns with the ${dailyHours} hours daily commitment.
3. Keep task descriptions actionable and highly practical.
4. Ensure the JSON is properly escaped and structured without syntax errors.`;

      const response = await fetch('/api/grok/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: `Here is the syllabus text:\n"""\n${activeText}\n"""`
            }
          ],
          temperature: 0.3
        })
      });

      setGenerationProgress(80);
      setGenerationStatus('Structuring study tracks...');

      if (response.ok) {
        const data = await response.json();
        let content = data.choices[0].message.content.trim();
        
        // Clean markdown JSON block wrappers if present
        if (content.startsWith('```')) {
          content = content.replace(/^```[a-zA-Z]*\n/, '').replace(/\n```$/, '');
        }

        try {
          const parsed = JSON.parse(content);
          setGeneratedPlan(parsed);
          setGenerationProgress(100);
          setGenerationStatus('Study plan synthesized!');
          
          // ── CSKG: Broadcast syllabus context to all agents ──────────────
          dispatch(EVENTS.SYLLABUS_UPLOADED, {
            subject: activeSubject,
            modules: parsed.roadmap?.milestones?.map(m => ({ title: m.title, topics: m.topics || [] })) ?? [],
            weeklyPlan: (parsed.timetable?.weeks ?? []).map(w => ({ week: w.weekNumber, title: w.theme, desc: w.revisionCheckpoint || '' }))
          }, 'StudyPlanner');
          // ───────────────────────────────────────────────────────────────
          
          // Reset tracker completion
          setCompletedTasks({});

          setTimeout(() => {
            setIsGenerating(false);
            setActiveTab('roadmap'); // switch to the visual view!
          }, 800);

        } catch (parseError) {
          console.error("JSON parse failure. Raw content was:", content, parseError);
          // Attempt a soft-regex parse to extract the JSON object
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            try {
              const softParsed = JSON.parse(jsonMatch[0]);
              setGeneratedPlan(softParsed);
              setGenerationProgress(100);
              setIsGenerating(false);
              setActiveTab('roadmap');
              return;
            } catch (err2) {
              throw new Error("Unable to parse structured schedule data. Please try again.");
            }
          } else {
            throw new Error("Invalid format returned by AI engine.");
          }
        }
      } else {
        throw new Error(`Groq API returned error status: ${response.status}`);
      }

    } catch (err) {
      console.warn("Grok API unavailable for Study Planner. Using intelligent local plan fallback.", err);

      const resolvedTimeLimit2 = timeLimit === 'custom' ? (customTimeLimit || '6') : timeLimit;
      const numWeeks = parseInt(resolvedTimeLimit2) || 6;
      const goalLabel2 = studyGoal === 'mastery' ? 'Deep Mastery' : studyGoal === 'exam' ? 'Exam Preparation' : 'Quick Revision';

      const subjectTopicsMap = {
        'CS-301': ['Linear Data Structures (Stacks & Queues)', 'Linked Lists & Pointer Manipulation', 'Non-Linear Structures (Trees & Graphs)', 'Sorting Algorithms & Hashing', 'Dynamic Programming Concepts'],
        'CS-414': ['AI Search Algorithms (BFS, DFS, A*)', 'Machine Learning Classifiers & Regression', 'Neural Networks & Deep Learning', 'Large Language Models & Transformers', 'Reinforcement Learning & AI Ethics'],
        'CS-302': ['Relational Data Models & ER Diagrams', 'SQL Query Language & Joins', 'Normalization (1NF, 2NF, 3NF)', 'Transactions & ACID Properties', 'Indexing & Query Optimization'],
        'CS-402': ['Process Management & Scheduling', 'Memory Management & Paging', 'File Systems & I/O Management', 'Virtualization & Containerization', 'Deadlocks & Synchronization'],
        'CS-501': ['HTML5 & CSS3 Fundamentals', 'JavaScript & DOM Manipulation', 'React & Component Architecture', 'REST APIs & Backend Integration', 'Deployment & DevOps Basics'],
        'DS-301': ['Data Acquisition & Preprocessing', 'Statistical Analysis & EDA', 'Data Visualization (Tableau, Power BI)', 'Feature Engineering & Predictive Modeling', 'NumPy, Pandas & Scikit-learn']
      };

      // Extract topics dynamically from activeText if available
      let topics = [];
      if (activeText && activeText.trim()) {
        const rawLines = activeText.split('\n').map(l => l.trim()).filter(Boolean);
        const headerMatches = rawLines.filter(l => 
          /^(Unit|Module|Chapter|Section|Topic)\s*[\d\-IVXLCDM]+[:\.\-]/i.test(l) ||
          /^Unit\s+\d+/i.test(l) ||
          /^Module\s+\d+/i.test(l)
        );

        if (headerMatches.length >= 2) {
          topics = headerMatches.map(h => h.replace(/^(Unit|Module|Chapter|Section|Topic)\s*[\d\-IVXLCDM]+[:\.\-]\s*/i, '').trim());
        }
      }

      if (topics.length === 0) {
        topics = subjectTopicsMap[activeSubject] || subjectTopicsMap[subject] || subjectTopicsMap['DS-301'];
      }

      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

      const milestones = topics.map((t, i) => ({
        id: i + 1,
        title: `Milestone ${i + 1}: ${t}`,
        weeks: `Week ${i + 1}${numWeeks > topics.length ? `-${Math.ceil((i + 1) * numWeeks / topics.length)}` : ''}`,
        description: `${goalLabel2} focus on ${t} with theory, practicals, and assessments.`,
        topics: [t, 'Practice Problems & Code Exercises', 'Revision & Self-Assessment Quiz'],
        difficulty: i === 0 ? 'Easy' : i < 3 ? 'Medium' : 'Hard'
      }));

      const weeks = Array.from({ length: numWeeks }, (_, wi) => ({
        weekNumber: wi + 1,
        theme: topics[wi % topics.length],
        revisionCheckpoint: `Complete Week ${wi + 1} revision quiz and review notes.`,
        schedule: days.slice(0, 5).map((day, di) => ({
          day,
          topic: `${topics[wi % topics.length]} — Session ${di + 1}`,
          timeCommitment: `${dailyHours} hours`,
          tasks: [
            `Study ${topics[wi % topics.length]} theory (${dailyHours}h)`,
            'Solve 2-3 practice problems',
            di === 4 ? 'Weekly revision and mock quiz' : 'Review notes and flashcards'
          ]
        }))
      }));

      const fallbackPlan = {
        roadmap: {
          title: `${subject} — ${goalLabel2} Plan`,
          description: `A ${numWeeks}-week study plan covering all key topics of ${subject} with ${dailyHours}h/day commitment for ${goalLabel2}.`,
          milestones
        },
        timetable: {
          duration: `${numWeeks} Weeks`,
          weeks
        }
      };

      setGeneratedPlan(fallbackPlan);
      setGenerationProgress(100);
      setGenerationStatus('Study plan generated!');
      setCompletedTasks({});
      dispatch(EVENTS.SYLLABUS_UPLOADED, {
        subject,
        modules: milestones.map(m => ({ title: m.title, topics: m.topics || [] })),
        weeklyPlan: weeks.map(w => ({ week: w.weekNumber, title: w.theme, desc: w.revisionCheckpoint || '' }))
      }, 'StudyPlanner');

      setTimeout(() => {
        setIsGenerating(false);
        setActiveTab('roadmap');
      }, 600);
    }
  };

  // Toggle complete item in the tracker
  const toggleTaskCompletion = (key) => {
    setCompletedTasks(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Calculate Progress percentage
  const getTrackerProgress = () => {
    if (!generatedPlan || !generatedPlan.timetable) return 0;
    
    let totalItems = 0;
    let completedCount = 0;

    generatedPlan.timetable.weeks.forEach(w => {
      w.schedule.forEach(s => {
        const key = `week-${w.weekNumber}-day-${s.day}`;
        totalItems++;
        if (completedTasks[key]) {
          completedCount++;
        }
      });
    });

    if (totalItems === 0) return 0;
    return Math.round((completedCount / totalItems) * 100);
  };

  const getDifficultyColor = (diff) => {
    switch (diff?.toLowerCase()) {
      case 'easy': return 'var(--success-color)';
      case 'medium': return 'var(--warning-color)';
      case 'hard': return 'var(--danger-color)';
      default: return 'var(--primary-color)';
    }
  };

  const activeSubjectName = subject === 'CS-301' ? 'Data Structures and Algorithms' : 'Introduction to Data Science';

  const menuItems = [
    { id: 'config', label: 'Configure Plan', icon: Sparkles },
    { id: 'roadmap', label: 'Learning Roadmap', icon: TrendingUp },
    { id: 'timetable', label: 'Weekly Schedule', icon: Calendar },
    { id: 'tracker', label: 'Interactive Tracker', icon: ClipboardList },
  ];

  const handleMenuClick = (item) => {
    if (item.id === 'back') {
      onBackToDashboard();
    } else if (item.action) {
      item.action();
    } else {
      setActiveTab(item.id);
    }
  };

  // Print view
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="classroom-assistant-layout">
      {/* Sidebar Navigation */}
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
          <div className="badge-avatar">S</div>
          {!sidebarCollapsed && (
            <div className="badge-details animate-fade">
              <span className="badge-name">{teacherName}</span>
              <span className="badge-status">Planner Mode</span>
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
                className={`sidebar-nav-item ${isTabActive ? 'active' : ''} ${item.id === 'logout' ? 'logout-item' : ''}`}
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
        <header className="workspace-header animate-slide" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div className="workspace-title-row">
              <h1>AI Personalized Study Planner</h1>
              {generatedPlan && (
                <div className="active-syllabus-tag animate-fade" style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)', color: '#4f46e5', borderColor: '#c7d2fe' }}>
                  <span className="dot" style={{ backgroundColor: '#4f46e5' }}></span>
                  <span>Active Plan: {generatedPlan.roadmap.title || activeSubjectName} ({timeLimit === 'custom' ? customTimeLimit : timeLimit} Weeks)</span>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              {generatedPlan && activeTab !== 'config' && (
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  onClick={handlePrint}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Printer size={14} />
                  <span>Print Plan</span>
                </button>
              )}
            </div>
          </div>

          {/* Header Navigation Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 16px',
                    borderRadius: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: '1px solid',
                    transition: 'all 0.2s ease',
                    background: isActive ? '#7c3aed' : '#ffffff',
                    color: isActive ? '#ffffff' : '#475569',
                    borderColor: isActive ? '#7c3aed' : '#e2e8f0',
                    boxShadow: isActive ? '0 2px 8px rgba(124, 58, 237, 0.25)' : '0 1px 2px rgba(0,0,0,0.05)'
                  }}
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        <div className="workspace-content-body">
          {/* CONFIGURATION AND INPUT TAB */}
          {activeTab === 'config' && (
            <div className="tab-pane animate-fade">
              <div style={{
                background: 'linear-gradient(135deg, #eff6ff 0%, #e0f2fe 100%)',
                border: '1px solid #bfdbfe',
                borderLeft: '4px solid #2563eb',
                borderRadius: '14px',
                padding: '20px 24px',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}>
                <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(37,99,235,0.3)' }}>
                  <Sparkles size={22} color="#fff" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#dbeafe', color: '#1d4ed8', padding: '2px 10px', borderRadius: '10px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '6px' }}>📅 PERSONALIZED AI PLANNER</div>
                  <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#1e3a8a', margin: '0 0 2px 0' }}>Plan Configuration</h2>
                  <p style={{ color: '#3b82f6', fontSize: '12px', margin: 0 }}>Upload a course syllabus or type topics, configure constraints, and generate a customized roadmap and weekly study timetable.</p>
                </div>
              </div>

              <div className="upload-container-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
                
                {/* Inputs Card */}
                <div className="upload-card">
                  <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BookMarked size={18} className="text-primary" />
                    Syllabus Details
                  </h3>

                  <div className="tab-navigation" style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '20px' }}>
                    <button
                      type="button"
                      onClick={() => setInputMethod('upload')}
                      style={{
                        padding: '10px 16px',
                        border: 'none',
                        background: 'none',
                        borderBottom: inputMethod === 'upload' ? '2px solid var(--primary-color)' : 'none',
                        color: inputMethod === 'upload' ? 'var(--primary-color)' : 'var(--text-muted)',
                        fontWeight: '500',
                        cursor: 'pointer'
                      }}
                    >
                      File Upload (PDF / Image)
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputMethod('manual')}
                      style={{
                        padding: '10px 16px',
                        border: 'none',
                        background: 'none',
                        borderBottom: inputMethod === 'manual' ? '2px solid var(--primary-color)' : 'none',
                        color: inputMethod === 'manual' ? 'var(--primary-color)' : 'var(--text-muted)',
                        fontWeight: '500',
                        cursor: 'pointer'
                      }}
                    >
                      Type Syllabus Text
                    </button>
                  </div>

                  {inputMethod === 'upload' ? (
                    <div style={{ marginBottom: '20px' }}>
                      <div className="form-group">
                        <label className="form-label">Syllabus PDF or Image File</label>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          accept="application/pdf, image/*"
                          style={{ display: 'none' }}
                          disabled={isProcessingFile}
                        />

                        <div 
                          className="file-dropzone" 
                          onClick={!isProcessingFile ? triggerFileInput : null}
                          style={{
                            border: '2px dashed var(--border-color)',
                            borderRadius: 'var(--radius-md)',
                            padding: '30px 20px',
                            textAlign: 'center',
                            cursor: isProcessingFile ? 'not-allowed' : 'pointer',
                            backgroundColor: selectedFile ? 'var(--primary-light)' : 'transparent',
                            borderColor: selectedFile ? 'var(--primary-border)' : 'var(--border-color)',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          {selectedFile ? (
                            <div>
                              <FileText size={42} className="text-primary animate-pulse" style={{ margin: '0 auto 12px' }} />
                              <h4 style={{ fontSize: '14px', marginBottom: '4px' }}>{selectedFile.name}</h4>
                              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • {selectedFile.type.split('/')[1].toUpperCase()}
                              </p>
                              <button 
                                type="button" 
                                className="btn btn-outline" 
                                style={{ marginTop: '12px', padding: '4px 12px', fontSize: '12px' }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedFile(null);
                                }}
                              >
                                Remove File
                              </button>
                            </div>
                          ) : (
                            <div>
                              <Upload size={42} style={{ color: 'var(--text-light)', margin: '0 auto 12px' }} />
                              <h4>Drag & drop syllabus document or click to browse</h4>
                              <p style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '4px' }}>
                                Supports PDF, PNG, JPG, or JPEG files
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {selectedFile && selectedFile.type.startsWith('image/') && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                          <input 
                            type="checkbox" 
                            id="ocr-toggle" 
                            checked={ocrEnabled}
                            onChange={(e) => setOcrEnabled(e.target.checked)}
                            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                          />
                          <label htmlFor="ocr-toggle" className="form-label" style={{ margin: 0, cursor: 'pointer' }}>
                            Use Tesseract OCR Engine to extract text from screenshot
                          </label>
                        </div>
                      )}

                      {selectedFile && !isProcessingFile && (
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ width: '100%' }}
                          onClick={processSyllabusFile}
                        >
                          Parse Syllabus File
                        </button>
                      )}

                      {isProcessingFile && (
                        <div className="progress-container animate-fade" style={{ marginTop: '16px', padding: '12px', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}>
                            <span style={{ fontWeight: '500' }}>{fileStatusText}</span>
                            <span style={{ color: 'var(--text-muted)' }}>{fileProgress}%</span>
                          </div>
                          <div className="progress-bar-bg" style={{ height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                            <div className="progress-bar-fill" style={{ width: `${fileProgress}%`, height: '100%', backgroundColor: 'var(--primary-color)', transition: 'width 0.2s ease-in-out' }}></div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="form-group">
                      <label className="form-label" htmlFor="syllabus-textarea">Syllabus Curriculum Text</label>
                      <textarea
                        id="syllabus-textarea"
                        className="form-control"
                        rows={10}
                        placeholder="Paste syllabus modules, chapters, or detailed topics here..."
                        value={syllabusText}
                        onChange={(e) => setSyllabusText(e.target.value)}
                        style={{ fontFamily: 'monospace', fontSize: '13px', resize: 'vertical' }}
                      />
                    </div>
                  )}

                  {/* Preloaded Syllabus Helpers */}
                  <div className="quick-syllabus-samples" style={{ marginTop: '12px', padding: '12px', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px dotted var(--border-color)' }}>
                    <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
                      ⚡ Quick Test Templates:
                    </span>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '4px 10px', fontSize: '11px', flex: 1 }}
                        onClick={() => loadSampleSyllabus('ds')}
                      >
                        Data Structures (Text)
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '4px 10px', fontSize: '11px', flex: 1 }}
                        onClick={() => loadSampleSyllabus('data-science')}
                      >
                        Data Science (Text)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Parameters Card */}
                <div className="upload-card">
                  <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Target size={18} className="text-primary" />
                    Study Constraints
                  </h3>

                  <form onSubmit={handleGenerateStudyPlan}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="time-limit-select">Time Limit / Duration</label>
                      <select
                        id="time-limit-select"
                        className="form-control"
                        value={timeLimit}
                        onChange={(e) => setTimeLimit(e.target.value)}
                        required
                      >
                        <option value="2">2 Weeks (Crash Course)</option>
                        <option value="4">4 Weeks (Intensive)</option>
                        <option value="8">8 Weeks (Standard Term)</option>
                        <option value="12">12 Weeks (Extended)</option>
                        <option value="16">16 Weeks (Full Semester)</option>
                        <option value="custom">Custom Duration...</option>
                      </select>
                    </div>

                    {timeLimit === 'custom' && (
                      <div className="form-group animate-fade">
                        <label className="form-label" htmlFor="custom-time-input">Weeks Target (number)</label>
                        <input
                          id="custom-time-input"
                          type="number"
                          min="1"
                          max="24"
                          className="form-control"
                          placeholder="e.g., 6"
                          value={customTimeLimit}
                          onChange={(e) => setCustomTimeLimit(e.target.value)}
                          required
                        />
                      </div>
                    )}

                    <div className="form-group">
                      <label className="form-label" htmlFor="daily-hours-select">Daily Time Commitment</label>
                      <select
                        id="daily-hours-select"
                        className="form-control"
                        value={dailyHours}
                        onChange={(e) => setDailyHours(e.target.value)}
                        required
                      >
                        <option value="1">1 Hour per day</option>
                        <option value="2">2 Hours per day</option>
                        <option value="3">3 Hours per day</option>
                        <option value="4">4 Hours per day</option>
                        <option value="6">6 Hours per day</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="study-goal-select">Study Focus Strategy</label>
                      <select
                        id="study-goal-select"
                        className="form-control"
                        value={studyGoal}
                        onChange={(e) => setStudyGoal(e.target.value)}
                        required
                      >
                        <option value="mastery">Deep Conceptual Mastery (Detailed study, coding, quizzes)</option>
                        <option value="exam">Targeted Exam Review (Focus on question types & fast tracking)</option>
                        <option value="quick-review">Quick Refresher (Skimming definitions and recap checks)</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary"
                      style={{ width: '100%', marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                      disabled={isGenerating || !syllabusText.trim()}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Generating Study Tracker...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} />
                          <span>Generate Personalized Study Plan</span>
                        </>
                      )}
                    </button>
                  </form>

                  {isGenerating && (
                    <div className="progress-container animate-fade" style={{ marginTop: '20px', padding: '12px', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}>
                        <span style={{ fontWeight: '500', color: 'var(--primary-color)' }}>{generationStatus}</span>
                        <span style={{ fontWeight: 'bold', color: 'var(--primary-color)' }}>{generationProgress}%</span>
                      </div>
                      <div className="progress-bar-bg" style={{ height: '8px', backgroundColor: 'rgba(37, 99, 235, 0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div className="progress-bar-fill" style={{ width: `${generationProgress}%`, height: '100%', backgroundColor: 'var(--primary-color)', transition: 'width 0.4s ease' }}></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ROADMAP TAB — empty state if no plan */}
          {activeTab === 'roadmap' && !generatedPlan && (
            <div className="tab-pane animate-fade" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '420px' }}>
              <div style={{
                maxWidth: '480px',
                width: '100%',
                background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
                border: '1px solid #bfdbfe',
                borderRadius: '20px',
                padding: '36px 32px',
                textAlign: 'center',
                boxShadow: '0 4px 24px rgba(37,99,235,0.10)'
              }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '18px',
                  background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 20px auto',
                  boxShadow: '0 8px 20px rgba(37,99,235,0.25)'
                }}>
                  <Sparkles size={28} color="#fff" />
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#dbeafe', color: '#1d4ed8', padding: '3px 10px', borderRadius: '12px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '14px' }}>
                  🔒 SYLLABUS REQUIRED
                </div>
                <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#1e3a8a', margin: '0 0 10px 0' }}>
                  Upload Syllabus to Unlock
                </h3>
                <p style={{ fontSize: '13px', color: '#1d4ed8', lineHeight: '1.7', margin: '0 0 24px 0' }}>
                  The <strong>Learning Roadmap Generator</strong> needs a course syllabus to extract module information, map keywords, and generate contextually accurate curriculum materials.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px', textAlign: 'left' }}>
                  {[
                    'Select your subject & semester',
                    'Upload a PDF or image syllabus',
                    'AI extracts modules & unlocks all generators'
                  ].map((step, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: '#1e40af' }}>
                      <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#bfdbfe', color: '#1d4ed8', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '11px', flexShrink: 0 }}>{i + 1}</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setActiveTab('config')} style={{ width: '100%', justifyContent: 'center', gap: '8px', fontWeight: 700, fontSize: '14px', padding: '11px 20px', borderRadius: '10px', background: '#2563eb' }}>
                  <ArrowLeft size={16} />
                  <span>Go to Syllabus Upload</span>
                </button>
              </div>
            </div>
          )}

          {/* ROADMAP TAB — with plan */}
          {activeTab === 'roadmap' && generatedPlan && (
            <div className="tab-pane animate-fade">
              <div style={{
                background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
                border: '1px solid #ddd6fe',
                borderLeft: '4px solid #7c3aed',
                borderRadius: '14px',
                padding: '20px 24px',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(124,58,237,0.3)' }}>
                    <TrendingUp size={22} color="#fff" />
                  </div>
                  <div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#ede9fe', color: '#6d28d9', padding: '2px 10px', borderRadius: '10px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '6px' }}>📈 STUDY ROADMAP</div>
                    <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#4c1d95', margin: '0 0 2px 0' }}>Course Study Roadmap</h2>
                    <p style={{ color: '#7c3aed', fontSize: '12px', margin: 0 }}>{generatedPlan.roadmap.description}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setActiveTab('timetable')}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}
                >
                  <span>View Weekly Timetable</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* Timeline Container */}
              <div className="roadmap-timeline" style={{ position: 'relative', padding: '20px 0', marginTop: '20px' }}>
                {/* Vertical Center Line */}
                <div style={{
                  position: 'absolute',
                  left: '32px',
                  top: '0',
                  bottom: '0',
                  width: '3px',
                  backgroundColor: 'var(--border-color)',
                  zIndex: 0
                }}></div>

                {generatedPlan.roadmap.milestones.map((milestone, idx) => (
                  <div 
                    key={milestone.id || idx} 
                    className="timeline-item animate-fade" 
                    style={{
                      position: 'relative',
                      display: 'flex',
                      gap: '24px',
                      marginBottom: '32px',
                      zIndex: 1
                    }}
                  >
                    {/* Circle Node */}
                    <div style={{
                      width: '68px',
                      height: '68px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--card-bg)',
                      border: '4px solid var(--primary-color)',
                      boxShadow: 'var(--shadow-md)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      color: 'var(--primary-color)',
                      flexShrink: 0
                    }}>
                      <span>M-{idx + 1}</span>
                      <span style={{ fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-light)' }}>{milestone.weeks}</span>
                    </div>

                    {/* Milestone Card */}
                    <div className="upload-card" style={{ flex: 1, margin: 0, padding: '20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <h3 style={{ fontSize: '16px' }}>{milestone.title}</h3>
                        <span 
                          style={{ 
                            fontSize: '10px', 
                            fontWeight: 'bold', 
                            color: 'white', 
                            backgroundColor: getDifficultyColor(milestone.difficulty), 
                            padding: '3px 8px', 
                            borderRadius: '12px',
                            textTransform: 'uppercase'
                          }}
                        >
                          {milestone.difficulty} Difficulty
                        </span>
                      </div>
                      
                      <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '12px' }}>
                        {milestone.description}
                      </p>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {milestone.topics.map((t, tIdx) => (
                          <span 
                            key={tIdx} 
                            style={{ 
                              fontSize: '11px', 
                              backgroundColor: 'var(--primary-light)', 
                              color: 'var(--primary-color)', 
                              border: '1px solid var(--primary-border)',
                              padding: '2px 8px', 
                              borderRadius: '4px' 
                            }}
                          >
                            • {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WEEKLY TIMETABLE TAB — empty state */}
          {activeTab === 'timetable' && !generatedPlan && (
            <div className="tab-pane animate-fade" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '420px' }}>
              <div style={{
                maxWidth: '480px',
                width: '100%',
                background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
                border: '1px solid #bfdbfe',
                borderRadius: '20px',
                padding: '36px 32px',
                textAlign: 'center',
                boxShadow: '0 4px 24px rgba(37,99,235,0.10)'
              }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '18px',
                  background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 20px auto',
                  boxShadow: '0 8px 20px rgba(37,99,235,0.25)'
                }}>
                  <Sparkles size={28} color="#fff" />
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#dbeafe', color: '#1d4ed8', padding: '3px 10px', borderRadius: '12px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '14px' }}>
                  🔒 SYLLABUS REQUIRED
                </div>
                <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#1e3a8a', margin: '0 0 10px 0' }}>
                  Upload Syllabus to Unlock
                </h3>
                <p style={{ fontSize: '13px', color: '#1d4ed8', lineHeight: '1.7', margin: '0 0 24px 0' }}>
                  The <strong>Weekly Schedule Generator</strong> needs a course syllabus to extract module information, map keywords, and generate contextually accurate curriculum materials.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px', textAlign: 'left' }}>
                  {[
                    'Select your subject & semester',
                    'Upload a PDF or image syllabus',
                    'AI extracts modules & unlocks all generators'
                  ].map((step, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: '#1e40af' }}>
                      <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#bfdbfe', color: '#1d4ed8', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '11px', flexShrink: 0 }}>{i + 1}</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setActiveTab('config')} style={{ width: '100%', justifyContent: 'center', gap: '8px', fontWeight: 700, fontSize: '14px', padding: '11px 20px', borderRadius: '10px', background: '#2563eb' }}>
                  <ArrowLeft size={16} />
                  <span>Go to Syllabus Upload</span>
                </button>
              </div>
            </div>
          )}

          {/* WEEKLY TIMETABLE TAB — with plan */}
          {activeTab === 'timetable' && generatedPlan && (
            <div className="tab-pane animate-fade">
              <div style={{
                background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
                border: '1px solid #bbf7d0',
                borderLeft: '4px solid #16a34a',
                borderRadius: '14px',
                padding: '20px 24px',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'linear-gradient(135deg,#16a34a,#15803d)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(22,163,74,0.3)' }}>
                    <Calendar size={22} color="#fff" />
                  </div>
                  <div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#dcfce7', color: '#15803d', padding: '2px 10px', borderRadius: '10px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '6px' }}>🗓️ WEEKLY SCHEDULE</div>
                    <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#14532d', margin: '0 0 2px 0' }}>Structured Weekly Timetable</h2>
                    <p style={{ color: '#16a34a', fontSize: '12px', margin: 0 }}>Daily breakdown calculated for a target duration of {timeLimit === 'custom' ? customTimeLimit : timeLimit} weeks at {dailyHours} hours/day.</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActiveTab('tracker')}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}
                >
                  <span>Go to Interactive Tracker</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* Weeks Navigation Accordion */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '24px' }}>
                {generatedPlan.timetable.weeks.map((week) => (
                  <div 
                    key={week.weekNumber} 
                    className="upload-card" 
                    style={{ margin: 0, padding: '24px' }}
                  >
                    <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h3 style={{ color: 'var(--primary-color)' }}>Week {week.weekNumber}: {week.theme}</h3>
                      </div>
                      <span style={{ fontSize: '12px', color: 'var(--text-light)', fontWeight: 'bold' }}>WEEKLY FOCUS</span>
                    </div>

                    {/* Schedule Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                      {week.schedule.map((dayItem, dIdx) => (
                        <div 
                          key={dIdx} 
                          style={{ 
                            border: '1px solid var(--border-color)', 
                            borderRadius: 'var(--radius-md)', 
                            padding: '14px', 
                            backgroundColor: '#f8fafc',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            height: '100%'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                              <span style={{ fontWeight: 'bold', fontSize: '13px', color: 'var(--text-main)', textTransform: 'uppercase' }}>{dayItem.day}</span>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-muted)', backgroundColor: '#e2e8f0', padding: '2px 6px', borderRadius: '4px' }}>
                                <Clock size={10} />
                                {dayItem.timeCommitment}
                              </span>
                            </div>
                            <h4 style={{ fontSize: '13px', fontWeight: '600', marginBottom: '10px' }}>{dayItem.topic}</h4>
                            <ul style={{ paddingLeft: '16px', fontSize: '12px', color: 'var(--text-muted)' }}>
                              {dayItem.tasks.map((task, tIdx) => (
                                <li key={tIdx} style={{ marginBottom: '4px' }}>{task}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Revision Checkpoint */}
                    <div style={{ backgroundColor: 'var(--primary-light)', border: '1px solid var(--primary-border)', padding: '14px 18px', borderRadius: 'var(--radius-md)', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                      <CheckCircle2 size={18} className="text-primary" style={{ marginTop: '2px', flexShrink: 0 }} />
                      <div>
                        <strong style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--primary-color)', display: 'block', marginBottom: '2px' }}>End-of-Week Revision Goal</strong>
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{week.revisionCheckpoint}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INTERACTIVE TRACKER TAB — empty state */}
          {activeTab === 'tracker' && !generatedPlan && (
            <div className="tab-pane animate-fade" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '420px' }}>
              <div style={{
                maxWidth: '480px',
                width: '100%',
                background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
                border: '1px solid #bfdbfe',
                borderRadius: '20px',
                padding: '36px 32px',
                textAlign: 'center',
                boxShadow: '0 4px 24px rgba(37,99,235,0.10)'
              }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '18px',
                  background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 20px auto',
                  boxShadow: '0 8px 20px rgba(37,99,235,0.25)'
                }}>
                  <Sparkles size={28} color="#fff" />
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#dbeafe', color: '#1d4ed8', padding: '3px 10px', borderRadius: '12px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '14px' }}>
                  🔒 SYLLABUS REQUIRED
                </div>
                <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#1e3a8a', margin: '0 0 10px 0' }}>
                  Upload Syllabus to Unlock
                </h3>
                <p style={{ fontSize: '13px', color: '#1d4ed8', lineHeight: '1.7', margin: '0 0 24px 0' }}>
                  The <strong>Interactive Study Tracker</strong> needs a course syllabus to extract module information, map keywords, and generate contextually accurate curriculum materials.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px', textAlign: 'left' }}>
                  {[
                    'Select your subject & semester',
                    'Upload a PDF or image syllabus',
                    'AI extracts modules & unlocks all generators'
                  ].map((step, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: '#1e40af' }}>
                      <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#bfdbfe', color: '#1d4ed8', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '11px', flexShrink: 0 }}>{i + 1}</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setActiveTab('config')} style={{ width: '100%', justifyContent: 'center', gap: '8px', fontWeight: 700, fontSize: '14px', padding: '11px 20px', borderRadius: '10px', background: '#2563eb' }}>
                  <ArrowLeft size={16} />
                  <span>Go to Syllabus Upload</span>
                </button>
              </div>
            </div>
          )}

          {/* INTERACTIVE TRACKER TAB — with plan */}
          {activeTab === 'tracker' && generatedPlan && (
            <div className="tab-pane animate-fade">
              <div style={{
                background: 'linear-gradient(135deg, #fefce8 0%, #fef9c3 100%)',
                border: '1px solid #fde68a',
                borderLeft: '4px solid #d97706',
                borderRadius: '14px',
                padding: '20px 24px',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}>
                <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'linear-gradient(135deg,#d97706,#b45309)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(217,119,6,0.3)' }}>
                  <ClipboardList size={22} color="#fff" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#fef3c7', color: '#92400e', padding: '2px 10px', borderRadius: '10px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '6px' }}>📊 PROGRESS TRACKER</div>
                  <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#78350f', margin: '0 0 2px 0' }}>Interactive Study Tracker</h2>
                  <p style={{ color: '#d97706', fontSize: '12px', margin: 0 }}>Track your schedule milestones dynamically. Complete days to increase your course completion rating.</p>
                </div>
              </div>

              {/* Progress Summary Card */}
              <div className="upload-card" style={{ display: 'flex', gap: '30px', alignItems: 'center', background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)', color: 'white', margin: '20px 0 32px' }}>
                <div style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '6px solid rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                  fontWeight: 'bold',
                  flexShrink: 0
                }}>
                  {getTrackerProgress()}%
                </div>
                <div>
                  <h3 style={{ color: 'white', fontSize: '20px', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Flame size={20} className="animate-pulse" style={{ color: '#fbbf24' }} />
                    My Progress Tracker
                  </h3>
                  <p style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px', maxWidth: '500px' }}>
                    Each time you complete all study tasks for a scheduled day, mark it checked. Aim to stay consistent and achieve 100% mastery!
                  </p>
                  <div style={{ display: 'flex', gap: '16px', marginTop: '12px', fontSize: '12px' }}>
                    <span>Target duration: <strong>{timeLimit === 'custom' ? customTimeLimit : timeLimit} Weeks</strong></span>
                    <span>Daily load: <strong>{dailyHours} Hours/day</strong></span>
                  </div>
                </div>
              </div>

              {/* Tracker Completion Checklist */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {generatedPlan.timetable.weeks.map((week) => (
                  <div 
                    key={week.weekNumber} 
                    style={{ 
                      backgroundColor: 'var(--card-bg)', 
                      borderRadius: 'var(--radius-md)', 
                      border: '1px solid var(--border-color)',
                      boxShadow: 'var(--shadow-sm)',
                      overflow: 'hidden'
                    }}
                  >
                    <div style={{ backgroundColor: '#f8fafc', padding: '12px 18px', borderBottom: '1px solid var(--border-color)', fontWeight: '600', fontSize: '14px', color: 'var(--text-main)' }}>
                      Week {week.weekNumber} Tracker: {week.theme}
                    </div>

                    <div style={{ padding: '12px 18px' }}>
                      {week.schedule.map((dayItem, dIdx) => {
                        const key = `week-${week.weekNumber}-day-${dayItem.day}`;
                        const isDone = !!completedTasks[key];

                        return (
                          <div 
                            key={dIdx} 
                            style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'space-between',
                              padding: '12px 0',
                              borderBottom: dIdx === week.schedule.length - 1 ? 'none' : '1px solid #f1f5f9'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
                              <button
                                type="button"
                                onClick={() => toggleTaskCompletion(key)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  cursor: 'pointer',
                                  color: isDone ? 'var(--success-color)' : 'var(--text-light)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  transition: 'color 0.2s'
                                }}
                              >
                                <CheckSquare size={20} style={{ fill: isDone ? 'rgba(16, 185, 129, 0.1)' : 'none' }} />
                              </button>
                              <div>
                                <span style={{ 
                                  fontWeight: 'bold', 
                                  fontSize: '11px', 
                                  color: isDone ? 'var(--success-color)' : 'var(--text-light)',
                                  textTransform: 'uppercase',
                                  textDecoration: isDone ? 'line-through' : 'none'
                                }}>
                                  {dayItem.day}
                                </span>
                                <h4 style={{ 
                                  fontSize: '13px', 
                                  color: isDone ? 'var(--text-muted)' : 'var(--text-main)', 
                                  textDecoration: isDone ? 'line-through' : 'none',
                                  marginTop: '2px'
                                }}>
                                  {dayItem.topic}
                                </h4>
                              </div>
                            </div>
                            
                            <div style={{ display: 'flex', gap: '6px' }}>
                              {dayItem.tasks.map((task, idx) => (
                                <span 
                                  key={idx}
                                  style={{
                                    fontSize: '10px',
                                    color: 'var(--text-muted)',
                                    backgroundColor: '#f1f5f9',
                                    padding: '2px 8px',
                                    borderRadius: '4px'
                                  }}
                                >
                                  {task}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Reset Section */}
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '32px' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    if (window.confirm("Are you sure you want to discard this study plan and start over?")) {
                      setGeneratedPlan(null);
                      setActiveTab('config');
                    }
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger-color)', borderColor: 'var(--danger-light)' }}
                >
                  <RefreshCw size={14} />
                  <span>Reset & Create New Plan</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
