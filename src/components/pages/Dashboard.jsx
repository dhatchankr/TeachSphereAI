import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCoordinator } from '../../orchestrator/CoordinatorContext';
import {
  TrendingUp, TrendingDown, Users, BookOpen, ClipboardCheck, Zap,
  Activity, Calendar, AlertTriangle, ArrowRight, Network,
  GraduationCap, BarChart3, CalendarDays, Briefcase, HeartHandshake,
  CheckSquare, FlaskConical, Building2, RefreshCw
} from 'lucide-react';

/* ── Mini SVG Charts ── */
function SparkLine({ values = [], color = '#2563eb', height = 40 }) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const w = 120; const h = height;
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 6) - 3;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible' }}>
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={points.split(' ').pop().split(',')[0]} cy={points.split(' ').pop().split(',')[1]} r="3" fill={color} />
    </svg>
  );
}

function DonutChart({ segments }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  let offset = 0;
  const r = 52; const cx = 64; const cy = 64;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={128} height={128} viewBox="0 0 128 128">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border-light)" strokeWidth={16} />
      {segments.map((seg, i) => {
        const pct = seg.value / total;
        const dash = pct * circ;
        const gap = circ - dash;
        const rotation = (offset / total) * 360 - 90;
        offset += seg.value;
        return (
          <circle
            key={i}
            cx={cx} cy={cy} r={r}
            fill="none"
            stroke={seg.color}
            strokeWidth={16}
            strokeDasharray={`${dash} ${gap}`}
            strokeLinecap="round"
            style={{ transform: `rotate(${rotation}deg)`, transformOrigin: `${cx}px ${cy}px`, transition: 'stroke-dasharray 0.6s ease' }}
          />
        );
      })}
    </svg>
  );
}

/* ── Agent Card ── */
const AGENTS = [
  { id: 1, path: '/classroom-assistant',  label: 'Classroom Assistant', icon: GraduationCap, color: '#2563eb', bg: '#eff6ff', tasks: 12 },
  { id: 2, path: '/attendance-advisor',   label: 'Attendance Advisor',  icon: BarChart3,     color: '#0d9488', bg: '#f0fdfa', tasks: 8 },
  { id: 3, path: '/study-planner',        label: 'Study Planner',       icon: CalendarDays,  color: '#7c3aed', bg: '#f5f3ff', tasks: 5 },
  { id: 4, path: '/placement-prep',       label: 'Placement Assistant', icon: Briefcase,     color: '#ea580c', bg: '#fff7ed', tasks: 9 },
  { id: 5, path: '/mentorship-agent',     label: 'Mentorship Agent',    icon: HeartHandshake,color: '#db2777', bg: '#fdf2f8', tasks: 3 },
  { id: 6, path: '/grading-engine',       label: 'Grading Engine',      icon: CheckSquare,   color: '#059669', bg: '#ecfdf5', tasks: 14 },
  { id: 7, path: '/research-assistant',   label: 'Research Assistant',  icon: FlaskConical,  color: '#0284c7', bg: '#f0f9ff', tasks: 6 },
  { id: 8, path: '/academic-admin',       label: 'Administrator',       icon: Building2,     color: '#d97706', bg: '#fffbeb', tasks: 4 },
];

const RECENT_ACTIVITY = [
  { agent: 'Classroom Assistant', color: '#2563eb', bg: '#eff6ff', icon: GraduationCap, event: 'PPT generated for "Data Structures – Stacks"', time: '2 min ago' },
  { agent: 'Attendance Advisor',  color: '#0d9488', bg: '#f0fdfa', icon: BarChart3,     event: 'Attendance updated for 3 subjects', time: '15 min ago' },
  { agent: 'Mentorship Agent',    color: '#db2777', bg: '#fdf2f8', icon: HeartHandshake,event: 'New at-risk student detected: Rohan V.', time: '45 min ago' },
  { agent: 'Placement Assistant', color: '#ea580c', bg: '#fff7ed', icon: Briefcase,     event: 'Resume analyzed for Aisha Khan', time: '1 hr ago' },
  { agent: 'Grading Engine',      color: '#059669', bg: '#ecfdf5', icon: CheckSquare,   event: 'Array Implementation assignment graded', time: '2 hr ago' },
];

const UPCOMING = [
  { title: 'Internal Test – DSA', date: 'Tomorrow, 10:00 AM', tag: 'Exam',    tagColor: '#dc2626' },
  { title: 'Mentorship Session', date: 'Thu, 2:00 PM',       tag: 'Meeting', tagColor: '#2563eb' },
  { title: 'Project Submission', date: 'Sat, 11:59 PM',      tag: 'Deadline',tagColor: '#d97706' },
];

