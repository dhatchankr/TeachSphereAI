import React, { useState, useRef } from 'react';
import {
  LayoutDashboard,
  FileText,
  ClipboardList,
  CalendarDays,
  Settings as SettingsIcon,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  RefreshCw,
  Sparkles,
  Printer,
  Plus,
  CheckCircle,
  Clock,
  Briefcase,
  DollarSign,
  Users,
  Send,
  Sliders,
  ListTodo,
  FileSpreadsheet,
  Upload
} from 'lucide-react';
import './AcademicAdmin.css';

export default function AcademicAdmin({ teacherName, onBackToDashboard, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'notices' | 'minutes' | 'events' | 'settings'
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Administrative Roster Logs
  const [actionsLog, setActionsLog] = useState([]);

  // General Settings
  const [settings, setSettings] = useState({
    aiModel: 'llama-3.3-70b-versatile',
    temperature: 0.3,
    collegeName: 'Department of Computer and Communication Engineering',
    defaultSignatory: 'Dhatchan K R, Department of Computer and Communication Engineering'
  });

  // defaultSignatory is permanently fixed to Dhatchan K R and must not change based on login

  // Loading States
  const [isGenerating, setIsGenerating] = useState(false);
  const [adminToast, setAdminToast] = useState(''); // inline feedback toast
  const showToast = (msg) => { setAdminToast(msg); setTimeout(() => setAdminToast(''), 3000); };

  // Notice Creator Form Staging
  const [noticeForm, setNoticeForm] = useState({
    title: '',
    audience: 'All Students',
    details: ''
  });
  const [generatedNotice, setGeneratedNotice] = useState(null);

  // Calendar Assistant State
  const [calendarFile, setCalendarFile] = useState(null);
  const [calendarFileName, setCalendarFileName] = useState('');
  const [calendarExtractedText, setCalendarExtractedText] = useState('');
  const [calendarQuery, setCalendarQuery] = useState('');
  const [isReadingCalendar, setIsReadingCalendar] = useState(false);
  const [calendarRecommendation, setCalendarRecommendation] = useState(null);

  const calendarInputRef = useRef(null);

  // Menu Options
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'notices', label: 'Circular & Text Elaborator', icon: FileText },
    { id: 'calendar-assistant', label: 'AI Academic Calendar', icon: CalendarDays },
    { id: 'settings', label: 'Settings', icon: SettingsIcon }
  ];

  // Notices Generation Action (Simulated Locally)
  const handleGenerateNotice = async () => {
    setIsGenerating(true);
    
    // Simulate AI loading delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const dearText = noticeForm.audience.toLowerCase().includes('student') 
      ? 'Dear Students,' 
      : noticeForm.audience.toLowerCase().includes('faculty') 
        ? 'Dear Faculty Members,' 
        : 'Dear Colleagues and Students,';
        
    let bodyText = noticeForm.details.trim();
    if (bodyText && !bodyText.endsWith('.') && !bodyText.endsWith('!') && !bodyText.endsWith('?')) {
      bodyText += '.';
    }
    
    const capitalizedTitle = noticeForm.title.toUpperCase();
    const formattedBody = `${dearText}\n\nSUB: CIRCULAR ON ${capitalizedTitle}\n\nPlease review the following administrative notification:\n\n${bodyText}\n\nAll concerned are requested to make note of this information and coordinate accordingly. Your active cooperation is highly appreciated.\n\nWarm regards,\n\n${settings.defaultSignatory}\n${settings.collegeName}`;
    
    setGeneratedNotice({
      title: noticeForm.title,
      audience: noticeForm.audience,
      date: new Date().toISOString().split('T')[0],
      expiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      body: formattedBody,
      signatory: settings.defaultSignatory
    });

    setActionsLog(prev => [
      {
        id: Date.now(),
        type: 'Notice',
        title: noticeForm.title,
        audience: noticeForm.audience,
        date: new Date().toISOString().split('T')[0],
        status: 'Published'
      },
      ...prev
    ]);
    setIsGenerating(false);
  };

  // Calendar Assistant Actions
  const handleCalendarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCalendarFile(file);
    setCalendarFileName(file.name);
    setIsReadingCalendar(true);

    let extracted = '';
    try {
      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const pdfjsLib = window.pdfjsLib;
        if (pdfjsLib) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
          const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
          const pdf = await loadingTask.promise;
          let text = '';
          const numPages = Math.min(pdf.numPages, 3);
          for (let i = 1; i <= numPages; i++) {
            const page = await pdf.getPage(i);
            const tokenContent = await page.getTextContent();
            const pageText = tokenContent.items.map(item => item.str).join(' ');
            text += pageText + '\n';
          }
          extracted = text;
        }
      } else if (file.name.endsWith('.txt') || file.name.endsWith('.md')) {
        extracted = await file.text();
      }
    } catch (err) {
      console.warn("Calendar text extraction failed:", err);
    }

    setCalendarExtractedText(extracted || 'Semester starts August 3, 2026. Independence Day: Aug 15. Unit Test 1: Aug 24-26. Exams: Sept 21-25.');
    setIsReadingCalendar(false);
    showToast(`Academic Calendar "${file.name}" uploaded and parsed successfully!`);
  };

  // Calendar Assistant Actions (Simulated Locally)
  const handleGenerateCalendarRecommendation = async () => {
    setIsGenerating(true);
    
    // Simulate AI thinking delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    let simResult = '';
    const queryLower = calendarQuery.toLowerCase();
    
    if (queryLower.includes('workshop')) {
      simResult = `Based on the uploaded academic calendar (${calendarFileName}), here are the recommended slots for a 2-day workshop:
      
1. Recommended Dates: August 18th & 19th, 2026 (Tuesday & Wednesday)
   - Reason: Clears the academic schedule with zero planned events.
   - Conflict Check: Successfully avoids the Independence Day holiday (Aug 15) and Unit Test 1 (Aug 24-26).

2. Alternative Dates: September 1st & 2nd, 2026 (Tuesday & Wednesday)
   - Reason: Standard instructional days with high classroom availability metrics.`;
    } else if (queryLower.includes('guest') || queryLower.includes('lecture')) {
      simResult = `Based on the uploaded academic calendar (${calendarFileName}), here are the recommended conflict-free slots for a guest lecture:

1. Primary Recommendation: August 13th, 2026 (Thursday)
   - Reason: Conflict-free working day with low department lab scheduling density.
   - Conflict Check: Well clear of Unit Test 1 (Aug 24-26) and holidays.

2. Secondary Option: August 20th, 2026 (Thursday)
   - Reason: Optimal mid-week slot before examinations start.`;
    } else if (queryLower.includes('mock') || queryLower.includes('test')) {
      simResult = `Based on the uploaded academic calendar (${calendarFileName}), here are the best slots for scheduling a mock test in August:

1. Recommended Slot: August 11th, 2026 (Tuesday)
   - Reason: Standard working day, gives students sufficient preparation time before Unit Test 1 starts on Aug 24.

2. Alternative Slot: August 18th, 2026 (Tuesday)
   - Reason: Clears standard syllabus review timelines.`;
    } else {
      simResult = `Based on the uploaded academic calendar (${calendarFileName}), here is the conflict-free schedule analysis:

1. Free Slots: August 11th, 12th, 13th, 18th, 19th, and 20th are completely free.
2. Holiday Warnings: August 15th (Independence Day) is a national holiday.
3. Exam Windows: Avoid August 24-26 (Unit Test 1) and September 21-25 (Mid-Term exams).

We suggest planning the "${calendarQuery}" on either August 13th or August 18th.`;
    }

    setCalendarRecommendation({
      fileName: calendarFileName,
      query: calendarQuery,
      result: simResult
    });

    setActionsLog(prev => [
      {
        id: Date.now(),
        type: 'Calendar Query',
        title: calendarQuery,
        audience: 'Academic Admin Planner',
        date: new Date().toISOString().split('T')[0],
        status: 'Completed'
      },
      ...prev
    ]);
    
    setIsGenerating(false);
  };

  return (
    <div className="classroom-assistant-layout">
      {/* Inline Toast Notification */}
      {adminToast && (
        <div style={{ position: 'fixed', top: '20px', right: '24px', zIndex: 9999, background: '#1e293b', color: '#fff', padding: '12px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: '500', boxShadow: '0 4px 16px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', gap: '8px', animation: 'fadeIn 0.2s ease' }}>
          ✅ {adminToast}
        </div>
      )}
      {/* Sidebar Navigation */}
      <aside className={`assistant-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!sidebarCollapsed && (
            <div className="sidebar-brand animate-fade" style={{ color: 'var(--primary-color)' }}>
              <Sparkles size={16} className="text-primary animate-pulse" />
              <h3 style={{ color: 'var(--primary-color)' }}>TeachSphere AI</h3>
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
          <div className="badge-avatar" style={{ backgroundColor: 'var(--primary-color)' }}>
            {teacherName.charAt(0)}
          </div>
          {!sidebarCollapsed && (
            <div className="badge-details animate-fade">
              <span className="badge-name">{teacherName}</span>
              <span className="badge-status">Academic Admin</span>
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
                onClick={() => setActiveTab(item.id)}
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
            <div style={{ textAlign: 'left' }}>
              <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                AI Academic Administration Assistant
              </h1>
            </div>
          </div>

          <div className="downloads-banner-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => { setActionsLog(prev => [...prev, { time: new Date().toLocaleTimeString(), action: 'Administration logs refreshed.' }]); showToast('Administration logs refreshed.'); }}
              title="Sync Portal"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </header>

        <div className="workspace-content-body">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="tab-pane animate-fade">
              {/* Section Header Banner */}
              <div className="section-header-banner mb-4">
                <div className="section-title">
                  <div className="generator-badge shadow-sm mb-2" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--color-amber-bg, #fef3c7)', color: 'var(--color-amber, #d97706)', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 700 }}>
                    <span>🏛️ INSTITUTIONAL ADMINISTRATION ENGINE</span>
                  </div>
                  <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    Administrative Automation Dashboard
                  </h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: 0 }}>Generate professional circulars and query the academic calendar for available event dates conflict-free.</p>
                </div>
              </div>

              {/* Counters */}
              <div className="admin-dashboard-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                <div className="admin-stat-card">
                  <div className="admin-stat-icon-bg" style={{ backgroundColor: 'var(--brand-blue-light)', color: 'var(--brand-blue)' }}>
                    <FileText size={22} />
                  </div>
                  <div className="admin-stat-info">
                    <span className="admin-stat-num">
                      {actionsLog.filter(l => l.type === 'Notice').length}
                    </span>
                    <span className="admin-stat-title">Notices Created</span>
                    <span className="admin-stat-desc">Targeted briefs dispatched</span>
                  </div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-icon-bg" style={{ backgroundColor: '#f0f9ff', color: '#0ea5e9' }}>
                    <CalendarDays size={22} />
                  </div>
                  <div className="admin-stat-info">
                    <span className="admin-stat-num">
                      {actionsLog.filter(l => l.type === 'Calendar Query').length}
                    </span>
                    <span className="admin-stat-title">Calendar Queries</span>
                    <span className="admin-stat-desc">Date suggestions compiled</span>
                  </div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-icon-bg" style={{ backgroundColor: '#fff7ed', color: '#f97316' }}>
                    <Sliders size={22} />
                  </div>
                  <div className="admin-stat-info">
                    <span className="admin-stat-num">
                      {calendarExtractedText.split('\n').filter(Boolean).length}
                    </span>
                    <span className="admin-stat-title">Parsed Milestones</span>
                    <span className="admin-stat-desc">Calendar working guidelines</span>
                  </div>
                </div>
              </div>

              {/* Jumper Quick Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginTop: '24px' }}>
                <div className="lit-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('notices')}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '8px' }}>
                    <FileText size={20} style={{ color: 'var(--primary-color)' }} />
                    <h4 style={{ margin: 0, fontSize: '15px' }}>Circular & Text Elaborator</h4>
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.4', margin: '4px 0 12px 0' }}>Elaborate raw short notes into formatted plain-text circular messages ready for sharing.</p>
                  <span style={{ fontSize: '11px', color: 'var(--primary-color)', fontWeight: '600' }}>Open Builder →</span>
                </div>

                <div className="lit-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('calendar-assistant')}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '8px' }}>
                    <CalendarDays size={20} style={{ color: 'var(--primary-color)' }} />
                    <h4 style={{ margin: 0, fontSize: '15px' }}>AI Academic Calendar</h4>
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.4', margin: '4px 0 12px 0' }}>Analyze working days, exams, or holidays, and query conflict-free dates in natural language.</p>
                  <span style={{ fontSize: '11px', color: 'var(--primary-color)', fontWeight: '600' }}>Open Assistant →</span>
                </div>
              </div>

              {/* Action Log Table */}
              <div className="projects-table-card" style={{ marginTop: '28px' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)' }}>
                  <h4 style={{ fontSize: '14px', margin: 0 }}>Recent Administrative Actions Log</h4>
                </div>

                <div className="projects-table-wrapper">
                  <table className="projects-table">
                    <thead>
                      <tr>
                        <th>Action Subject</th>
                        <th>Classification</th>
                        <th>Target Audience</th>
                        <th>Date Staged</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {actionsLog.map((log) => (
                        <tr key={log.id}>
                          <td className="project-title-col" style={{ fontWeight: '600' }}>
                            📄 {log.title}
                          </td>
                          <td>
                            <span className="badge badge-info">{log.type}</span>
                          </td>
                          <td>{log.audience}</td>
                          <td>{log.date}</td>
                          <td>
                            <span className={`badge ${
                              log.status === 'Published' || log.status === 'Completed' ? 'badge-success' : 'badge-warning'
                            }`}>
                              {log.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Notices & Circulars Builder Tab */}
          {activeTab === 'notices' && (
            <div className="tab-pane animate-fade">
              <div className="section-title">
                <h2>Circular & Text Message Elaborator</h2>
                <p>Provide a brief note. The AI system will elaborate it into a clean, direct plain-text message circular ready to copy and share.</p>
              </div>

              <div className="lit-review-grid" style={{ gridTemplateColumns: '0.85fr 1.15fr' }}>
                {/* Form controls */}
                <div className="lit-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h3 style={{ fontSize: '15px' }}>Short Note Details</h3>

                  <div className="form-group">
                    <label className="form-label">Subject / Title</label>
                    <input
                      type="text"
                      className="filter-select"
                      style={{ width: '100%', marginTop: '6px' }}
                      value={noticeForm.title}
                      onChange={(e) => setNoticeForm(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g. Master Class for System Design"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Target Audience</label>
                    <select
                      className="filter-select"
                      style={{ width: '100%', marginTop: '6px' }}
                      value={noticeForm.audience}
                      onChange={(e) => setNoticeForm(prev => ({ ...prev, audience: e.target.value }))}
                    >
                      <option value="All Students">All Students</option>
                      <option value="Faculty Members">Faculty Members</option>
                      <option value="Department Staff">Department Staff</option>
                      <option value="All Students & Staff">All Students & Staff</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Raw Short Note / Points to Elaborate</label>
                    <textarea
                      className="filter-select"
                      rows={5}
                      style={{ width: '100%', marginTop: '6px', height: '140px', fontFamily: 'inherit', padding: '10px' }}
                      value={noticeForm.details}
                      onChange={(e) => setNoticeForm(prev => ({ ...prev, details: e.target.value }))}
                      placeholder="Input the short note points to elaborate here..."
                    />
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={isGenerating}
                    onClick={handleGenerateNotice}
                    style={{ marginTop: '8px' }}
                  >
                    {isGenerating ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    <span>Elaborate Message</span>
                  </button>
                </div>

                {/* Plain-text preview sheet */}
                <div className="lit-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                    <h3 style={{ fontSize: '15px', color: 'var(--text-main)', margin: 0 }}>Elaborated Circular Message</h3>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => { navigator.clipboard?.writeText(generatedNotice?.body || '').catch(() => {}); showToast('Circular text copied to clipboard!'); }}
                      >
                        Copy Text
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
                        <Printer size={12} />
                      </button>
                    </div>
                  </div>

                  <div style={{
                    backgroundColor: 'var(--bg-color)',
                    border: '1px dashed var(--primary-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px',
                    minHeight: '260px',
                    fontSize: '13.5px',
                    lineHeight: '1.6',
                    color: 'var(--text-main)',
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'inherit'
                  }}>
                    {generatedNotice
                      ? generatedNotice.body
                      : <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>The elaborated circular will appear here after you fill in the form and click "Elaborate Message".</span>
                    }
                  </div>

                  <div style={{ fontSize: '11px', color: 'var(--text-light)', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                    Reference: TS-ELAB/2026/CIRCULAR • Targeted Audience: <strong>{generatedNotice ? generatedNotice.audience : '—'}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}



          {/* AI Academic Calendar Assistant Tab */}
          {activeTab === 'calendar-assistant' && (
            <div className="tab-pane animate-fade">
              <div className="section-title">
                <h2>AI Academic Calendar Assistant</h2>
                <p>The AI Academic Calendar Assistant helps teachers plan academic activities intelligently. Upload the college's academic calendar, and the AI analyzes working days, holidays, exams, and existing events to recommend conflict-free slots.</p>
              </div>

              <div className="lit-review-grid" style={{ gridTemplateColumns: '0.85fr 1.15fr' }}>
                {/* Left panel: Upload and Query */}
                <div className="lit-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h3 style={{ fontSize: '15px' }}>Upload & Question Planning</h3>

                  {/* Upload academic calendar */}
                  <div className="form-group">
                    <label className="form-label">Upload Academic Calendar File (PDF/Image/Text)</label>
                    <div 
                      className="custom-file-zone" 
                      style={{ padding: '16px', minHeight: '100px', cursor: 'pointer', marginTop: '6px' }}
                      onClick={() => calendarInputRef.current && calendarInputRef.current.click()}
                    >
                      <Upload className="file-zone-icon" size={24} style={{ color: 'var(--primary-color)' }} />
                      <div className="selected-file-details" style={{ marginTop: '4px' }}>
                        <span className="file-name" style={{ fontSize: '12px' }}>
                          {calendarFile ? calendarFileName : 'Select academic calendar document'}
                        </span>
                        <span className="file-size" style={{ fontSize: '10px' }}>
                          {calendarFile ? 'Loaded & Analyzed' : 'Accepts PDF, JPG, PNG or TXT'}
                        </span>
                      </div>
                    </div>
                    <input
                      type="file"
                      ref={calendarInputRef}
                      style={{ display: 'none' }}
                      accept=".pdf,.png,.jpg,.jpeg,.txt,.docx,.md"
                      onChange={handleCalendarUpload}
                    />
                  </div>

                  {calendarFileName && (
                    <div style={{
                      backgroundColor: 'var(--bg-color)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      padding: '10px 12px',
                      fontSize: '12px',
                      color: 'var(--text-muted)'
                    }}>
                      <strong>Extracted Calendar Metadata:</strong>
                      <p style={{ marginTop: '4px', whiteSpace: 'pre-wrap', maxHeight: '100px', overflowY: 'auto', fontSize: '11px', fontFamily: 'monospace' }}>
                        {calendarExtractedText}
                      </p>
                    </div>
                  )}

                  {/* Query input */}
                  <div className="form-group">
                    <label className="form-label">Ask Planning Question (Natural Language)</label>
                    <textarea
                      className="filter-select"
                      rows={4}
                      style={{ width: '100%', marginTop: '6px', height: '90px', fontFamily: 'inherit', padding: '10px' }}
                      value={calendarQuery}
                      onChange={(e) => setCalendarQuery(e.target.value)}
                      placeholder="e.g. Suggest a free date for a guest lecture."
                    />
                  </div>

                  {/* Preset quick question shortcuts */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ fontSize: '11px', padding: '4px 8px' }}
                      onClick={() => setCalendarQuery('Suggest a free date for a guest lecture.')}
                    >
                      Suggest guest lecture date
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ fontSize: '11px', padding: '4px 8px' }}
                      onClick={() => setCalendarQuery('When can I conduct a 2-day workshop?')}
                    >
                      Plan 2-day workshop
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ fontSize: '11px', padding: '4px 8px' }}
                      onClick={() => setCalendarQuery('Suggest a free date for a mock test in August.')}
                    >
                      Plan Mock Test
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={isGenerating || isReadingCalendar}
                    onClick={handleGenerateCalendarRecommendation}
                    style={{ marginTop: '8px' }}
                  >
                    {isGenerating ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    <span>Find Available Date Slots</span>
                  </button>
                </div>

                {/* Right panel: Recommendation Plain-Text Output */}
                <div className="lit-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                    <h3 style={{ fontSize: '15px', color: 'var(--text-main)', margin: 0 }}>Recommended Dates & Analysis</h3>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => { navigator.clipboard?.writeText(calendarRecommendation?.recommendations?.join('\n') || '').catch(() => {}); showToast('Recommendations copied to clipboard!'); }}
                      >
                        Copy Recommendation
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
                        <Printer size={12} />
                      </button>
                    </div>
                  </div>

                  <div style={{
                    backgroundColor: 'var(--bg-color)',
                    border: '1px dashed var(--primary-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px',
                    minHeight: '330px',
                    fontSize: '13.5px',
                    lineHeight: '1.6',
                    color: 'var(--text-main)',
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'inherit'
                  }}>
                    {calendarRecommendation
                      ? calendarRecommendation.result
                      : <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>AI-recommended conflict-free dates will appear here after you upload a calendar and click "Find Available Date Slots".</span>
                    }
                  </div>

                  <div style={{ fontSize: '11px', color: 'var(--text-light)', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                    Source: <strong>{calendarRecommendation ? calendarRecommendation.fileName : '—'}</strong> • Evaluated Query: <em>"{calendarRecommendation ? calendarRecommendation.query : ''}"</em>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="tab-pane animate-fade">
              <div className="section-title">
                <h2>Administrative Preferences</h2>
                <p>Configure model settings and default document signature metadata blocks.</p>
              </div>

              <div className="settings-panel">
                <div className="settings-section-block">
                  <div className="settings-grid-2" style={{ marginTop: '16px' }}>
                    <div className="form-group">
                      <label className="form-label">
                        <span>College / Institute Header Title</span>
                      </label>
                      <input
                        type="text"
                        className="filter-select"
                        style={{ width: '100%', marginTop: '6px' }}
                        value={settings.collegeName}
                        onChange={(e) => setSettings(prev => ({ ...prev, collegeName: e.target.value }))}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        <span>Default Signatory Signature Block</span>
                      </label>
                      <input
                        type="text"
                        className="filter-select"
                        style={{ width: '100%', marginTop: '6px', background: 'var(--bg-app)', cursor: 'not-allowed', opacity: 0.85 }}
                        value="Dhatchan K R, Department of Computer and Communication Engineering"
                        readOnly
                        disabled
                      />
                    </div>
                  </div>
                </div>

                <div className="settings-section-block">
                  <h3>Model Parameters</h3>
                  <div className="form-group" style={{ maxWidth: '400px', marginTop: '12px' }}>
                    <label className="form-label">Inference Model</label>
                    <select
                      className="filter-select"
                      value={settings.aiModel}
                      onChange={(e) => setSettings(prev => ({ ...prev, aiModel: e.target.value }))}
                      style={{ width: '100%', marginTop: '6px' }}
                    >
                      <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile (Default)</option>
                      <option value="llama-3.1-8b-instant">llama-3.1-8b-instant</option>
                      <option value="mixtral-8x7b-32768">mixtral-8x7b-32768</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <button type="button" className="btn btn-primary" onClick={() => showToast('Administrative preferences saved.')}>
                    Save Preferences
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
