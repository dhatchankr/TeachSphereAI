// src/components/MentorshipAgent.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard, HeartHandshake, Users, BookOpen, FileText,
  LogOut, ChevronLeft, ChevronRight, ArrowLeft, Sparkles,
  Loader2, AlertTriangle, CheckCircle, Send, Download, RefreshCw,
  Heart, MessageSquare, ClipboardList, History
} from 'lucide-react';
import { useCoordinator } from '../orchestrator/CoordinatorContext';
import { EVENTS } from '../orchestrator/EventBus';
import './MentorshipAgent.css';

// Demo at-risk students seeded for presentation when CSKG is empty
const DEMO_AT_RISK = [
  { roll:'24CC006', name:'ASHWATHKRISHNAA P V', reason:'Attendance critically low at 77.78%', attendance:77.78, avgScore:67.2, flaggedAt: new Date().toISOString() },
  { roll:'24CC014', name:'DHEVAVARSHANA D K',   reason:'Fails in 2 subjects (Average CIA: 57.2%)', attendance:81.48, avgScore:57.2, flaggedAt: new Date().toISOString() },
  { roll:'24CC039', name:'PRATHEKSHA S',         reason:'Attendance below 75% threshold (75.93%)', attendance:75.93, avgScore:87.4, flaggedAt: new Date().toISOString() },
  { roll:'24CC011', name:'DEEPTHIKA B',          reason:'Fails in 3 subjects (Average CIA: 58.8%)', attendance:85.19, avgScore:58.8, flaggedAt: new Date().toISOString() },
];