export default function Dashboard({ user }) {
  const { cskg } = useCoordinator();
  const navigate = useNavigate();
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const firstName = user?.name?.split(' ').find(w => !['Dr.', 'Prof.', 'Mr.', 'Mrs.', 'Ms.'].includes(w)) || user?.name || 'there';

  const attData = [82, 85, 88, 84, 90, 87, 93, 91, 92.6];
  const perfData = [72, 76, 74, 79, 78, 80, 78, 82, 78.4];

  const perfSegments = [
    { label: 'Excellent (90–100)', value: 28, color: '#059669' },
    { label: 'Good (75–89)',       value: 34, color: '#2563eb' },
    { label: 'Average (60–74)',    value: 24, color: '#f59e0b' },
    { label: 'Needs Improvement',  value: 14, color: '#dc2626' },
  ];

  return (
    <div className="page-container animate-fade-up">
      {/* Hero */}
      <div className="dashboard-hero">
        <div>
          <div className="dashboard-hero-date" style={{ marginBottom: 10 }}>
            <Calendar size={13} /> {today}
          </div>
          <h1 className="dashboard-hero-title">Welcome back, {firstName}! 👋</h1>
          <p className="dashboard-hero-subtitle">Here's an overview of your academic ecosystem.</p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-6 mb-24" style={{ gap: 14 }}>
        {[
          { label: 'Total Students', value: cskg?.students?.length ? String(cskg.students.length) : '24', change: '+2', icon: Users, color: '#2563eb', bg: '#eff6ff', up: true },
          { label: 'Active Courses', value: '16',  change: '+2',  icon: BookOpen,        color: '#7c3aed', bg: '#f5f3ff', up: true },
          { label: 'Avg. Attendance',value: '92.6%',change: '+3.4%', icon: Activity,     color: '#059669', bg: '#ecfdf5', up: true },
          { label: 'Avg. Performance',value:'78.4%',change: '+5.7%', icon: TrendingUp,   color: '#f59e0b', bg: '#fffbeb', up: true },
          { label: 'Assignments Graded',value:'36', change: '+8', icon: ClipboardCheck,  color: '#0284c7', bg: '#f0f9ff', up: true },
          { label: 'AI Tasks Today',  value: '16',  change: 'Done', icon: Zap,           color: '#db2777', bg: '#fdf2f8', up: null },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-label">{stat.label}</span>
                <div className="stat-card-icon" style={{ background: stat.bg, color: stat.color }}>
                  <Icon size={18} />
                </div>
              </div>
              <div className="stat-card-value">{stat.value}</div>
              <div className={`stat-card-change ${stat.up === null ? 'neutral' : stat.up ? 'up' : 'down'}`}>
                {stat.up !== null && (stat.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />)}
                <span>{stat.change} {stat.up === null ? '' : stat.up ? 'this month' : 'this month'}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main 3-column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* AI Agent Hub */}
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-header-title">AI Agent Hub</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  All agents connected through CSKG and event bus
                </div>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate('/cskg')}>
                <Network size={13} /> View CSKG
              </button>
            </div>
            <div className="card-body">
              <div className="grid grid-4" style={{ gap: 12 }}>
                {AGENTS.map(agent => {
                  const Icon = agent.icon;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      className="agent-card-new"
                      onClick={() => navigate(agent.path)}
                      style={{ textAlign: 'left', border: 'none', background: 'var(--bg-card)', padding: '14px', borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s', boxShadow: 'var(--shadow-card)', border: '1px solid var(--border-default)' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: agent.bg, color: agent.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Icon size={18} />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: 'var(--color-success)', fontWeight: 600 }}>
                          <div className="status-dot" style={{ width: 6, height: 6 }} />
                          Active
                        </div>
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>{agent.label}</div>
                    </button>
                  );
                })}
              </div>

              {/* System status bar */}
              <div style={{ marginTop: 16, padding: '10px 14px', background: 'var(--bg-app)', borderRadius: 8, display: 'flex', gap: 24, fontSize: 11, color: 'var(--text-muted)', border: '1px solid var(--border-light)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div className="status-dot" /> All systems operational
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div className="status-dot" /> Event Bus Online
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div className="status-dot" /> CSKG Synced
                </span>
              </div>
            </div>
          </div>

          {/* Charts row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {/* Attendance chart */}
            <div className="card">
              <div className="card-header">
                <div className="card-header-title">Attendance Overview</div>
                <span className="badge badge-success">This Month</span>
              </div>
              <div className="card-body">
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', marginBottom: 4 }}>92.6%</div>
                <div style={{ fontSize: 12, color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 16 }}>
                  <TrendingUp size={12} /> +3.4% vs last month
                </div>
                {/* Simple SVG line chart */}
                <div style={{ position: 'relative', height: 80, width: '100%' }}>
                  <svg width="100%" height="80" viewBox="0 0 300 80" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <polyline
                      points="0,60 37,50 75,35 112,50 150,20 187,35 225,10 262,18 300,14"
                      fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    />
                    <polygon
                      points="0,60 37,50 75,35 112,50 150,20 187,35 225,10 262,18 300,14 300,80 0,80"
                      fill="url(#attGrad)"
                    />
                  </svg>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-subtle)', marginTop: 4 }}>
                  <span>1 May</span><span>11 May</span><span>20 May</span>
                </div>
              </div>
            </div>

            {/* Performance chart */}
            <div className="card">
              <div className="card-header">
                <div className="card-header-title">Performance Overview</div>
                <span className="badge badge-blue">This Month</span>
              </div>
              <div className="card-body">
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <DonutChart segments={perfSegments} />
                  <div style={{ flex: 1 }}>
                    {perfSegments.map(seg => (
                      <div key={seg.label} style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 7 }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: seg.color, flexShrink: 0 }} />
                        <span style={{ fontSize: 11, color: 'var(--text-muted)', flex: 1 }}>{seg.label}</span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)' }}>{seg.value}%</span>
                      </div>
                    ))}
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border-light)', fontSize: 12, color: 'var(--text-muted)' }}>
                      Avg Score: <strong style={{ color: 'var(--text-primary)', fontSize: 14 }}>78.4%</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <div className="card-header">
              <div className="card-header-title">Quick Actions</div>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {[
                  { label: 'Upload Syllabus', sub: 'PDF, Image or Text', path: '/classroom-assistant', color: '#2563eb', bg: '#eff6ff', icon: GraduationCap },
                  { label: 'Generate PPT', sub: 'Create Slide Deck', path: '/classroom-assistant', color: '#7c3aed', bg: '#f5f3ff', icon: Building2 },
                  { label: 'Create Quiz', sub: 'MCQ / Subjective', path: '/classroom-assistant', color: '#059669', bg: '#ecfdf5', icon: CheckSquare },
                  { label: 'Add Attendance', sub: 'Mark Daily Attendance', path: '/attendance-advisor', color: '#0d9488', bg: '#f0fdfa', icon: ClipboardCheck },
                  { label: 'Grade Assignment', sub: 'Evaluate Submissions', path: '/grading-engine', color: '#0284c7', bg: '#f0f9ff', icon: BarChart3 },
                  { label: 'Generate Notice', sub: 'Create Circular/Notice', path: '/academic-admin', color: '#d97706', bg: '#fffbeb', icon: Activity },
                ].map(action => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() => navigate(action.path)}
                      style={{
                        flex: '1 1 140px',
                        padding: '12px',
                        border: '1px solid var(--border-default)',
                        borderRadius: 10,
                        background: 'var(--bg-card)',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        textAlign: 'left',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                      }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = action.color + '80'; e.currentTarget.style.background = action.bg; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-default)'; e.currentTarget.style.background = 'var(--bg-card)'; }}
                    >
                      <div style={{ width: 30, height: 30, borderRadius: 7, background: action.bg, color: action.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon size={15} />
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>{action.label}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{action.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right sidebar panels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Recent Activity */}
          <div className="card">
            <div className="card-header">
              <div className="card-header-title">Recent Activity</div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/event-bus')}>
                View all <ArrowRight size={12} />
              </button>
            </div>
            <div style={{ padding: '8px 0' }}>
              {RECENT_ACTIVITY.map((item, i) => {
                const Icon = item.icon;
                return (
                  <div key={i} style={{ display: 'flex', gap: 10, padding: '10px 16px', borderBottom: i < RECENT_ACTIVITY.length - 1 ? '1px solid var(--border-light)' : 'none', alignItems: 'flex-start' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: item.bg, color: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                      <Icon size={14} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 2 }}>{item.agent}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>{item.event}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-subtle)', marginTop: 3 }}>{item.time}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upcoming Schedule */}
          <div className="card">
            <div className="card-header">
              <div className="card-header-title">Upcoming Schedule</div>
              <button type="button" className="btn btn-ghost btn-sm">
                View calendar <ArrowRight size={12} />
              </button>
            </div>
            <div style={{ padding: '8px 16px' }}>
              {UPCOMING.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: i < UPCOMING.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--bg-app)', border: '1px solid var(--border-default)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{item.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.date}</div>
                  </div>
                  <span className="badge" style={{ background: item.tagColor + '18', color: item.tagColor, border: 'none', fontSize: 10 }}>
                    {item.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* At-Risk Students */}
          <div className="card">
            <div className="card-header">
              <div className="card-header-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertTriangle size={14} style={{ color: 'var(--color-danger)' }} />
                At-Risk Students
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/mentorship-agent')}>
                View all <ArrowRight size={12} />
              </button>
            </div>
            <div className="card-body">
              <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--color-danger)', fontFamily: 'var(--font-heading)', marginBottom: 4 }}>18</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>Students with attendance &lt;75% or score &lt;60%</div>
              {/* Mini bar chart */}
              <div style={{ height: 40, display: 'flex', alignItems: 'flex-end', gap: 3 }}>
                {[15, 18, 16, 20, 22, 19, 18].map((v, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: `${(v / 22) * 40}px`,
                      borderRadius: '3px 3px 0 0',
                      background: i === 6 ? '#dc2626' : '#fecaca',
                      transition: 'height 0.4s ease',
                    }}
                  />
                ))}
              </div>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}
                onClick={() => navigate('/mentorship-agent')}
              >
                <HeartHandshake size={13} /> View Intervention Plans
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
