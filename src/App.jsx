import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CoordinatorProvider } from './orchestrator/CoordinatorContext';

// Layout
import AppShell from './components/layout/AppShell';

// Auth
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';

// Core Pages (new)
import Dashboard from './components/pages/Dashboard';
import CSKGOverview from './components/pages/CSKGOverview';
import EventBusMonitor from './components/pages/EventBusMonitor';
import ProfileSettings from './components/pages/ProfileSettings';

// Agent Pages (existing, preserved)
import ClassroomAssistant from './components/ClassroomAssistant';
import AttendanceAdvisor from './components/AttendanceAdvisor';
import StudyPlanner from './components/StudyPlanner';
import PlacementPrep from './components/PlacementPrep';
import ResearchAssistant from './components/ResearchAssistant';
import AcademicAdmin from './components/AcademicAdmin';
import GradingEngine from './components/GradingEngine';
import MentorshipAgent from './components/MentorshipAgent';

import AgentPageWrapper from './components/shared/AgentPageWrapper';

import './index.css';

// ─── Authenticated Route Wrapper ────────────────────────────
function ProtectedRoute({ user, onLogout, children }) {
  if (!user) return <Navigate to="/login" replace />;
  return (
    <AppShell user={user} onLogout={onLogout}>
      {children}
    </AppShell>
  );
}

// ─── Agent metadata map ──────────────────────────────────────
const AGENT_META = {
  ClassroomAssistant: { num: 1, title: 'Classroom Assistant',  subtitle: 'Syllabus upload, content generation, PPT, quiz & notes', color: '#2563eb', bg: '#eff6ff' },
  AttendanceAdvisor:  { num: 2, title: 'Attendance Advisor',   subtitle: 'Student roster, attendance register & performance analytics', color: '#0d9488', bg: '#f0fdfa' },
  StudyPlanner:       { num: 3, title: 'Study Planner',        subtitle: 'AI study plans, weekly roadmaps & daily checklists', color: '#7c3aed', bg: '#f5f3ff' },
  PlacementPrep:      { num: 4, title: 'Placement Assistant',  subtitle: 'Resume analyzer, ATS report, DSA roadmap & mock interview', color: '#ea580c', bg: '#fff7ed' },
  MentorshipAgent:    { num: 5, title: 'Mentorship Agent',     subtitle: 'At-risk queue, intervention plans & faculty feedback', color: '#db2777', bg: '#fdf2f8' },
  GradingEngine:      { num: 6, title: 'Grading Engine',       subtitle: 'Submission review, rubric grading & grade summary', color: '#059669', bg: '#ecfdf5' },
  ResearchAssistant:  { num: 7, title: 'Research Assistant',   subtitle: 'Paper upload, research review & AI content analysis', color: '#0284c7', bg: '#f0f9ff' },
  AcademicAdmin:      { num: 8, title: 'Administrator',        subtitle: 'Notice generator, academic calendar & institution settings', color: '#d97706', bg: '#fffbeb' },
};

// ─── Agent Wrapper: adapts old components to new shell ──────
function AgentWrapper({ Component, componentName, user, onLogout }) {
  const meta = AGENT_META[componentName] || {};
  return (
    <AgentPageWrapper
      agentNum={meta.num}
      agentTitle={meta.title}
      agentSubtitle={meta.subtitle}
      color={meta.color}
      bg={meta.bg}
    >
      <Component
        teacherName={user?.name || 'Staff Member'}
        userEmail={user?.email || ''}
        onBackToDashboard={() => window.history.back()}
        onLogout={onLogout}
      />
    </AgentPageWrapper>
  );
}