export default function MentorshipAgent({ teacherName, onBackToDashboard, onLogout }) {
  const { cskg, dispatch, subscribe } = useCoordinator();
  const [activeTab, setActiveTab]       = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // The live at-risk list: CSKG synced from Attendance Advisor
  const atRiskList = cskg.atRiskStudents || [];

  // Intervention Builder state
  const [selectedRoll, setSelectedRoll]         = useState('');
  const [isGenerating, setIsGenerating]         = useState(false);
  const [studyPackage, setStudyPackage]         = useState('');
  const [feedbackLetter, setFeedbackLetter]     = useState('');
  const [outputTab, setOutputTab]               = useState('package'); // 'package' | 'letter'
  const [interventionHistory, setInterventionHistory] = useState([]); // local log

  // Subscribe to new at-risk flags from Attendance Advisor
  useEffect(() => {
    return subscribe(EVENTS.STUDENT_FLAGGED_AT_RISK, ({ payload }) => {
      // Auto-select newly flagged student in builder
      setSelectedRoll(payload.roll);
      setActiveTab('builder');
    });
  }, [subscribe]);

  // Hydrate from CSKG interventions
  useEffect(() => {
    const hist = Object.entries(cskg.interventions || {}).map(([roll, data]) => {
      const s = atRiskList.find(r => r.roll === roll);
      return { roll, name: s?.name || roll, ...data };
    }).sort((a,b) => new Date(b.generatedAt) - new Date(a.generatedAt));
    setInterventionHistory(hist);
  }, [cskg.interventions, atRiskList]);

  const selectedStudent = atRiskList.find(s => s.roll === selectedRoll) || null;

  // -- Stats --
  const totalAtRisk     = atRiskList.length;
  const totalInterventions = interventionHistory.length;
  const interventionsToday = interventionHistory.filter(i =>
    new Date(i.generatedAt).toDateString() === new Date().toDateString()
  ).length;
  const interventionPct = totalAtRisk > 0
    ? Math.round((totalInterventions / totalAtRisk) * 100)
    : 0;

  // -- Generate Intervention --
  const handleGenerate = async () => {
    if (!selectedStudent) return;
    setIsGenerating(true); setStudyPackage(''); setFeedbackLetter('');

    const syllabusContext = cskg.syllabus
      ? `Subject: ${cskg.syllabus.subject}. Modules: ${cskg.syllabus.modules.map(m => m.title || m).join(', ')}.`
      : 'General academic curriculum (no syllabus uploaded yet).';

    const studentGrades = (cskg.grades || {})[selectedStudent.roll];
    const gradeContext  = studentGrades
      ? Object.entries(studentGrades).map(([asgId, g]) =>
          `${asgId}: ${g.totalMarks}/${g.maxMarks} (${Math.round(g.totalMarks/g.maxMarks*100)}%)`
        ).join(', ')
      : 'No assignment grades recorded yet.';

    const prompt = `Student: ${selectedStudent.name} (Roll: ${selectedStudent.roll})
Issue: ${selectedStudent.reason}
Attendance: ${selectedStudent.attendance}%
Avg Score: ${selectedStudent.avgScore}%
Assignment Grades: ${gradeContext}
Curriculum: ${syllabusContext}

Generate two things:
1. STUDY_PACKAGE: A personalized 2-week catch-up study plan (markdown, use headers, bullet points). Include specific topics to revise, daily time targets, and recommended resources.
2. FEEDBACK_LETTER: A formal but empathetic feedback letter from the faculty advisor to the student (3 paragraphs). Acknowledge the issue, highlight strengths, and outline the catch-up plan with clear next steps.

Return as a JSON object: { "studyPackage": "...", "feedbackLetter": "..." }. No markdown code blocks.`;

    try {
      const resp = await fetch('/api/grok/chat/completions', {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({
          model:'llama-3.3-70b-versatile',
          messages:[
            { role:'system', content:'You are an expert academic counselor and student success advisor. Generate precise, actionable, and empathetic academic intervention plans.' },
            { role:'user', content: prompt }
          ],
          temperature:0.4
        })
      });

      if (resp.ok) {
        const data = await resp.json();
        let raw = data.choices[0].message.content.trim().replace(/^```[a-zA-Z]*\n?/,'').replace(/\n?```$/,'');
        const parsed = JSON.parse(raw);
        setStudyPackage(parsed.studyPackage || '');
        setFeedbackLetter(parsed.feedbackLetter || '');
      } else { throw new Error('API error'); }
    } catch {
      // Fallback mock
      setStudyPackage(`## 📚 Catch-Up Study Plan — ${selectedStudent.name}

**Issue Identified:** ${selectedStudent.reason}

---

### Week 1 — Foundation Recovery
**Daily Commitment: 2 hours/day**

- **Monday–Tuesday:** Revisit core lecture notes from Units 1–3. Complete all missed assignments with teacher's reference solutions.
- **Wednesday–Thursday:** Attend extra doubt-clearing sessions (request slot from subject teacher). Practice 5–10 textbook problems per topic.
- **Friday:** Self-assessment quiz — attempt previous semester question papers (Units 1–3).

---

### Week 2 — Consolidation & Preparation
**Daily Commitment: 2 hours/day**

- **Monday–Tuesday:** Deep-dive into Units 4–6. Use video resources (NPTEL / YouTube) to bridge conceptual gaps.
- **Wednesday:** Peer study session — pair with a high-performing classmate for collaborative learning.
- **Thursday:** Attempt full mock test under exam conditions.
- **Friday:** Final review with faculty advisor. Submit weekly progress log.

---

### 📌 Resources Recommended
- NPTEL lectures for this subject
- Previous year university question papers
- Department-provided study material and solved examples`);

      setFeedbackLetter(`Dear ${selectedStudent.name},

I am writing to you as your faculty advisor regarding your academic progress this semester. I have reviewed your attendance and performance records, and I noticed that ${selectedStudent.reason.toLowerCase()}. I want you to know that this communication comes from a place of genuine care for your academic success, and I am confident that with the right support, you can get back on track.

You have shown real commitment in other areas of your coursework, and your effort has not gone unnoticed. However, maintaining consistent attendance and keeping up with assignments is critical for your overall performance and for meeting the minimum requirements for promotion to the next semester. The enclosed two-week catch-up study plan has been designed specifically for you, taking your current standing into account. Please treat it as a roadmap and follow it diligently.

I would strongly encourage you to meet with me during my office hours this week so we can discuss the plan together and address any challenges you may be facing. Please do not hesitate to reach out — I am here to help. Your success matters to us, and we believe in your ability to turn this around.

Warm regards,
${teacherName}
Faculty Advisor, Department of Computer Science`);
    }

    setIsGenerating(false);

    // Dispatch to CSKG
    const pkg = studyPackage || 'Generated package';
    const ltr = feedbackLetter || 'Generated letter';
    dispatch(EVENTS.INTERVENTION_GENERATED, {
      studentRoll:   selectedStudent.roll,
      studyPackage:  pkg,
      feedbackLetter: ltr
    }, 'MentorshipAgent');
  };

  // Post-render state sync after generation
  useEffect(() => {
    if (studyPackage && feedbackLetter && selectedStudent) {
      dispatch(EVENTS.INTERVENTION_GENERATED, {
        studentRoll:    selectedStudent.roll,
        studyPackage,
        feedbackLetter
      }, 'MentorshipAgent');
    }
  }, [studyPackage, feedbackLetter]);

  const menuItems = [
    { id:'dashboard', label:'Dashboard',          icon:LayoutDashboard },
    { id:'roster',    label:'At-Risk Roster',      icon:Users },
    { id:'builder',   label:'Intervention Builder', icon:HeartHandshake },
    { id:'history',   label:'History Log',          icon:History },
  ];

  return (
    <div className="mentor-workspace">
      {/* Sidebar */}
      <aside className={`mentor-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="mentor-sidebar-header">
          <div style={{ display:'flex', alignItems:'center', gap:'10px', overflow:'hidden' }}>
            <div className="mentor-brand-icon"><HeartHandshake size={18} /></div>
            {!sidebarCollapsed && (
              <div>
                <div className="mentor-brand-name">Mentorship</div>
                <div className="mentor-brand-sub">Agent 8</div>
              </div>
            )}
          </div>
          <button className="mentor-collapse-btn" onClick={() => setSidebarCollapsed(p=>!p)}>
            {sidebarCollapsed ? <ChevronRight size={14}/> : <ChevronLeft size={14}/>}
          </button>
        </div>
        <nav className="mentor-sidebar-nav">
          {menuItems.map(item => {
            const Icon = item.icon;
            return (
              <button key={item.id}
                className={`mentor-nav-item ${activeTab===item.id ? 'active':''}`}
                onClick={() => setActiveTab(item.id)} title={item.label}>
                <Icon size={17}/>{!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main */}
      <div className="mentor-main">
        <header className="mentor-header">
          <div className="mentor-header-left">
            <h1>
              AI Student Mentorship &amp; Counseling
              <span className="badge-agent-pink">Agent 8</span>
            </h1>
          </div>
          <div style={{display:'flex',gap:'8px'}}>
            <button className="btn btn-outline" onClick={() => setActiveTab('builder')} style={{display:'flex',alignItems:'center',gap:'6px'}}>
              <HeartHandshake size={14}/><span>Build Intervention</span>
            </button>
          </div>
        </header>

        <div className="mentor-content animate-fade">

          {/* DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <>
              <div className="section-header-banner mb-4">
                <div className="section-title">
                  <div className="generator-badge shadow-sm mb-2" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#fdf2f8', color: '#a21caf', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 700 }}>
                    <span>🫗 MENTORSHIP &amp; STUDENT INTERVENTION HUB</span>
                  </div>
                  <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    Mentorship Dashboard
                  </h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: 0 }}>Monitors at-risk students from the Attendance Advisor and generates personalized interventions, catch-up plans, and feedback letters.</p>
                </div>
              </div>
              <div className="mentor-sync-banner">
                <Sparkles size={16}/>
                <span><strong>CSKG Connected —</strong> {totalAtRisk} at-risk student{totalAtRisk!==1?'s':''} detected &bull; {totalInterventions} intervention{totalInterventions!==1?'s':''} generated &bull; {interventionPct}% coverage</span>
              </div>
              <div className="mentor-stats-grid">
                <div className="mentor-stat-card"><div className="mentor-stat-icon red"><AlertTriangle size={20}/></div><div><span className="mentor-stat-num">{totalAtRisk}</span><span className="mentor-stat-label">At-Risk Students</span></div></div>
                <div className="mentor-stat-card"><div className="mentor-stat-icon teal"><CheckCircle size={20}/></div><div><span className="mentor-stat-num">{totalInterventions}</span><span className="mentor-stat-label">Interventions Generated</span></div></div>
                <div className="mentor-stat-card"><div className="mentor-stat-icon pink"><HeartHandshake size={20}/></div><div><span className="mentor-stat-num">{interventionsToday}</span><span className="mentor-stat-label">Generated Today</span></div></div>
                <div className="mentor-stat-card"><div className="mentor-stat-icon orange"><ClipboardList size={20}/></div><div><span className="mentor-stat-num">{interventionPct}%</span><span className="mentor-stat-label">Coverage Rate</span></div></div>
              </div>
              <div style={{display:'flex', gap:'12px', marginBottom:'24px'}}>
                <button className="btn btn-primary" style={{background:'var(--mentor-primary)',borderColor:'var(--mentor-primary)'}} onClick={()=>setActiveTab('roster')}>
                  <Users size={15}/> View At-Risk Roster
                </button>
                <button className="btn btn-outline" onClick={()=>setActiveTab('builder')}>
                  <HeartHandshake size={15}/> Build Intervention
                </button>
              </div>
              {/* Recent Interventions */}
              {interventionHistory.length > 0 && (
                <>
                  <h3 style={{fontSize:'15px',fontWeight:700,marginBottom:'14px',color:'var(--text-main)'}}>Recent Interventions</h3>
                  {interventionHistory.slice(0,4).map((h,i)=>(
                    <div className="mentor-history-card" key={i}>
                      <div className="mentor-history-header">
                        <span className="mentor-history-name">{h.name} ({h.roll})</span>
                        <span className="mentor-history-date">{new Date(h.generatedAt).toLocaleString()}</span>
                      </div>
                      <p className="mentor-history-preview">{(h.studyPackage||'').substring(0,180)}...</p>
                    </div>
                  ))}
                </>
              )}
            </>
          )}

          {/* ROSTER TAB */}
          {activeTab === 'roster' && (
            <>
              <div className="mentor-section-title">
                <h2>At-Risk Student Roster</h2>
                <p>Students flagged by the AI Attendance &amp; Performance Advisor. Click a card to build their personalised intervention.</p>
              </div>
              {atRiskList.length === 0 ? (
                <div className="mentor-empty-state">
                  <CheckCircle size={48} style={{color:'var(--success-color)',opacity:0.4}}/>
                  <h3>No at-risk students flagged</h3>
                  <p>The Attendance Advisor has not flagged any students. When it does, they will appear here automatically.</p>
                </div>
              ) : (
                <div className="mentor-roster-grid">
                  {atRiskList.map((s,i) => (
                    <div key={i} className={`mentor-student-card ${selectedRoll===s.roll?'selected':''}`}
                      onClick={() => { setSelectedRoll(s.roll); setActiveTab('builder'); }}>
                      <div className="mentor-student-header">
                        <div style={{display:'flex',gap:'10px',alignItems:'center'}}>
                          <div className="mentor-student-avatar">{s.name.charAt(0)}</div>
                          <div><div className="mentor-student-name">{s.name}</div><div className="mentor-student-roll">{s.roll}</div></div>
                        </div>
                        <span className={`risk-pill ${s.attendance < 75 || s.avgScore < 50 ? 'high':'medium'}`}>
                          {s.attendance < 75 || s.avgScore < 50 ? 'HIGH' : 'MEDIUM'} RISK
                        </span>
                      </div>
                      <p className="mentor-student-reason">{s.reason}</p>
                      <div className="mentor-student-stats">
                        <span className="mentor-stat-chip">Attendance: {s.attendance}%</span>
                        <span className="mentor-stat-chip">Avg Score: {s.avgScore}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* INTERVENTION BUILDER TAB */}
          {activeTab === 'builder' && (
            <>
              <div className="mentor-section-title">
                <h2>Intervention Builder</h2>
                <p>Select a student and generate their personalized catch-up plan and feedback letter using AI.</p>
              </div>
              <div className="mentor-builder-layout">
                {/* Student Selector */}
                <div>
                  <div className="mentor-selector-panel">
                    <div className="mentor-selector-header"><h3>Select Student</h3></div>
                    <div className="mentor-selector-list">
                      {atRiskList.map((s,i)=>(
                        <div key={i} className={`mentor-selector-item ${selectedRoll===s.roll?'active':''}`}
                          onClick={()=>setSelectedRoll(s.roll)}>
                          <div className="mentor-selector-avatar">{s.name.charAt(0)}</div>
                          <div><div className="mentor-selector-name">{s.name}</div><div className="mentor-selector-roll">{s.roll}</div></div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {selectedStudent && (
                    <div style={{marginTop:'14px', background:'#fff', border:'1px solid var(--border-color)', borderRadius:'10px', padding:'14px'}}>
                      <div style={{fontSize:'12px', fontWeight:700, color:'var(--text-muted)', marginBottom:'8px', textTransform:'uppercase', letterSpacing:'0.5px'}}>Profile</div>
                      <div style={{fontSize:'13px', color:'var(--text-main)', fontWeight:700, marginBottom:'4px'}}>{selectedStudent.name}</div>
                      <div style={{fontSize:'12px', color:'var(--text-muted)', marginBottom:'8px'}}>{selectedStudent.reason}</div>
                      <div style={{display:'flex', gap:'8px', flexWrap:'wrap'}}>
                        <span className="mentor-stat-chip">Attendance: {selectedStudent.attendance}%</span>
                        <span className="mentor-stat-chip">Avg Score: {selectedStudent.avgScore}%</span>
                      </div>
                      <button
                        className="btn btn-primary"
                        style={{width:'100%',marginTop:'12px',background:'var(--mentor-primary)',borderColor:'var(--mentor-primary)'}}
                        onClick={handleGenerate}
                        disabled={isGenerating}
                      >
                        {isGenerating
                          ? <><Loader2 size={15} className="mentor-spinner"/> Generating...</>
                          : <><Sparkles size={15}/> Generate Intervention</>}
                      </button>
                    </div>
                  )}
                </div>

                {/* Output Panel */}
                <div className="mentor-output-panel">
                  <div className="mentor-output-header">
                    <h3>Generated Intervention</h3>
                    {(studyPackage || feedbackLetter) && (
                      <button className="btn btn-outline" style={{fontSize:'12px',padding:'5px 12px'}}
                        onClick={()=>{
                          const text = `STUDY PACKAGE\n\n${studyPackage}\n\n---\n\nFEEDBACK LETTER\n\n${feedbackLetter}`;
                          const blob = new Blob([text],{type:'text/plain'});
                          const a = document.createElement('a');
                          a.href = URL.createObjectURL(blob);
                          a.download = `Intervention_${selectedRoll}.txt`;
                          a.click();
                        }}>
                        <Download size={13}/> Export
                      </button>
                    )}
                  </div>
                  <div className="mentor-output-body">
                    {!studyPackage && !feedbackLetter && !isGenerating && (
                      <div className="mentor-empty-state">
                        <HeartHandshake size={48} style={{color:'var(--mentor-primary)',opacity:0.3}}/>
                        <h3>No intervention yet</h3>
                        <p>Select a student on the left and click "Generate Intervention" to create their personalised catch-up plan and feedback letter.</p>
                      </div>
                    )}
                    {isGenerating && (
                      <div className="mentor-empty-state">
                        <Loader2 size={48} className="mentor-spinner" style={{color:'var(--mentor-primary)',opacity:0.5}}/>
                        <h3 style={{marginTop:'16px'}}>Generating personalised plan...</h3>
                        <p>AI is analysing {selectedStudent?.name}'s data and building their intervention package.</p>
                      </div>
                    )}
                    {(studyPackage || feedbackLetter) && !isGenerating && (
                      <>
                        <div className="mentor-tabs">
                          <button className={`mentor-tab-btn ${outputTab==='package'?'active':''}`} onClick={()=>setOutputTab('package')}>
                            <BookOpen size={13} style={{marginRight:'4px',verticalAlign:'middle'}}/> Study Package
                          </button>
                          <button className={`mentor-tab-btn ${outputTab==='letter'?'active':''}`} onClick={()=>setOutputTab('letter')}>
                            <MessageSquare size={13} style={{marginRight:'4px',verticalAlign:'middle'}}/> Feedback Letter
                          </button>
                        </div>
                        {outputTab==='package' && (
                          <textarea
                            className="mentor-editable"
                            value={studyPackage}
                            onChange={e=>setStudyPackage(e.target.value)}
                            rows={18}
                          />
                        )}
                        {outputTab==='letter' && (
                          <textarea
                            className="mentor-editable"
                            value={feedbackLetter}
                            onChange={e=>setFeedbackLetter(e.target.value)}
                            rows={18}
                          />
                        )}
                        <p style={{fontSize:'11px',color:'var(--text-light)',marginTop:'8px'}}>
                          ✏ Both outputs are fully editable. Changes are saved when you export.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* HISTORY TAB */}
          {activeTab === 'history' && (
            <>
              <div className="mentor-section-title">
                <h2>Intervention History</h2>
                <p>All previously generated catch-up packages and feedback letters for at-risk students.</p>
              </div>
              {interventionHistory.length === 0 ? (
                <div className="mentor-empty-state">
                  <History size={48} style={{opacity:0.3}}/>
                  <h3>No interventions yet</h3>
                  <p>Generated interventions will appear here for future reference.</p>
                </div>
              ) : (
                interventionHistory.map((h,i)=>(
                  <div className="mentor-history-card" key={i}>
                    <div className="mentor-history-header">
                      <span className="mentor-history-name">{h.name} ({h.roll})</span>
                      <span className="mentor-history-date">{new Date(h.generatedAt).toLocaleString()}</span>
                    </div>
                    <p className="mentor-history-preview">{(h.studyPackage||'').substring(0,200)}...</p>
                  </div>
                ))
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}
