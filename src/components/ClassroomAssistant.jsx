import React, { useState, useRef, useEffect } from 'react';
import { 
  LayoutDashboard, 
  UploadCloud, 
  CalendarDays, 
  Presentation, 
  FileEdit, 
  HelpCircle, 
  BookOpen, 
  Download, 
  Settings, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  FileUp,
  Loader2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Info
} from 'lucide-react';
import { 
  LessonPlanGenerator, 
  PPTGenerator, 
  AssignmentGenerator, 
  QuizGenerator, 
  CourseNotesGenerator 
} from './Generators';
import { useCoordinator } from '../orchestrator/CoordinatorContext';
import { EVENTS } from '../orchestrator/EventBus';

export default function ClassroomAssistant({ teacherName, onBackToDashboard, onLogout }) {
  const { dispatch } = useCoordinator();
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'lessons' | 'ppt' | 'assignments' | 'quizzes' | 'notes' | 'downloads' | 'settings'
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  // Upload States
  const [subject, setSubject] = useState('');
  const [semester, setSemester] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatusText, setUploadStatusText] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [syllabusText, setSyllabusText] = useState('');
  const [uploadedModules, setUploadedModules] = useState(null);
  
  const fileInputRef = useRef(null);
  const workerRef = useRef(null);
  const loggerRef = useRef(null);

  useEffect(() => {
    // Warm-up Tesseract OCR Worker on mount to make OCR uploads instant
    const initWorker = async () => {
      try {
        const Tesseract = window.Tesseract;
        if (Tesseract && !workerRef.current) {
          console.log("Warm-booting Tesseract OCR Worker...");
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

  // Form selections check
  const isFormValid = subject && semester && selectedFile;

  // Handle File Choose (PDF and Images)
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setUploadedModules(null);
    if (file && (file.type === 'application/pdf' || file.type.startsWith('image/'))) {
      setSelectedFile(file);
    } else if (file) {
      console.warn('Invalid file type for syllabus upload. Only PDF or image files are accepted.');
      setSelectedFile(null);
    }
  };

  // Trigger file input
  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  // Simulate Upload Syllabus and parse PDF text
  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIsUploading(true);
    setUploadProgress(0);
    setUploadSuccess(false);

    let extractedText = '';
    try {
      if (selectedFile.type.startsWith('image/')) {
        setUploadStatusText('Initializing OCR Engine...');
        setUploadProgress(10);

        // Update progress callback dynamically
        loggerRef.current = (m) => {
          if (m.status === 'recognizing text') {
            const pct = Math.round(m.progress * 100);
            setUploadProgress(Math.min(80, 15 + Math.round(pct * 0.65)));
            setUploadStatusText(`OCR: Extracting text from image... ${pct}%`);
          } else {
            setUploadStatusText(`OCR: ${m.status}...`);
          }
        };

        // Reuse warmed worker, or initialize lazily if not ready
        let worker = workerRef.current;
        if (!worker) {
          const Tesseract = window.Tesseract;
          if (Tesseract) {
            worker = await Tesseract.createWorker('eng', 1, {
              logger: (m) => {
                if (loggerRef.current) {
                  loggerRef.current(m);
                }
              }
            });
            workerRef.current = worker;
          }
        }

        if (worker) {
          const result = await worker.recognize(selectedFile);
          extractedText = result.data.text;
        } else {
          extractedText = "OCR engine could not be loaded. Please ensure you are connected to the internet.";
        }

        loggerRef.current = null;
      } else {
        // PDF path
        setUploadStatusText('Reading PDF pages...');
        setUploadProgress(10);
        const arrayBuffer = await selectedFile.arrayBuffer();
        const pdfjsLib = window.pdfjsLib;
        if (pdfjsLib) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
          const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
          const pdf = await loadingTask.promise;
          let text = '';
          const numPages = Math.min(pdf.numPages, 10); // Limit to 10 pages for speed/size
          for (let i = 1; i <= numPages; i++) {
            const page = await pdf.getPage(i);
            const tokenContent = await page.getTextContent();
            const pageText = tokenContent.items.map(item => item.str).join(' ');
            text += pageText + '\n';
          }
          extractedText = text;
        }
      }
    } catch (err) {
      console.error("Text extraction error:", err);
    }

    let extractedModules = null;
    try {
      if (extractedText && extractedText.trim()) {
        setUploadStatusText('AI: Extracting units and modules from syllabus...');
        setUploadProgress(85);
        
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
                content: 'You are an academic curriculum parser. Read the syllabus text and extract the list of units or modules. Format the output strictly as a JSON array of objects, where each object has: "value" (e.g. "Module 1", "Module 2") and "label" (e.g. "Module 1: Title & Key Themes"). Return ONLY the raw JSON array, no markdown wrappers, no ```json blocks. Maximum 6 modules.'
              },
              {
                role: 'user',
                content: `Here is the syllabus text:\n"""\n${extractedText}\n"""`
              }
            ],
            temperature: 0.2
          })
        });

        if (response.ok) {
          const data = await response.json();
          let content = data.choices[0].message.content.trim();
          if (content.startsWith('```')) {
            content = content.replace(/^```[a-zA-Z]*\n/, '').replace(/\n```$/, '');
          }
          const parsed = JSON.parse(content);
          if (Array.isArray(parsed) && parsed.length > 0) {
            extractedModules = parsed;
          }
        }
      }
    } catch (err) {
      console.warn("AI module extraction failed, using defaults.", err);
    }

    setUploadProgress(95);
    setUploadStatusText('Generating vector index database...');

    setTimeout(() => {
      setUploadProgress(100);
      setUploadStatusText('Syllabus analyzed successfully!');
      setTimeout(() => {
        setIsUploading(false);
        setUploadSuccess(true);
        setUploadedFileName(selectedFile.name);
        setSyllabusText(extractedText || `Syllabus for Subject: ${subjectNameLookup[subject] || subject}`);
        setUploadedModules(extractedModules);

        // ── CSKG: Publish rubric scaffold so Grading Engine can see this assignment ──
        const assignmentId = `classroom-${subject}-${Date.now()}`;
        dispatch(EVENTS.RUBRIC_GENERATED, {
          assignmentId,
          title: `${subjectNameLookup[subject] || subject} — Assignment`,
          criteria: [
            { name: 'Content Accuracy',     maxMarks: 25, description: 'Factual correctness and relevance to the syllabus topic.' },
            { name: 'Understanding & Depth', maxMarks: 25, description: 'Demonstrates conceptual understanding beyond surface recall.' },
            { name: 'Structure & Clarity',  maxMarks: 20, description: 'Logical flow, headings, and clarity of expression.' },
            { name: 'Examples & Evidence',  maxMarks: 20, description: 'Appropriate examples, diagrams, or cited references.' },
            { name: 'Formatting & Grammar', maxMarks: 10, description: 'Proper grammar, spelling, and document formatting.' },
          ]
        }, 'ClassroomAssistant');
        // ──────────────────────────────────────────────────────────────────────────
      }, 600);
    }, 1000);
  };

  // Mock downloads count & profile setting stub
  const [downloads, setDownloads] = useState([
    { name: 'Syllabus_Analyzed_Index.json', type: 'JSON Index', size: '14 KB', date: 'Just now' }
  ]);

  // Sidebar Menu Items config
  const menuItems = [
    { id: 'upload', label: 'Upload Syllabus', icon: UploadCloud },
    { id: 'lessons', label: 'Lesson Plans', icon: CalendarDays },
    { id: 'ppt', label: 'PPT Generator', icon: Presentation },
    { id: 'assignments', label: 'Assignments', icon: FileEdit },
    { id: 'quizzes', label: 'Quiz Generator', icon: HelpCircle },
  ];

  // Helper to trigger navigation via tab click
  const handleMenuClick = (item) => {
    if (item.action) {
      item.action();
    } else {
      setActiveTab(item.id);
    }
  };

  const addDownloadItem = (name, type, size) => {
    const newItem = {
      name,
      type,
      size,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', Today'
    };
    setDownloads(prev => [newItem, ...prev]);
  };

  // Subject code lookup mapping
  const subjectNameLookup = {
    'CS-301': 'Data Structures and Algorithms',
    'CS-302': 'Database Management Systems',
    'CS-414': 'Artificial Intelligence & Machine Learning (AIML)',
    'CS-402': 'Operating Systems & Virtualization',
    'CS-501': 'Modern Web Application Engineering',
    'DS-301': 'Introduction to Data Science'
  };

  const activeSubjectName = subjectNameLookup[subject] || 'Subject';

  // Render Page Content based on tab
  const renderTabContent = () => {
    const syllabusData = uploadSuccess ? {
      fileName: uploadedFileName,
      subject,
      subjectFullName: activeSubjectName,
      semester,
      syllabusText,
      modules: uploadedModules
    } : null;

    switch (activeTab) {
      case 'upload':
        return (
          <div className="tab-pane animate-fade">
            {/* Section Header */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--brand-blue-light)', color: 'var(--brand-blue)', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 700, marginBottom: '10px' }}>
                <UploadCloud size={12} />
                <span>📚 SYLLABUS CONFIGURATION</span>
              </div>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 4px 0' }}>Upload Course Syllabus</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: 0 }}>Configure course details and upload a PDF syllabus to power the AI content generators.</p>
            </div>

            <div className="upload-container-grid">
              {/* Form Card */}
              <div className="upload-card">
                <form onSubmit={handleUploadSubmit}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="subject-select">Subject</label>
                    <select
                      id="subject-select"
                      className="form-control"
                      value={subject}
                      onChange={(e) => {
                        setSubject(e.target.value);
                        setUploadedModules(null);
                        setSelectedFile(null);
                        setUploadSuccess(false);
                      }}
                      disabled={isUploading || uploadSuccess}
                      required
                    >
                      <option value="">Select Subject...</option>
                      <option value="CS-301">CS-301: Data Structures and Algorithms</option>
                      <option value="CS-302">CS-302: Database Management Systems</option>
                      <option value="CS-414">CS-414: Artificial Intelligence & Machine Learning (AIML)</option>
                      <option value="CS-402">CS-402: Operating Systems & Virtualization</option>
                      <option value="CS-501">CS-501: Modern Web Application Engineering</option>
                      <option value="DS-301">DS-301: Introduction to Data Science</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="semester-select">Semester</label>
                    <select
                      id="semester-select"
                      className="form-control"
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      disabled={isUploading || uploadSuccess}
                      required
                    >
                      <option value="">Select Semester...</option>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                        <option key={sem} value={`Semester ${sem}`}>{`Semester ${sem}`}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Syllabus PDF or Image File</label>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="application/pdf, image/*"
                      style={{ display: 'none' }}
                      disabled={isUploading || uploadSuccess}
                    />
                    
                    <div 
                      className={`custom-file-zone ${selectedFile ? 'file-selected' : ''} ${uploadSuccess ? 'disabled' : ''}`}
                      onClick={() => !isUploading && !uploadSuccess && triggerFileInput()}
                    >
                      <FileUp className="file-zone-icon" size={32} />
                      {selectedFile ? (
                        <div className="selected-file-details">
                          <span className="file-name">{selectedFile.name}</span>
                          <span className="file-size">{(selectedFile.size / 1024).toFixed(1)} KB</span>
                        </div>
                      ) : (
                        <div className="file-zone-text">
                          <span className="text-highlight">Choose PDF / Image</span>
                          <span className="text-muted"> or drag & drop syllabus file here</span>
                        </div>
                      )}
                    </div>
                    
                    <div style={{ marginTop: '8px', fontSize: '12px', textAlign: 'left' }}>
                      <span className="text-muted">Don't have a syllabus? </span>
                      <a 
                        href={subject === 'DS-301' ? "/DataScience_Syllabus.pdf" : "/DataStructures_Syllabus.pdf"} 
                        download={subject === 'DS-301' ? "DataScience_Syllabus.pdf" : "DataStructures_Syllabus.pdf"} 
                        className="text-highlight" 
                        style={{ fontWeight: '600', textDecoration: 'underline' }}
                      >
                        Download Sample ({subject === 'DS-301' ? 'Data Science' : 'Data Structures'})
                      </a>
                    </div>
                  </div>

                  {/* Progress Bar during Upload */}
                  {isUploading && (
                    <div className="upload-progress-container animate-fade">
                      <div className="progress-bar-track">
                        <div className="progress-bar-fill" style={{ width: `${uploadProgress}%` }}></div>
                      </div>
                      <div className="progress-bar-meta">
                        <span className="progress-status-text">
                          <Loader2 size={14} className="animate-spin text-primary" />
                          {uploadStatusText}
                        </span>
                        <span className="progress-percentage">{uploadProgress}%</span>
                      </div>
                    </div>
                  )}

                  {/* Success State */}
                  {uploadSuccess && (
                    <div className="upload-success-container animate-fade">
                      <div className="success-banner">
                        <div className="success-banner-icon-bg">✅</div>
                        <div className="success-banner-body">
                          <h4>Syllabus Uploaded Successfully</h4>
                          <p>{uploadedFileName}</p>
                        </div>
                      </div>
                      <button 
                        type="button" 
                        className="btn btn-outline btn-reset-upload"
                        onClick={() => {
                          setUploadSuccess(false);
                          setSelectedFile(null);
                          setSubject('');
                          setSemester('');
                        }}
                      >
                        Upload Another Syllabus
                      </button>
                    </div>
                  )}

                  {!uploadSuccess && (
                    <button 
                      type="submit" 
                      className="btn btn-primary btn-upload-submit"
                      disabled={!isFormValid || isUploading}
                    >
                      {isUploading ? 'Analyzing Syllabus...' : 'Upload & Initialize AI'}
                    </button>
                  )}
                </form>
              </div>

              {/* Right Info / Status Panel */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Syllabus Required Notice */}
                {!uploadSuccess ? (
                  <div style={{
                    background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
                    border: '1px solid #bfdbfe',
                    borderRadius: '14px',
                    padding: '20px',
                    boxShadow: '0 2px 12px rgba(37,99,235,0.08)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                      <div style={{ width: 36, height: 36, borderRadius: '10px', background: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Sparkles size={18} color="#fff" />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '14px', color: '#1e3a8a' }}>Syllabus Required</div>
                        <div style={{ fontSize: '11px', color: '#3b82f6', fontWeight: 500 }}>AI Knowledge Initialization</div>
                      </div>
                    </div>
                    <p style={{ fontSize: '13px', color: '#1d4ed8', lineHeight: '1.6', margin: '0 0 14px 0' }}>
                      The AI needs a course syllabus to extract module information, map keywords, and generate contextually accurate material for your classroom.
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {[
                        { icon: '①', text: 'Select subject & semester' },
                        { icon: '②', text: 'Upload a PDF or image syllabus' },
                        { icon: '③', text: 'AI extracts modules & unlocks all generators' }
                      ].map((step, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '12px', color: '#1e40af' }}>
                          <span style={{ background: '#bfdbfe', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                          <span style={{ lineHeight: '1.5' }}>{step.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div style={{
                    background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                    border: '1px solid #6ee7b7',
                    borderRadius: '14px',
                    padding: '20px',
                    boxShadow: '0 2px 12px rgba(10,185,129,0.08)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                      <div style={{ width: 36, height: 36, borderRadius: '10px', background: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <BookOpen size={18} color="#fff" />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '14px', color: '#065f46' }}>AI Knowledge Active</div>
                        <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 500 }}>{activeSubjectName}</div>
                      </div>
                    </div>
                    <p style={{ fontSize: '12px', color: '#047857', lineHeight: '1.6', margin: 0 }}>
                      All 5 content generators are unlocked. Select any generator from the tabs above to begin creating curriculum materials.
                    </p>
                  </div>
                )}

                {/* Generator Quick Access */}
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)', borderRadius: '14px', padding: '16px', boxShadow: 'var(--shadow-card)' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>Available Generators</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {[
                      { icon: CalendarDays, label: 'Lesson Plan', tab: 'lessons', color: '#0284c7' },
                      { icon: Presentation, label: 'PPT Slides', tab: 'ppt', color: '#7c3aed' },
                      { icon: FileEdit, label: 'Assignment', tab: 'assignments', color: '#d97706' },
                      { icon: HelpCircle, label: 'Quiz', tab: 'quizzes', color: '#059669' },
                      { icon: BookOpen, label: 'Course Notes', tab: 'notes', color: '#dc2626' },
                    ].map(({ icon: Icon, label, tab, color }) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => uploadSuccess && setActiveTab(tab)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '10px',
                          padding: '8px 12px', borderRadius: '8px',
                          background: uploadSuccess ? 'var(--bg-app)' : 'transparent',
                          border: `1px solid ${uploadSuccess ? 'var(--border-default)' : 'transparent'}`,
                          cursor: uploadSuccess ? 'pointer' : 'not-allowed',
                          opacity: uploadSuccess ? 1 : 0.45,
                          transition: 'all 0.15s', textAlign: 'left', width: '100%'
                        }}
                      >
                        <div style={{ width: 28, height: 28, borderRadius: '7px', background: color + '18', color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Icon size={14} />
                        </div>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: uploadSuccess ? 'var(--text-primary)' : 'var(--text-muted)' }}>{label}</span>
                        {uploadSuccess && <ArrowRight size={13} style={{ marginLeft: 'auto', color: 'var(--text-subtle)' }} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'lessons':
        return <LessonPlanGenerator syllabusData={syllabusData} onAddDownload={addDownloadItem} onGoToUpload={() => setActiveTab('upload')} />;
      case 'ppt':
        return <PPTGenerator syllabusData={syllabusData} onAddDownload={addDownloadItem} onGoToUpload={() => setActiveTab('upload')} />;
      case 'assignments':
        return <AssignmentGenerator syllabusData={syllabusData} onAddDownload={addDownloadItem} onGoToUpload={() => setActiveTab('upload')} />;
      case 'quizzes':
        return <QuizGenerator syllabusData={syllabusData} onAddDownload={addDownloadItem} onGoToUpload={() => setActiveTab('upload')} />;
      case 'notes':
        return <CourseNotesGenerator syllabusData={syllabusData} onAddDownload={addDownloadItem} onGoToUpload={() => setActiveTab('upload')} />;
      case 'downloads':
        return (
          <div className="tab-pane animate-fade">
            <div className="section-title">
              <h2>Downloads Workspace</h2>
              <p>Retrieve all AI-generated curriculum artifacts exported during your session.</p>
            </div>
            
            <div className="downloads-card-container">
              {downloads.length > 0 ? (
                <div className="downloads-table-wrapper">
                  <table className="downloads-table">
                    <thead>
                      <tr>
                        <th>Artifact Name</th>
                        <th>Type</th>
                        <th>File Size</th>
                        <th>Created At</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {downloads.map((item, index) => (
                        <tr key={index}>
                          <td className="dl-name">📄 {item.name}</td>
                          <td className="dl-type">{item.type}</td>
                          <td className="dl-size">{item.size}</td>
                          <td className="dl-date">{item.date}</td>
                          <td>
                            <a href="#" className="dl-link-btn" onClick={(e) => { e.preventDefault(); console.log(`Download initiated for: ${item.name}`); }}>
                              Download
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <Download size={48} className="text-light" />
                  <h4>No files available</h4>
                  <p>Generate some lesson materials, slides, or quizzes first to see them ready for download here.</p>
                </div>
              )}
            </div>
          </div>
        );
      default:
        return <div>Tab not found</div>;
    }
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
          <div className="badge-avatar">{teacherName.charAt(0)}</div>
          {!sidebarCollapsed && (
            <div className="badge-details animate-fade">
              <span className="badge-name">{teacherName}</span>
              <span className="badge-status">Active Session</span>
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
        <header className="workspace-header animate-slide">
          <div className="workspace-title-row">
            <h1>AI Smart Classroom Assistant</h1>
            {uploadSuccess && (
              <div className="active-syllabus-tag animate-fade">
                <span className="dot"></span>
                <span>Active Syllabus: {activeSubjectName} ({semester})</span>
              </div>
            )}
          </div>
        </header>

        <div className="workspace-content-body">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
}
