import React, { useState } from 'react';
import { useCoordinator } from '../orchestrator/CoordinatorContext';
import { 
  Calendar, 
  GraduationCap, 
  Briefcase, 
  BarChart3, 
  CheckSquare, 
  School, 
  LogOut, 
  ArrowRight,
  Sparkles,
  ClipboardList,
  HeartHandshake,
  FileText,
  Search,
  Activity,
  Users,
  Award,
  CheckCircle2,
  Bell,
  Cpu
} from 'lucide-react';

export default function Dashboard({ teacherName, onSelectAgent, onLogout }) {
  const { cskg } = useCoordinator();
  const [searchQuery, setSearchQuery] = useState('');

  const dynamicStudentCount = cskg?.students ? cskg.students.length : 24;

  const agents = [
    {
      id: 'study-planner',
      num: 1,
      title: 'AI Study Planner',
      status: 'Online',
      icon: Calendar,
      description: 'Generates personalized study roadmaps and schedule trackers based on performance and preferences.',
      color: '#7c3aed',
      active: true,
    },
    {
      id: 'classroom-assistant',
      num: 2,
      title: 'AI Smart Classroom Assistant',
      status: 'Online',
      icon: GraduationCap,
      description: 'Streamlines lesson preparation by generating PPTs, lesson plans, assignments, quizzes, and course notes from syllabi.',
      color: '#7c3aed',
      active: true,
    },
    {
      id: 'placement-prep',
      num: 3,
      title: 'AI Placement Preparation Assistant',
      status: 'Online',
      icon: Briefcase,
      description: 'Assists students in resume building, mock interviews, and tailored DSA worksheets for placements.',
      color: '#7c3aed',
      active: true,
    },
    {
      id: 'attendance-advisor',
      num: 4,
      title: 'AI Attendance & Performance Advisor',
      status: 'Online',
      icon: BarChart3,
      description: 'Analyzes student records to predict dropout risks, flag attendance dips, and suggest remedial sessions.',
      color: '#0d9488',
      active: true,
    },
    {
      id: 'research-assistant',
      num: 5,
      title: 'AI Project Review & Content Analysis Assistant',
      status: 'Online',
      icon: FileText,
      description: 'Audits student project papers, hackathon pitches, and documents for AI content, plagiarism, and quality.',
      color: '#7c3aed',
      active: true,
    },
    {
      id: 'academic-admin',
      num: 6,
      title: 'AI Academic Administration Assistant',
      status: 'Online',
      icon: ClipboardList,
      description: 'Helps teachers and department staff automate notices and academic calendar analysis for intelligent date planning.',
      color: '#7c3aed',
      active: true,
    },
    {
      id: 'grading-engine',
      num: 7,
      title: 'AI Grading & Assessment Engine',
      status: 'Online',
      icon: CheckSquare,
      description: 'Automatically evaluates student submissions against rubrics and posts grades into Attendance Advisor.',
      color: '#7c3aed',
      active: true,
    },
    {
      id: 'mentorship-agent',
      num: 8,
      title: 'AI Student Mentorship & Counseling',
      status: 'Online',
      icon: HeartHandshake,
      description: 'Connects with Attendance Advisor to auto-generate personalized catch-up plans and feedback letters for high-risk students.',
      color: '#7c3aed',
      active: true,
    },
  ];

  const filteredAgents = agents.filter(a => 
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    a.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="dashboard-wrapper">
      {/* Dashboard Top Header Bar */}
      <header className="dashboard-nav animate-slide">
        <div className="nav-brand">
          <div className="brand-logo">
            <Sparkles size={18} className="text-primary animate-pulse" />
          </div>
          <h2>TeachSphere AI</h2>
          <span className="live-status-pill">
            <span className="status-dot"></span> System Live
          </span>
        </div>
        <div className="nav-user">
          <div className="user-avatar-bg">
            <span className="user-avatar-text">{teacherName.charAt(0)}</span>
          </div>
          <div className="user-info">
            <span className="user-name">{teacherName}</span>
            <span className="user-role">Professor / Staff</span>
          </div>
          <button 
            type="button" 
            className="btn btn-outline btn-logout-header"
            onClick={onLogout}
            title="Logout from portal"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Dashboard Layout */}
      <main className="container animate-fade">
        {/* Welcome Hero Banner */}
        <div className="welcome-banner">
          <div className="welcome-content">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '4px 12px', backgroundColor: 'rgba(255, 255, 255, 0.15)', borderRadius: '20px', fontSize: '12px', fontWeight: 600, marginBottom: '12px', backdropFilter: 'blur(4px)' }}>
              <Cpu size={14} /> AI Orchestrator Platform v2.4
            </div>
            <h1>👋 Welcome Back, {teacherName}</h1>
            <p>Empowering smarter teaching with intelligent multi-agent automation.</p>
          </div>
          <div className="welcome-graphics">
            <div className="glow-effect"></div>
          </div>
        </div>

        {/* AI Agents Grid Section */}
        <section className="agents-section">
          <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
            <div>
              <h3>Teacher Workspace</h3>
              <p>Select an AI assistant below to manage lessons, prepare materials, or advise students.</p>
            </div>

            {/* Quick Search Bar */}
            <div className="input-with-icon" style={{ minWidth: '260px' }}>
              <Search size={16} className="input-icon" />
              <input
                type="text"
                className="form-control"
                style={{ height: '38px', borderRadius: '20px', fontSize: '12px', paddingLeft: '34px' }}
                placeholder="Search AI Assistants..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="agents-grid">
            {filteredAgents.map((agent) => {
              const Icon = agent.icon;
              return (
                <div
                  key={agent.id}
                  className="agent-card active-project"
                  onClick={() => onSelectAgent(agent.id)}
                  style={{ position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span className="badge" style={{ backgroundColor: '#f5f3ff', color: '#7c3aed', fontSize: '11px', fontWeight: 600, border: '1px solid #ddd6fe' }}>
                      Agent {agent.num}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: '#10b981', fontWeight: 600, backgroundColor: '#ecfdf5', padding: '2px 8px', borderRadius: '10px' }}>
                      <span className="status-dot" style={{ width: '6px', height: '6px', backgroundColor: '#10b981', borderRadius: '50%' }}></span> {agent.status}
                    </span>
                  </div>

                  <div className="agent-card-body">
                    <div 
                      className="agent-icon-bg" 
                      style={{ 
                        backgroundColor: 'var(--primary-light)',
                        color: 'var(--primary-color)',
                        borderColor: 'var(--primary-border)'
                      }}
                    >
                      <Icon size={24} />
                    </div>
                    <h4>{agent.title}</h4>
                    <p>{agent.description}</p>
                  </div>

                  <div className="agent-card-footer">
                    <span className="launch-text">Launch Workspace</span>
                    <ArrowRight size={14} className="launch-arrow" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
