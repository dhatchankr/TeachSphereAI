import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  CalendarDays, 
  Presentation, 
  FileEdit, 
  HelpCircle, 
  BookOpen, 
  Download, 
  Copy, 
  Check, 
  Play, 
  RefreshCw,
  ArrowLeft,
  Eye
} from 'lucide-react';

// Subject module mapping config
export const SUBJECT_MODULES = {
  'CS-301': [
    { value: 'Module 1', label: 'Module 1: Linear Data Structures (Stack, Queues)' },
    { value: 'Module 2', label: 'Module 2: Linked Lists & Pointers Manipulation' },
    { value: 'Module 3', label: 'Module 3: Non-Linear Structures (Trees, Graphs)' },
    { value: 'Module 4', label: 'Module 4: Sorting & Hashing Tables' },
    { value: 'Module 5', label: 'Module 5: Dynamic Programming Concepts' }
  ],
  'CS-414': [
    { value: 'Module 1', label: 'Module 1: AI Search Algorithms (BFS, DFS, A*)' },
    { value: 'Module 2', label: 'Module 2: Machine Learning Classifiers & Regression' },
    { value: 'Module 3', label: 'Module 3: Neural Networks & Deep Learning Models' },
    { value: 'Module 4', label: 'Module 4: Large Language Models (LLMs) & Transformers' },
    { value: 'Module 5', label: 'Module 5: Reinforcement Learning & AI Ethics' }
  ],
  'DS-301': [
    { value: 'Module 1', label: 'Module 1: Introduction to Data Science & Data Acquisition' },
    { value: 'Module 2', label: 'Module 2: Statistical Concepts for Data Science' },
    { value: 'Module 3', label: 'Module 3: Data Visualization (Tableau & Power BI)' },
    { value: 'Module 4', label: 'Module 4: Data Exploration & Feature Engineering' },
    { value: 'Module 5', label: 'Module 5: Tools for Data Science (Excel, NumPy, Pandas)' }
  ]
};

export const getModuleOptions = (subjectCode) => {
  return SUBJECT_MODULES[subjectCode] || SUBJECT_MODULES['CS-301'] || [];
};

// Common component for when syllabus is not uploaded
function SyllabusWarning({ onGoToUpload, generatorName }) {
  return (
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
          The <strong>{generatorName}</strong> needs a course syllabus to extract module information, map keywords, and generate contextually accurate curriculum materials.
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
        <button type="button" className="btn btn-primary" onClick={onGoToUpload} style={{ width: '100%', justifyContent: 'center', gap: '8px', fontWeight: 700, fontSize: '14px', padding: '11px 20px', borderRadius: '10px' }}>
          <ArrowLeft size={16} />
          <span>Go to Syllabus Upload</span>
        </button>
      </div>
    </div>
  );
}