// ─── Help Center & Support Page ──────────────────────────────
function HelpCenter() {
  const teamMembers = [
    {
      name: 'Dhatchan K R',
      email: 'dhatchan.kr2023cce@sece.ac.in',
      role: 'Lead AI Engineer & Multi-Agent Architect',
      initials: 'DK',
      bg: '#f5f3ff',
      color: '#7c3aed'
    },
    {
      name: 'Kabil Munishwar',
      email: 'kabilmunishwar.2024cce@sece.ac.in',
      role: 'Full Stack Engineer & Developer',
      initials: 'KM',
      bg: '#eff6ff',
      color: '#2563eb'
    },
    {
      name: 'Sri Vignesh',
      email: 'srivignesh.s2024cce@sece.ac.in',
      role: 'UI/UX & Systems Engineer',
      initials: 'SV',
      bg: '#ecfdf5',
      color: '#059669'
    }
  ];

  return (
    <div className="page-container animate-fade-up">
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-breadcrumb">
            <span>Other</span><span className="page-breadcrumb-sep">/</span>
            <span style={{ color: 'var(--brand-blue)', fontWeight: 600 }}>Help Center</span>
          </div>
          <h1 className="page-title">Help Center & Support</h1>
          <p className="page-subtitle">Platform support, project documentation, and core team contacts</p>
        </div>
      </div>

      {/* Team AIgniters Banner */}
      <div className="card mb-24" style={{ overflow: 'hidden' }}>
        <div className="card-header" style={{ background: 'var(--brand-gradient-soft)', padding: '20px 24px' }}>
          <div>
            <div className="badge badge-blue mb-8" style={{ fontSize: 11 }}>Project Team</div>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
              Team AIgniters
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
              Sri Eshwar College of Engineering (SECE) — Department of Computer and Communication Engineering
            </p>
          </div>
        </div>

        <div className="card-body">
          <div className="grid grid-3" style={{ gap: 16 }}>
            {teamMembers.map(member => (
              <div
                key={member.email}
                style={{
                  padding: '20px',
                  borderRadius: 14,
                  border: '1px solid var(--border-default)',
                  background: 'var(--bg-card)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  boxShadow: 'var(--shadow-card)',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      background: member.bg,
                      color: member.color,
                      fontWeight: 700,
                      fontSize: 16,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'var(--font-heading)',
                      flexShrink: 0,
                      border: `1.5px solid ${member.color}30`
                    }}
                  >
                    {member.initials}
                  </div>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                      {member.name}
                    </h3>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>
                      {member.role}
                    </div>
                  </div>
                </div>

                <div style={{ padding: '10px 12px', background: 'var(--bg-app)', borderRadius: 8, border: '1px solid var(--border-light)' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-subtle)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>
                    Email Contact
                  </div>
                  <a
                    href={`mailto:${member.email}`}
                    style={{ fontSize: 12, fontWeight: 600, color: 'var(--brand-blue)', wordBreak: 'break-all' }}
                  >
                    {member.email}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Future Roadmap & Planned Features */}
      <div className="card mb-24">
        <div className="card-header" style={{ borderBottom: '1px solid var(--border-light)' }}>
          <div>
            <div className="badge badge-purple mb-4" style={{ fontSize: 10 }}>Product Expansion</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: 0, fontFamily: 'var(--font-heading)' }}>
              🚀 Future Roadmap &amp; Planned Features
            </h3>
          </div>
        </div>
        <div className="card-body">
          <div className="grid grid-2" style={{ gap: 16 }}>
            {[
              {
                icon: '🎓',
                title: 'Student Portal & Mobile Accounts',
                desc: 'Dedicated student accounts allowing students to view personalized AI study roadmaps, check attendance alerts, submit assignments, and take mock interviews.'
              },
              {
                icon: '🎙️',
                title: 'Multi-Modal Voice AI Agents',
                desc: 'Real-time conversational voice agents for interactive oral viva, AI-driven mock HR interviews, and speech analysis.'
              },
              {
                icon: '🔗',
                title: 'LMS & University ERP Integrations',
                desc: 'Native bi-directional data synchronization with Canvas, Moodle, Google Classroom, and institutional ERP databases.'
              },
              {
                icon: '📊',
                title: 'Predictive Dropout Intelligence',
                desc: 'Advanced machine learning models for early risk detection, forecasting student retention telemetry 4 weeks ahead.'
              }
            ].map(item => (
              <div key={item.title} style={{ padding: '16px', borderRadius: 12, border: '1px solid var(--border-default)', background: 'var(--bg-app)', display: 'flex', gap: 12 }}>
                <span style={{ fontSize: 24, lineHeight: 1 }}>{item.icon}</span>
                <div>
                  <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{item.title}</h4>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-header-title">TeachSphere AI Support &amp; Overview</h3>
        </div>
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { q: 'How do the 8 AI Agents communicate?', a: 'All agents publish events via the central Event Bus and sync student progress into the Centralized Student Knowledge Graph (CSKG).' },
            { q: 'How is student data saved?', a: 'Data is synced in real-time with Cloud Firestore databases under secure institutional rules.' },
            { q: 'How to switch AI models?', a: 'Go to Profile & Settings → AI Models to switch between Groq (Llama 3.3 70B), OpenAI, and Gemini.' }
          ].map(faq => (
            <div key={faq.q} style={{ padding: '14px 16px', background: 'var(--bg-app)', borderRadius: 10, border: '1px solid var(--border-light)' }}>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{faq.q}</h4>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Default to light theme across all pages and auth portals
    const savedTheme = localStorage.getItem('teachsphere_theme') || 'light';
    if (savedTheme === 'auto') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } else {
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
    // Always default document theme attribute to light on load unless explicitly set
    if (!localStorage.getItem('teachsphere_theme')) {
      document.documentElement.setAttribute('data-theme', 'light');
    }

    const savedDensity = localStorage.getItem('teachsphere_density') || 'comfortable';
    document.documentElement.setAttribute('data-density', savedDensity);

    const savedFontSize = Number(localStorage.getItem('teachsphere_fontsize')) || 14;
    document.documentElement.style.fontSize = `${savedFontSize}px`;
    document.documentElement.setAttribute('data-fontsize', savedFontSize);
  }, []);

  const handleLogin = (userData) => setUser(userData);
  const handleLogout = () => setUser(null);

  return (
    <CoordinatorProvider user={user}>
      <BrowserRouter>
        <Routes>
          {/* ─ Public Routes ─ */}
          <Route
            path="/login"
            element={user ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />}
          />
          <Route
            path="/register"
            element={user ? <Navigate to="/dashboard" replace /> : <Register onLogin={handleLogin} />}
          />
          <Route
            path="/forgot-password"
            element={user ? <Navigate to="/dashboard" replace /> : <ForgotPassword />}
          />

          {/* ─ Protected Routes ─ */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute user={user} onLogout={handleLogout}>
                <Dashboard user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cskg"
            element={
              <ProtectedRoute user={user} onLogout={handleLogout}>
                <CSKGOverview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/event-bus"
            element={
              <ProtectedRoute user={user} onLogout={handleLogout}>
                <EventBusMonitor />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute user={user} onLogout={handleLogout}>
                <ProfileSettings user={user} onUpdateUser={setUser} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/help"
            element={
              <ProtectedRoute user={user} onLogout={handleLogout}>
                <HelpCenter />
              </ProtectedRoute>
            }
          />

          {/* ─ Agent Routes ─ */}
          {[
            { path: '/classroom-assistant', Component: ClassroomAssistant, name: 'ClassroomAssistant' },
            { path: '/attendance-advisor',  Component: AttendanceAdvisor,  name: 'AttendanceAdvisor'  },
            { path: '/study-planner',       Component: StudyPlanner,       name: 'StudyPlanner'       },
            { path: '/placement-prep',      Component: PlacementPrep,      name: 'PlacementPrep'      },
            { path: '/research-assistant',  Component: ResearchAssistant,  name: 'ResearchAssistant'  },
            { path: '/academic-admin',      Component: AcademicAdmin,      name: 'AcademicAdmin'      },
            { path: '/grading-engine',      Component: GradingEngine,      name: 'GradingEngine'      },
            { path: '/mentorship-agent',    Component: MentorshipAgent,    name: 'MentorshipAgent'    },
          ].map(({ path, Component, name }) => (
            <Route
              key={path}
              path={path}
              element={
                <ProtectedRoute user={user} onLogout={handleLogout}>
                  <AgentWrapper Component={Component} componentName={name} user={user} onLogout={handleLogout} />
                </ProtectedRoute>
              }
            />
          ))}

          {/* ─ Default: redirect ─ */}
          <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
          <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
        </Routes>
      </BrowserRouter>
    </CoordinatorProvider>
  );
}