// Custom hook to handle live Grok queries with mock templates backup
function useAIGenerator(type, onAddDownload, defaultFilename) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logText, setLogText] = useState('');
  const [outputGenerated, setOutputGenerated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');

  const generateContent = async (prompt, systemPrompt, fallbackContent, logs, completionDelay = 2500) => {
    setIsGenerating(true);
    setProgress(15);
    setLogText('Initializing AI connection...');
    setOutputGenerated(false);
    setGeneratedContent('');

    // Start a log updates simulation for realistic UI feel
    let logIndex = 0;
    const logInterval = setInterval(() => {
      if (logIndex < logs.length) {
        setLogText(logs[logIndex].text);
        setProgress(logs[logIndex].progress);
        logIndex++;
      }
    }, completionDelay / logs.length);

    try {
      const response = await fetch('/api/grok/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile', // Groq flagship model
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ],
          temperature: 0.4,
          max_tokens: 4096
        })
      });

      if (!response.ok) {
        throw new Error(`Grok HTTP status: ${response.status}`);
      }

      const data = await response.json();
      let content = data.choices[0].message.content;

      // Clean markdown code fence formatting if LLM includes it
      content = content.trim();
      if (content.startsWith('```')) {
        content = content.replace(/^```[a-zA-Z]*\n/, '').replace(/\n```$/, '');
      }

      clearInterval(logInterval);
      setProgress(100);
      setLogText('Content compiled successfully!');

      setTimeout(() => {
        setIsGenerating(false);
        setOutputGenerated(true);
        setGeneratedContent(content);
        const fileSizeKBs = (content.length / 1024).toFixed(1);
        onAddDownload(defaultFilename, type, `${fileSizeKBs} KB`);
      }, 500);

    } catch (error) {
      console.warn("Grok API call failed. Reverting to pre-loaded visual layout templates.", error);
      
      // Fallback pathway
      setTimeout(() => {
        clearInterval(logInterval);
        setIsGenerating(false);
        setOutputGenerated(true);
        setGeneratedContent(fallbackContent);
        onAddDownload(defaultFilename, type, '12 KB');
      }, completionDelay);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (filename, content = generatedContent) => {
    const element = document.createElement("a");
    const file = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return {
    isGenerating,
    progress,
    logText,
    outputGenerated,
    copied,
    generatedContent,
    generateContent,
    handleCopy,
    handleDownload
  };
}

/* ==========================================
   1. LESSON PLAN GENERATOR
   ========================================== */
export function LessonPlanGenerator({ syllabusData, onAddDownload, onGoToUpload }) {
  if (!syllabusData) {
    return <SyllabusWarning onGoToUpload={onGoToUpload} generatorName="Lesson Plan Generator" />;
  }

  const moduleOptions = syllabusData?.modules && syllabusData.modules.length > 0 
    ? syllabusData.modules 
    : getModuleOptions(syllabusData?.subject);
  const [module, setModule] = useState('Module 1');
  const [pedagogy, setPedagogy] = useState('obe');
  const [hours, setHours] = useState('4');

  useEffect(() => {
    if (moduleOptions.length > 0) {
      setModule(moduleOptions[0].value);
    }
  }, [syllabusData?.subject, moduleOptions]);

  const { isGenerating, progress, logText, outputGenerated, copied, generatedContent, generateContent, handleCopy, handleDownload } = 
    useAIGenerator('Lesson Plan', onAddDownload, `LessonPlan_${module.replace(' ', '')}.md`);

  const handleGenerate = (e) => {
    e.preventDefault();

    const frameworkName = 
      pedagogy === 'obe' ? 'Outcome-Based Education (OBE)' : 
      pedagogy === 'active' ? 'Active Learning' : 
      pedagogy === 'socratic' ? 'Socratic Inquiry' : 'Flipped Classroom';

    const systemPrompt = "You are an expert university professor and pedagogical planner. Generate a highly detailed lecture lesson plan in markdown format. Do not use surrounding ```markdown blocks.";
    
    const prompt = `Here is the course syllabus text:
"""
${syllabusData.syllabusText || "No custom syllabus uploaded."}
"""

Generate a lesson plan for the subject "${syllabusData.subjectFullName}" and module "${module}". The lesson plan should budget for "${hours}" hours and follow the "${frameworkName}" framework. List the lecture topics, learning objectives, detailed timings (e.g., Lecture 1 - 50m, Lecture 2 - 50m), teacher activities, student activities, and assessment diagnostic tools based on the modules/topics in the syllabus text above.`;

    // Dynamic builder for fallback text based on hours parameter
    let fallbackContent = `# Lesson Plan: ${syllabusData.subjectFullName}\n`;
    fallbackContent += `**Course Code**: ${syllabusData.subject} | **Selected Module**: ${module}\n`;
    fallbackContent += `**Semester**: ${syllabusData.semester} | **Structure**: ${frameworkName}\n`;
    fallbackContent += `**Delivery Budget**: ${hours} Hours\n\n`;
    fallbackContent += `---\n\n`;

    const numLectures = parseInt(hours) || 2;
    const topicsMap = {
      'CS-301': {
        'Module 1': [
          { name: 'Memory Layout & Continuous Arrays', objective: 'Explain array allocations and continuous pointer math.' },
          { name: 'Stack Operations & LIFO Principle', objective: 'Describe stack pointer push/pop and call-stack records.' },
          { name: 'Queue Operations & FIFO Principle', objective: 'Implement linear queues, front/rear indexes, and overflows.' },
          { name: 'Circular Queue Buffers', objective: 'Formulate modular index arithmetic to prevent memory gaps.' },
          { name: 'Deque & Double-Ended Structures', objective: 'Create dynamic bounds for dual insertion/deletion queue buffers.' }
        ],
        'Module 2': [
          { name: 'Single Linked List Traversal', objective: 'Trace pointers from head to tail node.' },
          { name: 'Double Linked List Traversals', objective: 'Manage backward/forward reference links cleanly.' },
          { name: 'Node Insertion Operations', objective: 'Update pointer addresses without breaking heap links.' },
          { name: 'Node Deletion & Heap Cleanup', objective: 'Free memory blocks to avoid memory leak conditions.' },
          { name: 'Circular Linked Lists', objective: 'Attach tail references directly to head pointers.' }
        ],
        'Module 3': [
          { name: 'Binary Tree Properties', objective: 'Define structural properties and tree traversals.' },
          { name: 'BST Traversal Algorithms', objective: 'Trace in-order, pre-order, and post-order processes.' },
          { name: 'Balanced Trees & AVL Balancing', objective: 'Implement single and double rotations.' },
          { name: 'Heap Structures & Heapify', objective: 'Explain max/min heap properties and priority queue usage.' }
        ]
      },
      'CS-414': {
        'Module 1': [
          { name: 'Uninformed Search Algorithms', objective: 'Trace BFS, DFS, and uniform cost searches on graph inputs.' },
          { name: 'Informed Heuristic Search & A* Search', objective: 'Formulate Euclidean/Manhattan distance functions for A* search pathing.' },
          { name: 'Adversarial Game Tree Search', objective: 'Implement Minimax evaluations and alpha-beta pruning bounds.' }
        ],
        'Module 2': [
          { name: 'Supervised Learning Regression Models', objective: 'Compute cost gradients for linear and multi-variable regression.' },
          { name: 'Supervised Classification & Logistic Regression', objective: 'Formulate sigmoid decision boundaries and confusion matrices.' }
        ],
        'Module 3': [
          { name: 'Introduction to Artificial Neural Networks', objective: 'Derive forward propagation calculations for node layer arrays.' },
          { name: 'Backpropagation & Training Optimizations', objective: 'Implement gradient descent, learning rate decay, and regularizations.' }
        ],
        'Module 4': [
          { name: 'Sequence Models & Attention Networks', objective: 'Trace RNN sequences, LSTM cell gates, and attention weights.' },
          { name: 'Transformers & Large Language Models (LLMs)', objective: 'Explain query-key-value scaling, self-attention, and LLM fine-tuning.' }
        ],
        'Module 5': [
          { name: 'Reinforcement Learning & Bellman Equations', objective: 'Define Q-learning state matrices, rewards, and discounted gains.' }
        ]
      },
      'DS-301': {
        'Module 1': [
          { name: 'Introduction to the Data Science Lifecycle', objective: 'Explain the interdisciplinary nature and key stages of data science projects.' },
          { name: 'Data Acquisition & API Access', objective: 'Demonstrate fetching data using standard HTTP REST APIs.' },
          { name: 'Web Scraping Foundations', objective: 'Extract and parse tabular data from raw HTML pages using selectors.' }
        ],
        'Module 2': [
          { name: 'Probability Distributions (Normal, Binomial, Poisson)', objective: 'Compare probability mass/density functions and compute cumulative probabilities.' },
          { name: 'Measures of Central Tendency & Dispersion', objective: 'Calculate mean, median, mode, variance, and standard deviation.' },
          { name: 'Hypothesis Testing & Confidence Intervals', objective: 'Perform t-tests, ANOVA, and Chi-square tests to validate data claims.' },
          { name: 'Correlation & Covariance Analysis', objective: 'Compute and interpret Pearson and Spearman correlation coefficients.' }
        ],
        'Module 3': [
          { name: 'Tableau Interface & Connecting Data', objective: 'Load and join local text/cloud files in the Tableau workspace.' },
          { name: 'Advanced Tableau Visualizations', objective: 'Build treemaps, bubble charts, box plots, and dual-axis graphs.' },
          { name: 'Power BI DAX Formulas & Interactive Dashboards', objective: 'Create computed columns, measures, and interactive cross-filtering reports.' }
        ],
        'Module 4': [
          { name: 'Data Pre-processing: Missing Values & Outliers', objective: 'Implement mean/median/mode imputations and isolate outliers using IQR bounds.' },
          { name: 'Exploratory Data Analysis (EDA) Techniques', objective: 'Construct correlation heatmaps, pairplots, and distribution histograms.' },
          { name: 'Feature Engineering: Encoding & Dimensionality Reduction', objective: 'Apply one-hot encoding, label encoding, and explain PCA principles.' }
        ],
        'Module 5': [
          { name: 'Excel Advanced Statistical Analysis', objective: 'Formulate pivot tables, VLOOKUP, INDEX-MATCH, and run descriptive statistics.' },
          { name: 'NumPy for Fast Array Manipulation', objective: 'Perform vector math, slicing, and matrix multiplication using NumPy arrays.' },
          { name: 'Pandas DataFrames for Data Cleaning', objective: 'Load datasets, filter records, group by aggregates, and merge data sources.' },
          { name: 'Data Visualization with Matplotlib & Seaborn', objective: 'Draw scatter, line, bar plots, and customized aesthetics.' }
        ]
      }
    };
    const defaultTopics = [
      { name: 'Overview & Structural Concepts', objective: 'Define abstract data models and complexity metrics.' },
      { name: 'Operations & Algorithmic Procedures', objective: 'Demonstrate traversal, searches, and validations.' },
      { name: 'Edge Case Verification', objective: 'Code bound checks, empty returns, and boundary asserts.' },
      { name: 'Performance Comparison & Tracing', objective: 'Derive space-time complexity equations.' }
    ];

    const subjectTopicsMap = topicsMap[syllabusData.subject] || topicsMap['CS-301'];
    const currentTopics = subjectTopicsMap[module] || defaultTopics;

    for (let i = 1; i <= numLectures; i++) {
      const topicObj = currentTopics[(i - 1) % currentTopics.length];
      fallbackContent += `### Lecture ${i}: ${topicObj.name} (50 Minutes)\n`;
      fallbackContent += `* **Objective**: ${topicObj.objective}\n`;
      fallbackContent += `* **Concepts Covered**: Standard algorithms, time complexity constraints, memory mapping.\n`;
      fallbackContent += `* **Pedagogical Actions**:\n`;
      fallbackContent += `  * *Teacher Activity* (20m): Interactive explanation of the theoretical principles.\n`;
      fallbackContent += `  * *Student Activity* (20m): Practice problems trace and trace evaluations.\n`;
      fallbackContent += `  * *AI Interaction* (10m): Visual complexity comparisons.\n`;
      fallbackContent += `* **Assessment**: Brief oral checkpoint questions.\n\n`;
    }

    const logs = [
      { progress: 20, text: 'Reading database for course curriculum...' },
      { progress: 45, text: 'Structuring OBE pedagogical timelines...' },
      { progress: 75, text: 'Querying Grok for interactive exercises...' },
      { progress: 95, text: 'Formatting markdown files...' }
    ];

    generateContent(prompt, systemPrompt, fallbackContent, logs, 3500);
  };

  return (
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
          <CalendarDays size={22} color="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#dbeafe', color: '#1d4ed8', padding: '2px 10px', borderRadius: '10px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '6px' }}>⚡ AI CURRICULUM ENGINE</div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#1e3a8a', margin: '0 0 2px 0' }}>Lesson Plan Generator</h2>
          <p style={{ color: '#3b82f6', fontSize: '12px', margin: 0 }}>Draft structured lecture timings, delivery plans, and learning objectives based on syllabus themes.</p>
        </div>
      </div>

      <div className="generator-two-column">
        {/* Params Column */}
        <div className="params-card">
          <h3>Parameters</h3>
          <form onSubmit={handleGenerate}>
            <div className="form-group">
              <label className="form-label">Syllabus Context</label>
              <div className="context-static-field">
                <span>📚 {syllabusData.subjectFullName}</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="module-select">Target Module</label>
              <select id="module-select" className="form-control" value={module} onChange={(e) => setModule(e.target.value)} disabled={isGenerating}>
                {moduleOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="hours-input">Hours Budget</label>
              <input id="hours-input" type="number" className="form-control" min="1" max="15" value={hours} onChange={(e) => setHours(e.target.value)} disabled={isGenerating} />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pedagogy-select">Pedagogical Framework</label>
              <select id="pedagogy-select" className="form-control" value={pedagogy} onChange={(e) => setPedagogy(e.target.value)} disabled={isGenerating}>
                <option value="obe">Outcome-Based Education (OBE)</option>
                <option value="active">Active Learning Model</option>
                <option value="socratic">Socratic Inquiry Dialogue</option>
                <option value="flipped">Flipped Classroom Guide</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-generate" disabled={isGenerating}>
              {isGenerating ? <RefreshCw className="animate-spin" size={16} /> : <Play size={16} />}
              <span>{isGenerating ? 'Generating Lesson Plan...' : 'Generate Plan'}</span>
            </button>
          </form>
        </div>

        {/* Output Column */}
        <div className="output-workspace">
          {isGenerating && (
            <div className="generation-loading-state animate-fade">
              <div className="radial-loader"></div>
              <h4>Creating Lesson Plan</h4>
              <p className="generation-log">{logText}</p>
              <div className="generation-progress-track">
                <div className="generation-progress-fill" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          )}

          {!isGenerating && !outputGenerated && (
            <div className="empty-workspace-state">
              <CalendarDays size={48} className="text-light" />
              <h4>No plan generated yet</h4>
              <p>Configure parameters on the left and click "Generate Plan" to start AI synthesis.</p>
            </div>
          )}

          {!isGenerating && outputGenerated && (
            <div className="output-preview-container animate-fade">
              <div className="output-toolbar">
                <span className="output-tag">✓ Ready</span>
                <div className="toolbar-actions">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => handleCopy(generatedContent)}>
                    {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handleDownload(`LessonPlan_${module.replace(' ', '')}.md`)}>
                    <Download size={14} />
                    <span>Download</span>
                  </button>
                </div>
              </div>
              <div className="output-document-body">
                <pre>{generatedContent}</pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==========================================
   2. PPT SLIDES GENERATOR
   ========================================== */
export function PPTGenerator({ syllabusData, onAddDownload, onGoToUpload }) {
  if (!syllabusData) {
    return <SyllabusWarning onGoToUpload={onGoToUpload} generatorName="PPT Generator" />;
  }

  const [topic, setTopic] = useState('Binary Search Tree: Insertion and Balancing');
  const [slideCount, setSlideCount] = useState('10');
  const [theme, setTheme] = useState('tech');

  const { isGenerating, progress, logText, outputGenerated, copied, generatedContent, generateContent, handleCopy, handleDownload } = 
    useAIGenerator('PPT Outline', onAddDownload, 'PPT_SlidesOutline.md');

  const handleGenerate = (e) => {
    e.preventDefault();

    const systemPrompt = "You are an expert lecture presentation designer. Return a detailed slide deck outline in markdown format. Use '---' as the slide separator. For each slide, output the slide title, bullet points, visual asset suggestions, and speaker notes. Do not include surrounding ```markdown blocks.";
    
    const prompt = `Here is the course syllabus text:
"""
${syllabusData.syllabusText || "No custom syllabus uploaded."}
"""

Generate a PowerPoint slide presentation outline for the topic: "${topic}" in the course "${syllabusData.subjectFullName}". The deck should contain approximately "${slideCount}" slides. Structure each slide with Title, Bullet Points, Visual Suggestions, and Speaker Notes. Make sure the content aligns with the context of the syllabus text above.`;

    let fallbackContent = `# Presentation Slide Deck: ${topic}\n`;
    fallbackContent += `**Course**: ${syllabusData.subjectFullName} | **Target Slides**: ${slideCount}\n`;
    fallbackContent += `**Theme Preset**: ${theme === 'tech' ? 'Modern Technical Blue' : theme === 'dark' ? 'Vibrant Dark Mode' : 'Academic Clean'}\n\n`;
    fallbackContent += `---\n\n`;

    const targetSlides = parseInt(slideCount) || 5;
    for (let i = 1; i <= targetSlides; i++) {
      if (i === 1) {
        fallbackContent += `## Slide 1: Welcome & Introduction to ${topic}\n`;
        fallbackContent += `* **Title**: Core Principles of ${topic}\n`;
        fallbackContent += `* **Bullet Points**:\n`;
        fallbackContent += `  * Definition & practical application in modern enterprise decision workflows.\n`;
        fallbackContent += `  * Alignment with standard interdisciplinary methods and syllabus stages.\n`;
        fallbackContent += `  * Reducing complex variables into clear actionable metrics.\n`;
        fallbackContent += `* **Visual Asset Suggestion**: Flow diagram demonstrating pipeline stages from acquisition to visualization.\n`;
        fallbackContent += `* **Speaker Notes**: "Welcome class. Today we introduce ${topic}. Make sure to note down core architectural assumptions."\n\n`;
        fallbackContent += `---\n\n`;
      } else if (i === 2) {
        fallbackContent += `## Slide 2: Practical Implementation & Architecture\n`;
        fallbackContent += `* **Title**: Step-by-Step System Execution\n`;
        fallbackContent += `* **Bullet Points**:\n`;
        fallbackContent += `  * Implementing key functions in software modules.\n`;
        fallbackContent += `  * Managing exceptions, edge cases, and data boundary constraints.\n`;
        fallbackContent += `  * Performance optimization: Handling scale and execution speed.\n`;
        fallbackContent += `* **Visual Asset Suggestion**: High-resolution architecture blueprint or software sequence chart.\n`;
        fallbackContent += `* **Speaker Notes**: "Let's inspect the implementation details. We analyze how theoretical algorithms operate in production."\n\n`;
        fallbackContent += `---\n\n`;
      } else if (i === targetSlides) {
        fallbackContent += `## Slide ${i}: Key Takeaways & Review Summary\n`;
        fallbackContent += `* **Title**: Module Wrap-up & Q&A\n`;
        fallbackContent += `* **Bullet Points**:\n`;
        fallbackContent += `  * Core takeaway: Balance efficiency and architectural complexity.\n`;
        fallbackContent += `  * Recommended reading & lab exercises for this section.\n`;
        fallbackContent += `  * Preview of next lecture topic.\n`;
        fallbackContent += `* **Visual Asset Suggestion**: Summary infographic highlighting the top 3 core takeaways.\n`;
        fallbackContent += `* **Speaker Notes**: "To wrap up today's lecture, review these key points and complete the assigned lab exercise."\n\n`;
      } else {
        fallbackContent += `## Slide ${i}: Deep-Dive Part ${i - 1} — ${topic} Mechanics\n`;
        fallbackContent += `* **Title**: Advanced Concepts & Case Study ${i - 1}\n`;
        fallbackContent += `* **Bullet Points**:\n`;
        fallbackContent += `  * In-depth analysis of sub-topic ${i - 1} derived from the course syllabus.\n`;
        fallbackContent += `  * Comparative evaluation against standard alternative methods.\n`;
        fallbackContent += `  * Trade-offs between memory overhead, accuracy, and processing speed.\n`;
        fallbackContent += `* **Visual Asset Suggestion**: Comparative benchmark chart or interactive diagram for Part ${i - 1}.\n`;
        fallbackContent += `* **Speaker Notes**: "In this slide, we dive deeper into part ${i - 1} of ${topic}. Notice how performance scales under stress."\n\n`;
        fallbackContent += `---\n\n`;
      }
    }

    const logs = [
      { progress: 20, text: 'Interpreting hierarchy of topics...' },
      { progress: 50, text: 'Writing speaker notes and lecture remarks...' },
      { progress: 80, text: 'Formulating visual asset descriptions...' },
      { progress: 95, text: 'Finishing slide structure...' }
    ];

    generateContent(prompt, systemPrompt, fallbackContent, logs, 3500);
  };

  return (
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
        gap: '16px'
      }}>
        <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(124,58,237,0.3)' }}>
          <Presentation size={22} color="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#ede9fe', color: '#6d28d9', padding: '2px 10px', borderRadius: '10px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '6px' }}>🎨 PRESENTATION AI SLIDES</div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#4c1d95', margin: '0 0 2px 0' }}>PPT Generator</h2>
          <p style={{ color: '#7c3aed', fontSize: '12px', margin: 0 }}>Produce slide outlines, layout bullets, diagram suggestions, and speaker guides for lectures.</p>
        </div>
      </div>

      <div className="generator-two-column">
        {/* Params Card */}
        <div className="params-card">
          <h3>Parameters</h3>
          <form onSubmit={handleGenerate}>
            <div className="form-group">
              <label className="form-label">Syllabus Context</label>
              <div className="context-static-field">
                <span>📚 {syllabusData.subjectFullName}</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ppt-topic">Topic Description</label>
              <input
                id="ppt-topic"
                type="text"
                className="form-control"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Tree Traversals"
                disabled={isGenerating}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="slide-count">Slide Count ({slideCount})</label>
              <input
                id="slide-count"
                type="range"
                min="5"
                max="20"
                className="form-control"
                value={slideCount}
                onChange={(e) => setSlideCount(e.target.value)}
                disabled={isGenerating}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ppt-theme">Visual Theme Preset</label>
              <select id="ppt-theme" className="form-control" value={theme} onChange={(e) => setTheme(e.target.value)} disabled={isGenerating}>
                <option value="tech">Modern Technical (Deep Slate & Blue)</option>
                <option value="minimal">Minimal Slate White</option>
                <option value="classic">Academic Clean (Light Blue)</option>
                <option value="dark">Vibrant Dark Mode</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-generate" disabled={isGenerating}>
              {isGenerating ? <RefreshCw className="animate-spin" size={16} /> : <Play size={16} />}
              <span>{isGenerating ? 'Generating Slides...' : 'Generate Slides'}</span>
            </button>
          </form>
        </div>

        {/* Output Column */}
        <div className="output-workspace">
          {isGenerating && (
            <div className="generation-loading-state animate-fade">
              <div className="radial-loader"></div>
              <h4>Creating PowerPoint Draft</h4>
              <p className="generation-log">{logText}</p>
              <div className="generation-progress-track">
                <div className="generation-progress-fill" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          )}

          {!isGenerating && !outputGenerated && (
            <div className="empty-workspace-state">
              <Presentation size={48} className="text-light" />
              <h4>No slides outline generated</h4>
              <p>Configure parameters on the left and click "Generate Slides" to start.</p>
            </div>
          )}

          {!isGenerating && outputGenerated && (
            <div className="output-preview-container animate-fade">
              <div className="output-toolbar">
                <span className="output-tag">✓ Outline Ready</span>
                <div className="toolbar-actions">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => handleCopy(generatedContent)}>
                    {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handleDownload(`PPT_Slides_${topic.replace(/\s+/g, '_')}.md`)}>
                    <Download size={14} />
                    <span>Download MD</span>
                  </button>
                </div>
              </div>
              <div className="output-document-body">
                <pre>{generatedContent}</pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==========================================
   3. ASSIGNMENT GENERATOR
   ========================================== */
export function AssignmentGenerator({ syllabusData, onAddDownload, onGoToUpload }) {
  if (!syllabusData) {
    return <SyllabusWarning onGoToUpload={onGoToUpload} generatorName="Assignment Generator" />;
  }

  const moduleOptions = syllabusData?.modules && syllabusData.modules.length > 0 
    ? syllabusData.modules 
    : getModuleOptions(syllabusData?.subject);
  const [module, setModule] = useState('Module 1');
  const [type, setType] = useState('coding');
  const [bloomLevel, setBloomLevel] = useState('apply');

  useEffect(() => {
    if (moduleOptions.length > 0) {
      setModule(moduleOptions[0].value);
    }
  }, [syllabusData?.subject, moduleOptions]);

  const { isGenerating, progress, logText, outputGenerated, copied, generatedContent, generateContent, handleCopy, handleDownload } = 
    useAIGenerator('Assignment', onAddDownload, `Assignment_${module.replace(' ', '')}.md`);

  const handleGenerate = (e) => {
    e.preventDefault();

    const typeDesc = 
      type === 'coding' ? 'practical programming problems' : 
      type === 'theory' ? 'theoretical proofs and dry runs' : 
      type === 'case' ? 'real-world case studies' : 'hybrid problems';

    const systemPrompt = "You are a university course evaluator. Return a challenging academic assignment sheet in markdown format. Do not include surrounding ```markdown blocks.";
    
    const prompt = `Here is the course syllabus text:
"""
${syllabusData.syllabusText || "No custom syllabus uploaded."}
"""

Generate an assignment worksheet for the subject "${syllabusData.subjectFullName}" targeting "${module}". The assignment type should focus on "${typeDesc}". The cognitive level target is Bloom's Taxonomy category "${bloomLevel}". Include clear instructions, problem statements, constraints, and rubrics based on the context of the syllabus text above.`;

    let fallbackContent = '';
    if (syllabusData.subject === 'DS-301') {
      fallbackContent = `# Homework Assignment: Data Science Practice (${module})
**Course**: ${syllabusData.subjectFullName} | **Module context**: ${module}
**Evaluation Weight**: 10% | **Bloom Cognitive Level**: ${bloomLevel === 'apply' ? 'Applying & Analyzing' : bloomLevel === 'create' ? 'Evaluating & Creating' : 'Remembering & Understanding'}

---

### Instructions
- Submit your completed code files (named \`data_pipeline.py\` or \`descriptive_stats.py\`) or screenshot dashboard exports.
- Clean and comment all sections of code detailing libraries used.

### Problem 1: Automated Data Scraping and Pre-processing (60 Points)
Write a Python script using standard libraries (NumPy, Pandas) to do the following:
1. Extract data from a simulated API or local text repository.
2. Clean missing data records: replace NaN numerical values with median values, and categorize text categories.
3. Detect outliers using the Interquartile Range (IQR) method and filter out records outside [Q1 - 1.5*IQR, Q3 + 1.5*IQR].

**Provide**:
- A complete documented Python script.
- Description of why median imputation is preferred over mean in the presence of extreme outliers.

### Problem 2: Data Visualisation Case Study (40 Points)
Design a mockup schematic or actual dashboard sheet in Tableau / Power BI summarizing student performance:
- Group records by average grade and attendance percentages.
- Include a dual-axis chart comparing student score averages vs. weekly attendance.
- List three key diagnostic questions this dashboard answers for classroom management.
`;
    } else {
      fallbackContent = `# Homework Assignment: Linear Data Structures
**Course**: ${syllabusData.subjectFullName} | **Module context**: ${module}
**Evaluation Weight**: 10% | **Bloom Cognitive Level**: Applying & Analyzing

---

### Instructions
- Submit your source file (named \`custom_stack.cpp\` or \`queue_solver.py\`) with clear inline documentation.
- Clean check using standard compilers with all warnings enabled (-Wall flag).

### Problem 1: Implementing a Thread-Safe Monotonic Stack (60 Points)
Write a C++ class representing a thread-safe Monotonic stack. The stack must:
1. Support standard \`push(val)\`, \`pop()\`, \`peek()\` and \`getMax()\` operations.
2. Ensure \`getMax()\` completes in O(1) constant time.
3. Be thread-safe against race conditions when accessed by parallel producer threads.

**Provide**:
- Detailed pseudo-code description.
- C++ class template implementation.
- Analysis of memory overhead of the helper monotonic trackers.

### Problem 2: Queue De-duplication (40 Points)
Design an efficient linear-time algorithm to remove all duplicate elements from a circular queue without using auxiliary heap or sorting structures.
- Input: Circular queue of size N.
- Constraint: Permitted extra workspace space complexity: O(1).
- Time Complexity Target: O(N^2) or O(N) using linked list node manipulation.
`;
    }

    const logs = [
      { progress: 20, text: 'Querying syllabus reference bibliography...' },
      { progress: 50, text: 'Synthesizing problem scenarios & grading keys...' },
      { progress: 85, text: 'Finalizing formatting layout...' }
    ];

    generateContent(prompt, systemPrompt, fallbackContent, logs, 3500);
  };

  return (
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
          <FileEdit size={22} color="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#fef3c7', color: '#92400e', padding: '2px 10px', borderRadius: '10px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '6px' }}>✍️ ASSESSMENT WORKSHEET BUILDER</div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#78350f', margin: '0 0 2px 0' }}>Assignment Generator</h2>
          <p style={{ color: '#d97706', fontSize: '12px', margin: 0 }}>Design modern coursework sheets, coding problems, code blueprints, and assessment keys.</p>
        </div>
      </div>

      <div className="generator-two-column">
        {/* Params Card */}
        <div className="params-card">
          <h3>Parameters</h3>
          <form onSubmit={handleGenerate}>
            <div className="form-group">
              <label className="form-label">Syllabus Context</label>
              <div className="context-static-field">
                <span>📚 {syllabusData.subjectFullName}</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="assign-module">Target Module</label>
              <select id="assign-module" className="form-control" value={module} onChange={(e) => setModule(e.target.value)} disabled={isGenerating}>
                {moduleOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="assign-type">Assignment Type</label>
              <select id="assign-type" className="form-control" value={type} onChange={(e) => setType(e.target.value)} disabled={isGenerating}>
                <option value="coding">Practical Coding & Design Challenges</option>
                <option value="theory">Theoretical Proofs & Dry-runs</option>
                <option value="case">Real-World Case Study Analysis</option>
                <option value="hybrid">Hybrid (Coding + Theory Questions)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="bloom-select">Cognitive Focus</label>
              <select id="bloom-select" className="form-control" value={bloomLevel} onChange={(e) => setBloomLevel(e.target.value)} disabled={isGenerating}>
                <option value="remember">Remembering & Understanding (Simple definition)</option>
                <option value="apply">Applying & Analyzing (Algorithm Tracing/Implementation)</option>
                <option value="create">Evaluating & Creating (Complex Design & Optimization)</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-generate" disabled={isGenerating}>
              {isGenerating ? <RefreshCw className="animate-spin" size={16} /> : <Play size={16} />}
              <span>{isGenerating ? 'Generating Worksheet...' : 'Generate Assignment'}</span>
            </button>
          </form>
        </div>

        {/* Output Column */}
        <div className="output-workspace">
          {isGenerating && (
            <div className="generation-loading-state animate-fade">
              <div className="radial-loader"></div>
              <h4>Formulating Assignment Questions</h4>
              <p className="generation-log">{logText}</p>
              <div className="generation-progress-track">
                <div className="generation-progress-fill" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          )}

          {!isGenerating && !outputGenerated && (
            <div className="empty-workspace-state">
              <FileEdit size={48} className="text-light" />
              <h4>No assignment generated</h4>
              <p>Configure parameters on the left and click "Generate Assignment" to start.</p>
            </div>
          )}

          {!isGenerating && outputGenerated && (
            <div className="output-preview-container animate-fade">
              <div className="output-toolbar">
                <span className="output-tag">✓ Worksheet Ready</span>
                <div className="toolbar-actions">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => handleCopy(generatedContent)}>
                    {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handleDownload(`Assignment_${module.replace(' ', '')}.md`)}>
                    <Download size={14} />
                    <span>Download MD</span>
                  </button>
                </div>
              </div>
              <div className="output-document-body">
                <pre>{generatedContent}</pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==========================================
   4. QUIZ GENERATOR (Dynamic JSON Parser)
   ========================================== */
export function QuizGenerator({ syllabusData, onAddDownload, onGoToUpload }) {
  if (!syllabusData) {
    return <SyllabusWarning onGoToUpload={onGoToUpload} generatorName="Quiz Generator" />;
  }

  const moduleOptions = syllabusData?.modules && syllabusData.modules.length > 0 
    ? syllabusData.modules 
    : getModuleOptions(syllabusData?.subject);
  const [module, setModule] = useState('Module 1');
  const [questionCount, setQuestionCount] = useState('5');
  const [difficulty, setDifficulty] = useState('medium');
  const [formatMode, setFormatMode] = useState('quiz'); // 'quiz' | 'slides'
  const [showAnswers, setShowAnswers] = useState(false);
  const [questions, setQuestions] = useState([]);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logText, setLogText] = useState('');
  const [outputGenerated, setOutputGenerated] = useState(false);

  useEffect(() => {
    if (moduleOptions.length > 0) {
      setModule(moduleOptions[0].value);
    }
  }, [syllabusData?.subject, moduleOptions]);

  const defaultQuestionsMap = {
    'CS-301': [
      {
        id: 1,
        q: 'Which data structure follows the Last-In, First-Out (LIFO) principle?',
        options: ['Queue', 'Stack', 'Linked List', 'Binary Tree'],
        ans: 1,
        ex: 'A stack is a linear data structure that operates under LIFO principles. New elements are pushed to and popped from the same end (top).'
      },
      {
        id: 2,
        q: 'What is the time complexity to insert a new node into a balanced Binary Search Tree of size N?',
        options: ['O(1)', 'O(N)', 'O(log N)', 'O(N log N)'],
        ans: 2,
        ex: 'In a balanced BST, the height of the tree is limited to log2(N). Since insertion requires finding the path from root to leaf, it takes O(log N) operations.'
      },
      {
        id: 3,
        q: 'What is the consequence of popping from an empty stack?',
        options: ['Overflow', 'Underflow', 'Memory Leak', 'Garbage collection'],
        ans: 1,
        ex: 'Stack underflow occurs when a pop or peek operation is attempted on an empty stack. Accessing non-allocated stack memory throws errors.'
      },
      {
        id: 4,
        q: 'Which data structure follows the First-In, First-Out (FIFO) principle?',
        options: ['Stack', 'Queue', 'Array', 'Binary Search Tree'],
        ans: 1,
        ex: 'A queue is a linear data structure that operates on FIFO principles. Elements are inserted at the back and removed from the front.'
      },
      {
        id: 5,
        q: 'What is the time complexity of performing a Binary Search on a sorted array of size N?',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
        ans: 1,
        ex: 'Binary Search repeatedly divides the search interval in half. In the worst case, this takes O(log N) iterations.'
      },
      {
        id: 6,
        q: 'What is the worst-case time complexity of the QuickSort algorithm?',
        options: ['O(N)', 'O(N log N)', 'O(N^2)', 'O(2^N)'],
        ans: 2,
        ex: 'Quicksort worst case happens when the pivot division is highly unbalanced (e.g. already sorted array with extreme pivots), taking O(N^2) comparisons.'
      },
      {
        id: 7,
        q: 'What is the worst-case time complexity of the MergeSort algorithm?',
        options: ['O(N)', 'O(N log N)', 'O(N^2)', 'O(1)'],
        ans: 1,
        ex: 'MergeSort divides the array into halves and merges them. The time complexity is consistently O(N log N) in best, average, and worst cases.'
      },
      {
        id: 8,
        q: 'Which data structure is typically used to implement Depth-First Search (DFS) on a graph?',
        options: ['Queue', 'Stack', 'Heap', 'Hash Table'],
        ans: 1,
        ex: 'DFS traverses deep into paths and backtracks. A stack (LIFO) is used to remember the paths to backtrack.'
      },
      {
        id: 9,
        q: 'Which data structure is typically used to implement Breadth-First Search (BFS) on a graph?',
        options: ['Queue', 'Stack', 'Binary Tree', 'Linked List'],
        ans: 0,
        ex: 'BFS explores vertices level-by-level starting from a source. A queue (FIFO) is used to track neighbor nodes.'
      },
      {
        id: 10,
        q: 'In-order traversal of a Binary Search Tree (BST) visits nodes in which sequence?',
        options: ['Pre-ordered sequence', 'Sorted ascending order', 'Level-order sequence', 'Random order'],
        ans: 1,
        ex: 'An in-order traversal (Left, Parent, Right) of a BST visits nodes in strictly increasing (sorted ascending) sequence.'
      },
      {
        id: 11,
        q: 'Which technique is used to resolve key collisions in a Hash Table by storing multiple values in a list at each index?',
        options: ['Linear Probing', 'Double Hashing', 'Chaining', 'Quadratic Probing'],
        ans: 2,
        ex: 'Chaining handles collisions by linking colliding elements in a singly linked list connected to the hash slot.'
      },
      {
        id: 12,
        q: 'What is the worst-case time complexity to retrieve a random element by index in a Singly Linked List of size N?',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N^2)'],
        ans: 2,
        ex: 'Unlike arrays, linked lists do not support constant time indexing. You must traverse links from head to the index, taking O(N) time.'
      },
      {
        id: 13,
        q: 'What is the time complexity to retrieve an element by index in a contiguous Array of size N?',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
        ans: 0,
        ex: 'Arrays support constant time random access O(1) because elements are mapped sequentially in continuous memory blocks.'
      },
      {
        id: 14,
        q: 'What is the height of a complete binary tree containing N nodes?',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
        ans: 1,
        ex: 'A complete binary tree has its levels fully populated, so its height is bounded mathematically by log2(N).'
      },
      {
        id: 15,
        q: 'What is the worst-case time complexity of the Bubble Sort algorithm?',
        options: ['O(log N)', 'O(N)', 'O(N log N)', 'O(N^2)'],
        ans: 3,
        ex: 'Bubble sort compares and swaps adjacent unsorted elements repeatedly. In the worst case, this requires N * (N - 1) / 2 comparisons, which is O(N^2).'
      }
    ],
    'CS-414': [
      {
        id: 1,
        q: 'Which search algorithm uses a heuristic function to guide its path traversal towards a goal node?',
        options: ['Breadth-First Search (BFS)', 'Depth-First Search (DFS)', 'A* Search', 'Dijkstra\'s Search'],
        ans: 2,
        ex: 'A* search uses f(n) = g(n) + h(n), where h(n) is the heuristic estimating the cheapest path from node n to the goal.'
      },
      {
        id: 2,
        q: 'Which classification metric is best suited to evaluate models when dealing with highly unbalanced classes?',
        options: ['Accuracy', 'F1-Score', 'Mean Squared Error', 'R-squared'],
        ans: 1,
        ex: 'F1-score is the harmonic mean of precision and recall. It is more robust than simple accuracy for highly skewed class distributions.'
      },
      {
        id: 3,
        q: 'What is the primary function of the activation function in artificial neural networks?',
        options: ['Introduce non-linearity', 'Normalize the input data', 'Store weight states', 'Track execution gradients'],
        ans: 0,
        ex: 'Activation functions (like ReLU or Sigmoid) introduce non-linear mapping properties, allowing networks to learn complex decision boundaries.'
      },
      {
        id: 4,
        q: 'Which architecture introduces self-attention mechanisms to process sequence inputs in parallel?',
        options: ['Recurrent Neural Network (RNN)', 'Long Short-Term Memory (LSTM)', 'Transformer', 'Convolutional Neural Network (CNN)'],
        ans: 2,
        ex: 'Transformers utilize multi-head self-attention mechanisms to bypass sequential processing, allowing long-range dependencies to calculate in parallel.'
      },
      {
        id: 5,
        q: 'In reinforcement learning, which equation calculates the optimal value function for state action matrices?',
        options: ['Cost gradient equations', 'Bellman Optimality Equation', 'Sigmoid activation boundary', 'Euclidean distance formula'],
        ans: 1,
        ex: 'The Bellman Optimality Equation expresses the value of an action state in terms of immediate rewards and discounted future value states.'
      },
      {
        id: 6,
        q: 'Which search algorithm is guaranteed to find the shortest path first if all edge weights are equal and positive?',
        options: ['Depth-First Search (DFS)', 'Breadth-First Search (BFS)', 'Greedy Best-First Search', 'A* Search with h(n)=0'],
        ans: 1,
        ex: 'BFS explores vertices level-by-level starting from the root, guaranteeing the shortest path in terms of edge counts first.'
      },
      {
        id: 7,
        q: 'What does the alpha-beta pruning technique optimize in the Minimax game search tree?',
        options: ['Reduces space complexity', 'Eliminates unneeded search branches', 'Maximizes heuristic weights', 'Solves learning biases'],
        ans: 1,
        ex: 'Alpha-beta pruning checks boundary bounds and stops evaluating subtrees when it determines they cannot affect the final Minimax choice.'
      },
      {
        id: 8,
        q: 'In Supervised Machine Learning, what is overfitting?',
        options: ['Model performs poorly on both train and test data', 'Model performs extremely well on train data but poorly on unseen test data', 'Model is too simple to learn patterns', 'Model weights reduce to zero'],
        ans: 1,
        ex: 'Overfitting occurs when a model learns training noise and specific details, failing to generalize to new, unseen test datasets.'
      },
      {
        id: 9,
        q: 'Which optimization algorithm is commonly used to update weights in neural networks to minimize loss?',
        options: ['Gradient Descent', 'Binary Search', 'Linear regression', 'Heuristic routing'],
        ans: 0,
        ex: 'Gradient Descent iteratively calculates the loss gradients and adjusts model weights in the opposite direction of the gradient to find minima.'
      },
      {
        id: 10,
        q: 'What is the purpose of backpropagation in deep neural networks?',
        options: ['Retrieve visual assets', 'Calculate gradients of the loss function with respect to weights', 'Feed inputs to node grids', 'Verify data boundaries'],
        ans: 1,
        ex: 'Backpropagation uses the calculus chain rule to compute gradients of the loss function back through the network layers to update weights.'
      },
      {
        id: 11,
        q: 'Which of the following is an example of Unsupervised Learning?',
        options: ['Image classification', 'Spam email detection', 'K-Means Clustering', 'Stock price regression prediction'],
        ans: 2,
        ex: 'K-Means clustering is unsupervised learning because it groups unlabeled data points based on feature similarities without targets.'
      },
      {
        id: 12,
        q: 'What does LLM stand for in modern AI research?',
        options: ['Linear Logic Model', 'Large Language Model', 'Layered Learning Machine', 'Latent Logarithmic Mapping'],
        ans: 1,
        ex: 'LLM stands for Large Language Model, representing neural networks (mostly Transformers) trained on massive text corpora.'
      },
      {
        id: 13,
        q: 'Which neural network layer structure is optimized to extract spatial features from images?',
        options: ['Recurrent layer', 'Dense fully-connected layer', 'Convolutional layer', 'Q-learning matrix'],
        ans: 2,
        ex: 'Convolutional layers (CNNs) use kernel filters to scan images and preserve spatial relations of features.'
      },
      {
        id: 14,
        q: 'Which heuristic search is greedy, checking only h(n) without accounting for cost g(n)?',
        options: ['A* Search', 'BFS Search', 'Greedy Best-First Search', 'Minimax Search'],
        ans: 2,
        ex: 'Greedy Best-First search evaluates paths solely using the heuristic function h(n), ignoring the path cost g(n).'
      },
      {
        id: 15,
        q: 'What does the term "bias" refer to in machine learning model evaluation?',
        options: ['Differences in execution speeds', 'Errors from erroneous assumptions in the learning algorithm', 'File download sizes', 'The number of layers in a model'],
        ans: 1,
        ex: 'Bias represents errors due to simplified assumptions in models. High bias can cause models to underfit the training data.'
      }
    ],
    'DS-301': [
      {
        id: 1,
        q: 'Which stage of the Data Science life cycle primarily focuses on extracting raw information from web servers and HTTP APIs?',
        options: ['Data Modeling', 'Data Acquisition', 'Model Evaluation', 'Exploratory Data Analysis'],
        ans: 1,
        ex: 'Data Acquisition is the first stage where raw data is collected from external sources like files, databases, APIs, or via web scraping.'
      },
      {
        id: 2,
        q: 'What type of probability distribution is discrete, representing the number of events occurring in a fixed interval of time or space?',
        options: ['Normal Distribution', 'Uniform Distribution', 'Poisson Distribution', 'Exponential Distribution'],
        ans: 2,
        ex: 'The Poisson distribution is a discrete probability distribution that expresses the probability of a given number of events occurring in a fixed interval of time or space.'
      },
      {
        id: 3,
        q: 'Under Bayes\' Theorem, how is the conditional probability P(A|B) calculated?',
        options: ['[P(B|A) * P(A)] / P(B)', '[P(A|B) * P(B)] / P(A)', 'P(A) * P(B)', 'P(A) + P(B) - P(A and B)'],
        ans: 0,
        ex: 'Bayes\' Theorem states that P(A|B) = [P(B|A) * P(A)] / P(B), allowing us to calculate posterior probabilities based on prior beliefs.'
      },
      {
        id: 4,
        q: 'Which measure of central tendency is least affected by extreme outliers in a skewed numerical dataset?',
        options: ['Arithmetic Mean', 'Median', 'Mode', 'Variance'],
        ans: 1,
        ex: 'The median represents the middle value of a sorted list, which makes it highly robust and resistant to the influence of extreme outlier values compared to the mean.'
      },
      {
        id: 5,
        q: 'In statistical hypothesis testing, what does the p-value represent?',
        options: ['The probability that the alternative hypothesis is true', 'The probability of observing the test results given that the null hypothesis is true', 'The critical threshold level of variance', 'The percentage of matching elements in the sample size'],
        ans: 1,
        ex: 'The p-value is the probability of obtaining test results at least as extreme as the results actually observed, under the assumption that the null hypothesis is correct.'
      },
      {
        id: 6,
        q: 'Which software tool is widely used for creating business intelligence dashboard sheets and connects to data sources via sheets or SQL?',
        options: ['Vim', 'NumPy', 'Tableau', 'gcc Compiler'],
        ans: 2,
        ex: 'Tableau (along with Power BI) is a leading data visualization and business intelligence tool designed to build interactive dashboards.'
      },
      {
        id: 7,
        q: 'In Power BI, what does "DAX" stand for?',
        options: ['Data Analytics eXpression', 'Direct Access eXchange', 'Database Assembly eXtension', 'Digital Acquisition X-parameter'],
        ans: 0,
        ex: 'DAX stands for Data Analysis Expressions, which is the formula language used in Power BI, Excel Power Pivot, and Analysis Services.'
      },
      {
        id: 8,
        q: 'What is the mathematical range of the Pearson Correlation Coefficient?',
        options: ['0 to 1', '-1 to 1', '-infinity to +infinity', '-0.5 to 0.5'],
        ans: 1,
        ex: 'The Pearson correlation coefficient measures linear correlation and ranges strictly between -1 (perfect negative correlation) and +1 (perfect positive correlation).'
      },
      {
        id: 9,
        q: 'Which feature engineering technique converts a categorical column of N unique values into N separate binary indicator columns?',
        options: ['One-Hot Encoding', 'Label Encoding', 'Standard Scaling', 'Min-Max Normalization'],
        ans: 0,
        ex: 'One-hot encoding creates dummy variables representing binary indicator columns for each category value, preventing the model from assuming order.'
      },
      {
        id: 10,
        q: 'Which outlier detection method defines standard thresholds as 1.5 times the Interquartile Range (IQR) from the first and third quartiles?',
        options: ['Z-Score thresholding', 'T-Test variance checks', 'Box Plot / IQR filtering method', 'Dimensionality reduction'],
        ans: 2,
        ex: 'The Box Plot / IQR method defines outliers as values smaller than Q1 - 1.5*IQR or larger than Q3 + 1.5*IQR.'
      },
      {
        id: 11,
        q: 'Which NumPy function is used to create an array containing evenly spaced numerical values within a specified interval?',
        options: ['numpy.linspace', 'numpy.arrange', 'numpy.reshape', 'numpy.vectorize'],
        ans: 0,
        ex: 'numpy.linspace creates an array of evenly spaced numbers over a specified interval, whereas numpy.arange returns values with a given step size.'
      },
      {
        id: 12,
        q: 'What is the primary Pandas data structure used to represent a two-dimensional tabular grid with labeled rows and columns?',
        options: ['Series', 'DataFrame', 'MultiIndex Array', 'Panel'],
        ans: 1,
        ex: 'A Pandas DataFrame is a 2-dimensional labeled data structure with columns of potentially different types, resembling an Excel sheet or SQL table.'
      },
      {
        id: 13,
        q: 'In Matplotlib and Seaborn, which type of plot is most suitable to visualize the correlation distribution between two continuous variables?',
        options: ['Pie Chart', 'Bar Chart', 'Scatter Plot', 'Stacked Area Graph'],
        ans: 2,
        ex: 'A Scatter Plot graphs individual data points on horizontal and vertical axes to illustrate the joint distribution and correlation of two numerical variables.'
      },
      {
        id: 14,
        q: 'What Excel feature allows users to dynamically summarize, analyze, explore, and present aggregate statistics from a large table of records?',
        options: ['VLOOKUP formulas', 'Pivot Tables', 'Data Validation bounds', 'Conditional formatting rules'],
        ans: 1,
        ex: 'Pivot Tables are interactive data summarizing tools in Excel that aggregate, filter, and organize large record sets quickly.'
      },
      {
        id: 15,
        q: 'What is the primary objective of Principal Component Analysis (PCA) in data pre-processing?',
        options: ['API authentication setup', 'Imputing missing values', 'Dimensionality reduction', 'Hyperparameter tuning'],
        ans: 2,
        ex: 'PCA is an unsupervised learning technique used for dimensionality reduction by projecting high-dimensional features into orthogonal principal components.'
      }
    ]
  };
  const defaultQuestions = defaultQuestionsMap[syllabusData?.subject] || defaultQuestionsMap['CS-414'] || defaultQuestionsMap['CS-301'];

  const handleGenerate = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setProgress(15);
    setLogText('Connecting to Grok model server...');
    setShowAnswers(false);
    setOutputGenerated(false);

    const systemPrompt = "You are an academic test maker. Generate a list of multiple-choice questions. Format the output strictly in JSON format. Return ONLY a raw JSON array, no surrounding markdown text, no ```json blocks. Each question object in the array should have: 'id' (number), 'q' (question string), 'options' (array of 4 strings), 'ans' (index 0-3 of the correct option in options), and 'ex' (detailed explanation string). Do not add any text before or after the JSON array.";
    
    const prompt = `Here is the course syllabus text:
"""
${syllabusData.syllabusText || "No custom syllabus uploaded."}
"""

Generate ${questionCount} multiple-choice questions with 4 options each, for the subject "${syllabusData.subjectFullName}" and module "${module}" at difficulty level "${difficulty}" based on the modules/topics in the syllabus text above.`;

    try {
      const response = await fetch('/api/grok/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ],
          temperature: 0.5,
          max_tokens: 4096
        })
      });

      setProgress(50);
      setLogText('Generating multiple choice distractors...');

      if (!response.ok) {
        throw new Error(`HTTP Error Status: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0].message.content;

      setProgress(85);
      setLogText('Parsing JSON data structure...');

      let cleanJson = content.trim();
      if (cleanJson.startsWith("```")) {
        cleanJson = cleanJson.replace(/^```[a-zA-Z]*\n/, "").replace(/\n```$/, "");
      }

      const parsedQuestions = JSON.parse(cleanJson);
      
      setProgress(100);
      setLogText('Quiz created successfully!');

      setTimeout(() => {
        setQuestions(parsedQuestions);
        setIsGenerating(false);
        setOutputGenerated(true);
        onAddDownload(`Quiz_${module.replace(' ', '')}.json`, 'Quiz File', `${(content.length / 1024).toFixed(1)} KB`);
      }, 500);

    } catch (err) {
      console.warn("Grok API call failed for Quiz. Reverting to local backup structures.", err);
      setProgress(100);
      setLogText('Assembling backup template...');
      
      setTimeout(() => {
        setQuestions(defaultQuestions.slice(0, parseInt(questionCount) || 3));
        setIsGenerating(false);
        setOutputGenerated(true);
        onAddDownload(`Quiz_${module.replace(' ', '')}.json`, 'Quiz File', '2.1 KB');
      }, 1500);
    }
  };

  const handleDownloadQuiz = () => {
    let quizText = `# Quiz: ${syllabusData.subjectFullName}\n`;
    quizText += `**Module**: ${module} | **Difficulty**: ${difficulty}\n\n`;
    questions.forEach((item, idx) => {
      quizText += `### Q${idx + 1}. ${item.q}\n`;
      item.options.forEach((opt, oIdx) => {
        quizText += `${oIdx === item.ans ? '[x]' : '[ ]'} ${opt}\n`;
      });
      quizText += `\n*Explanation*: ${item.ex}\n\n`;
    });

    const element = document.createElement("a");
    const file = new Blob([quizText], { type: 'text/markdown;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `Quiz_${module.replace(/\s+/g, '_')}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="tab-pane animate-fade">
      <div style={{
        background: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)',
        border: '1px solid #99f6e4',
        borderLeft: '4px solid #0d9488',
        borderRadius: '14px',
        padding: '20px 24px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px'
      }}>
        <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'linear-gradient(135deg,#0d9488,#0f766e)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(13,148,136,0.3)' }}>
          <HelpCircle size={22} color="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#ccfbf1', color: '#0f766e', padding: '2px 10px', borderRadius: '10px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '6px' }}>💡 INTERACTIVE QUESTION BANK</div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#134e4a', margin: '0 0 2px 0' }}>Quiz Generator</h2>
          <p style={{ color: '#0d9488', fontSize: '12px', margin: 0 }}>Assemble interactive quizzes (multiple-choice or short-answers) with answer keys.</p>
        </div>
      </div>

      <div className="generator-two-column">
        {/* Params Card */}
        <div className="params-card">
          <h3>Parameters</h3>
          <form onSubmit={handleGenerate}>
            <div className="form-group">
              <label className="form-label">Syllabus Context</label>
              <div className="context-static-field">
                <span>📚 {syllabusData.subjectFullName}</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="quiz-module">Target Module</label>
              <select id="quiz-module" className="form-control" value={module} onChange={(e) => setModule(e.target.value)} disabled={isGenerating}>
                {moduleOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="quiz-count">Question Count</label>
              <select id="quiz-count" className="form-control" value={questionCount} onChange={(e) => setQuestionCount(e.target.value)} disabled={isGenerating}>
                <option value="3">3 Questions (Demo)</option>
                <option value="5">5 Questions</option>
                <option value="10">10 Questions</option>
                <option value="15">15 Questions</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="quiz-diff">Difficulty Profile</label>
              <select id="quiz-diff" className="form-control" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} disabled={isGenerating}>
                <option value="easy">Easy (Definitions & Basic Properties)</option>
                <option value="medium">Medium (Algorithmic tracing & analysis)</option>
                <option value="hard">Hard (Optimal code choice & design)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="quiz-format">Output Format / Mode</label>
              <select id="quiz-format" className="form-control" value={formatMode} onChange={(e) => setFormatMode(e.target.value)} disabled={isGenerating}>
                <option value="quiz">Interactive Quiz & Worksheet</option>
                <option value="slides">Presentation Slides Deck (Slide View)</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-generate" disabled={isGenerating}>
              {isGenerating ? <RefreshCw className="animate-spin" size={16} /> : <Play size={16} />}
              <span>{isGenerating ? 'Assembling Quiz...' : 'Generate Quiz'}</span>
            </button>
          </form>
        </div>

        {/* Output Column */}
        <div className="output-workspace">
          {isGenerating && (
            <div className="generation-loading-state animate-fade">
              <div className="radial-loader"></div>
              <h4>Assembling Quiz Distractors</h4>
              <p className="generation-log">{logText}</p>
              <div className="generation-progress-track">
                <div className="generation-progress-fill" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          )}

          {!isGenerating && !outputGenerated && (
            <div className="empty-workspace-state">
              <HelpCircle size={48} className="text-light" />
              <h4>No quiz assembled yet</h4>
              <p>Configure parameters on the left and click "Generate Quiz" to start.</p>
            </div>
          )}

          {!isGenerating && outputGenerated && (
            <div className="quiz-preview-container animate-fade">
              <div className="output-toolbar">
                <span className="output-tag">✓ {formatMode === 'slides' ? 'Slide Deck Rendered' : 'Quiz Rendered'}</span>
                <div className="toolbar-actions">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAnswers(!showAnswers)}>
                    <Eye size={14} />
                    <span>{showAnswers ? 'Hide Answers' : 'Reveal Answers'}</span>
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleDownloadQuiz}>
                    <Download size={14} />
                    <span>Download {formatMode === 'slides' ? 'Slides MD' : 'Quiz MD'}</span>
                  </button>
                </div>
              </div>

              {formatMode === 'slides' ? (
                <div className="quiz-questions-list">
                  {questions.map((item, idx) => (
                    <div key={item.id || idx} style={{ padding: '24px', backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #ddd6fe', boxShadow: '0 10px 15px -3px rgba(124,58,237,0.08)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', marginBottom: '14px' }}>
                        <span style={{ fontWeight: 800, color: '#7c3aed', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          🖥️ Slide {idx + 1} of {questions.length} — Interactive Question Slide
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-light)', backgroundColor: '#f5f3ff', padding: '2px 8px', borderRadius: '10px' }}>
                          {syllabusData.subject} | {module}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '16px' }}>
                        Q{idx + 1}. {item.q}
                      </h3>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                        {item.options.map((opt, oIdx) => {
                          const isCorrect = oIdx === item.ans;
                          return (
                            <div key={oIdx} style={{ padding: '12px 14px', borderRadius: '10px', border: showAnswers && isCorrect ? '2px solid #10b981' : '1px solid #e2e8f0', backgroundColor: showAnswers && isCorrect ? '#ecfdf5' : '#f8fafc', fontSize: '13px', fontWeight: showAnswers && isCorrect ? 600 : 400 }}>
                              <strong>{String.fromCharCode(65 + oIdx)}.</strong> {opt} {showAnswers && isCorrect && <span style={{ color: '#10b981', marginLeft: '6px' }}>✓</span>}
                            </div>
                          );
                        })}
                      </div>
                      {showAnswers && (
                        <div style={{ padding: '12px 16px', backgroundColor: '#f5f3ff', borderRadius: '10px', borderLeft: '4px solid #7c3aed', fontSize: '12px', color: 'var(--text-main)' }}>
                          <strong>✍️ Speaker / Lecturer Notes:</strong>
                          <p style={{ margin: '4px 0 0 0', lineHeight: 1.4 }}>{item.ex}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="quiz-questions-list">
                  {questions.map((item, idx) => (
                    <div key={item.id || idx} className="quiz-item-card">
                      <h4 className="quiz-item-question">
                        Q{idx + 1}. {item.q}
                      </h4>
                      <div className="quiz-item-options">
                        {item.options.map((opt, oIdx) => {
                          const isCorrect = oIdx === item.ans;
                          return (
                            <div 
                              key={oIdx} 
                              className={`quiz-option-row ${showAnswers && isCorrect ? 'correct-option' : ''}`}
                            >
                              <input 
                                type="radio" 
                                name={`q-${item.id || idx}`} 
                                id={`q-${item.id || idx}-${oIdx}`} 
                                disabled 
                                checked={showAnswers && isCorrect}
                              />
                              <label htmlFor={`q-${item.id || idx}-${oIdx}`}>
                                {opt} {showAnswers && isCorrect && <span className="correct-label">(Correct Answer)</span>}
                              </label>
                            </div>
                          );
                        })}
                      </div>
                      {showAnswers && (
                        <div className="quiz-item-explanation animate-fade">
                          <strong>Explanation:</strong> {item.ex}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==========================================
   5. COURSE NOTES GENERATOR
   ========================================== */
export function CourseNotesGenerator({ syllabusData, onAddDownload, onGoToUpload }) {
  if (!syllabusData) {
    return <SyllabusWarning onGoToUpload={onGoToUpload} generatorName="Course Notes Generator" />;
  }

  const [topic, setTopic] = useState('Linear Queues: Circular Queue Buffers');
  const [detail, setDetail] = useState('standard');
  const [includeCode, setIncludeCode] = useState(true);

  const { isGenerating, progress, logText, outputGenerated, copied, generatedContent, generateContent, handleCopy, handleDownload } = 
    useAIGenerator('Course Notes', onAddDownload, `CourseNotes_${topic.replace(/\s+/g, '')}.md`);

  const handleGenerate = (e) => {
    e.preventDefault();

    const detailName = 
      detail === 'brief' ? 'a brief revision cheat sheet' : 
      detail === 'standard' ? 'standard reference summary with code snippets' : 'comprehensive detailed chapter notes';

    const systemPrompt = "You are an academic textbook writer. Generate detailed course notes in markdown format. Do not use surrounding ```markdown blocks.";
    
    const prompt = `Here is the course syllabus text:
"""
${syllabusData.syllabusText || "No custom syllabus uploaded."}
"""

Generate textbook style lecture notes for the topic "${topic}" under the course "${syllabusData.subjectFullName}". Detail level should be "${detailName}". Include code snippets in ${includeCode ? 'python/C++ code' : 'pseudocode'} if appropriate. Make sure the content aligns with the context of the syllabus text above.`;

    let fallbackContent = `# Lecture Notes: ${topic}\n`;
    fallbackContent += `**Course**: ${syllabusData.subjectFullName} | **Difficulty**: Undergraduate Core\n`;
    fallbackContent += `**Format**: ${detailName} | **Resource Version**: 2026.1\n\n`;
    fallbackContent += `---\n\n`;

    if (syllabusData.subject === 'CS-414' || topic.toLowerCase().includes('agent') || topic.toLowerCase().includes('ai')) {
      fallbackContent += `## 1. Introduction to ${topic}\n`;
      fallbackContent += `An **Intelligent Agent** is an autonomous entity that perceives its environment through sensors, acts upon that environment using actuators, and directs its activity toward achieving specific goals (rational behavior).\n\n`;
      fallbackContent += `### Core Agent Architecture Components:\n`;
      fallbackContent += `- **Sensors**: Interfaces that capture environmental state inputs (e.g., cameras, text feeds, sensors).\n`;
      fallbackContent += `- **Agent Function / PEAS Framework**: Performance measure, Environment, Actuators, Sensors.\n`;
      fallbackContent += `- **Actuators**: Mechanisms that perform actions to alter the environmental state.\n\n`;
      fallbackContent += `---\n\n`;
      fallbackContent += `## 2. Types of Agent Programs\n`;
      fallbackContent += `1. **Simple Reflex Agents**: Select actions based solely on the current percept, ignoring history.\n`;
      fallbackContent += `2. **Model-Based Reflex Agents**: Maintain an internal state to track unobserved aspects of the current state.\n`;
      fallbackContent += `3. **Goal-Based Agents**: Combine state information with goal descriptions to evaluate actions.\n`;
      fallbackContent += `4. **Utility-Based Agents**: Use a utility function to measure the desirability of different goal states.\n\n`;
      fallbackContent += `--- \n\n`;
      fallbackContent += `## 3. Implementation Example: Simple Reflex Agent (Python)\n`;
      fallbackContent += includeCode ? `\`\`\`python
class SimpleReflexAgent:
    def __init__(self, rules):
        self.rules = rules  # Condition-action rules

    def perceive_and_act(self, current_percept):
        # Match current percept against rules
        state = self.interpret_input(current_percept)
        action = self.rules.get(state, "NO_ACTION")
        return action

    def interpret_input(self, percept):
        return percept.get("status", "DIRTY")

# Example Usage: Vacuum-cleaner agent
vacuum_agent = SimpleReflexAgent({
    "DIRTY": "SUCK",
    "CLEAN": "MOVE_RIGHT"
})
print("Action taken:", vacuum_agent.perceive_and_act({"status": "DIRTY"}))
\`\`\`\n` : `* **Pseudocode**: Read current sensor status -> Match against condition-action table -> Trigger actuator output.\n`;
      fallbackContent += `\n## 4. Key Complexity & Efficiency Metrics\n`;
      fallbackContent += `- **Time Complexity**: O(1) decision lookup per percept step.\n`;
      fallbackContent += `- **Space Complexity**: O(K) where K is rule table size.\n`;
    } else if (syllabusData.subject === 'DS-301' || topic.toLowerCase().includes('data')) {
      fallbackContent += `## 1. Overview of ${topic}\n`;
      fallbackContent += `This module explores data pipelines, statistical exploratory analysis, and predictive modeling for **${topic}**.\n\n`;
      fallbackContent += `## 2. Statistical Analysis & Key Steps\n`;
      fallbackContent += `- **Data Acquisition**: Fetching structured data from APIs or SQL databases.\n`;
      fallbackContent += `- **Data Cleaning**: Imputing missing values using median thresholds.\n`;
      fallbackContent += `- **Visualization**: Plotting correlations with Seaborn and Matplotlib.\n\n`;
      fallbackContent += `---\n\n`;
      fallbackContent += `## 3. Implementation Example (Python)\n`;
      fallbackContent += includeCode ? `\`\`\`python
import pandas as pd
import numpy as np

def analyze_data(df):
    # Impute missing values with median
    return df.fillna(df.median(numeric_only=True))
\`\`\`\n` : `* Load records, handle missing entries, and compute summary metrics.\n`;
    } else {
      fallbackContent += `## 1. Core Principles of ${topic}\n`;
      fallbackContent += `Explores theoretical foundations, data layouts, and algorithmic operations for **${topic}**.\n\n`;
      fallbackContent += `## 2. Key Structural Mechanics\n`;
      fallbackContent += `- **Primary Objective**: Efficient storage and traversal.\n`;
      fallbackContent += `- **Boundary Conditions**: Handling overflow and underflow scenarios.\n\n`;
      fallbackContent += `---\n\n`;
      fallbackContent += `## 3. Code Implementation\n`;
      fallbackContent += includeCode ? `\`\`\`python
# Python Reference Implementation for ${topic}
def execute_module_routine():
    print("Executing ${topic} routine...")
\`\`\`\n` : `* Algorithmic steps for ${topic}.\n`;
    }

    const logs = [
      { progress: 15, text: 'Querying textbook syllabus indexes...' },
      { progress: 50, text: 'Synthesizing syntax algorithms & traces...' },
      { progress: 85, text: 'Compiling structured reading markdown...' }
    ];

    generateContent(prompt, systemPrompt, fallbackContent, logs, 3500);
  };

  return (
    <div className="tab-pane animate-fade">
      <div style={{
        background: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)',
        border: '1px solid #fecdd3',
        borderLeft: '4px solid #dc2626',
        borderRadius: '14px',
        padding: '20px 24px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px'
      }}>
        <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'linear-gradient(135deg,#dc2626,#b91c1c)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(220,38,38,0.3)' }}>
          <BookOpen size={22} color="#fff" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#ffe4e6', color: '#991b1b', padding: '2px 10px', borderRadius: '10px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '6px' }}>📚 REVISION &amp; CHEAT SHEET BUILDER</div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#7f1d1d', margin: '0 0 2px 0' }}>Course Notes Generator</h2>
          <p style={{ color: '#dc2626', fontSize: '12px', margin: 0 }}>Formulate comprehensive lecture summaries, revision cheat sheets, and FAQ databases.</p>
        </div>
      </div>

      <div className="generator-two-column">
        {/* Params Card */}
        <div className="params-card">
          <h3>Parameters</h3>
          <form onSubmit={handleGenerate}>
            <div className="form-group">
              <label className="form-label">Syllabus Context</label>
              <div className="context-static-field">
                <span>📚 {syllabusData.subjectFullName}</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="notes-module">Syllabus Module / Topic</label>
              <select 
                id="notes-module" 
                className="form-control" 
                value={topic} 
                onChange={(e) => setTopic(e.target.value)} 
                disabled={isGenerating}
              >
                {(syllabusData?.modules && syllabusData.modules.length > 0 
                  ? syllabusData.modules 
                  : getModuleOptions(syllabusData?.subject)
                ).map(opt => (
                  <option key={opt.value} value={opt.label || opt.value}>{opt.label || opt.value}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="notes-topic">Custom Sub-topic Keyword (Optional)</label>
              <input
                id="notes-topic"
                type="text"
                className="form-control"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Circular Queue Buffers"
                disabled={isGenerating}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="notes-detail">Level of Detail</label>
              <select id="notes-detail" className="form-control" value={detail} onChange={(e) => setDetail(e.target.value)} disabled={isGenerating}>
                <option value="brief">Brief Revision Guide (Cheat Sheet)</option>
                <option value="standard">Standard Reference Summary & Snippets</option>
                <option value="depth">In-Depth Explanatory Chapter Details</option>
              </select>
            </div>

            <div className="form-group checkbox-row">
              <input
                id="include-code"
                type="checkbox"
                checked={includeCode}
                onChange={(e) => setIncludeCode(e.target.checked)}
                disabled={isGenerating}
              />
              <label htmlFor="include-code" className="form-label checkbox-label">
                Include Code Snippets & Dry-runs
              </label>
            </div>

            <button type="submit" className="btn btn-primary btn-generate" disabled={isGenerating}>
              {isGenerating ? <RefreshCw className="animate-spin" size={16} /> : <Play size={16} />}
              <span>{isGenerating ? 'Compiling Notes...' : 'Generate Notes'}</span>
            </button>
          </form>
        </div>

        {/* Output Workspace */}
        <div className="output-workspace">
          {isGenerating && (
            <div className="generation-loading-state animate-fade">
              <div className="radial-loader"></div>
              <h4>Compiling Lecture Notes</h4>
              <p className="generation-log">{logText}</p>
              <div className="generation-progress-track">
                <div className="generation-progress-fill" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          )}

          {!isGenerating && !outputGenerated && (
            <div className="empty-workspace-state">
              <BookOpen size={48} className="text-light" />
              <h4>No notes generated</h4>
              <p>Configure parameters on the left and click "Generate Notes" to start.</p>
            </div>
          )}

          {!isGenerating && outputGenerated && (
            <div className="output-preview-container animate-fade">
              <div className="output-toolbar">
                <span className="output-tag">✓ Note Sheet Ready</span>
                <div className="toolbar-actions">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => handleCopy(generatedContent)}>
                    {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handleDownload(`CourseNotes_${topic.replace(/\s+/g, '_')}.md`)}>
                    <Download size={14} />
                    <span>Download MD</span>
                  </button>
                </div>
              </div>
              <div className="output-document-body">
                <pre>{generatedContent}</pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
