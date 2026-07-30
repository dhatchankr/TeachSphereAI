import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Network, Radio, User, Settings, HelpCircle,
  Calendar, BookOpen, ChevronLeft, ChevronRight,
  GraduationCap, BarChart3, CalendarDays, Briefcase,
  HeartHandshake, CheckSquare, FlaskConical, Building2,
  LogOut, Sparkles
} from 'lucide-react';

const AGENTS = [
  { id: 1, path: '/classroom-assistant',  label: 'Classroom Assistant',  icon: GraduationCap, color: '#2563eb' },
  { id: 2, path: '/attendance-advisor',   label: 'Attendance Advisor',   icon: BarChart3,      color: '#0d9488' },
  { id: 3, path: '/study-planner',        label: 'Study Planner',        icon: CalendarDays,   color: '#7c3aed' },
  { id: 4, path: '/placement-prep',       label: 'Placement Assistant',  icon: Briefcase,      color: '#ea580c' },
  { id: 5, path: '/mentorship-agent',     label: 'Mentorship Agent',     icon: HeartHandshake, color: '#db2777' },
  { id: 6, path: '/grading-engine',       label: 'Grading Engine',       icon: CheckSquare,    color: '#059669' },
  { id: 7, path: '/research-assistant',   label: 'Research Assistant',   icon: FlaskConical,   color: '#0284c7' },
  { id: 8, path: '/academic-admin',       label: 'Administrator',        icon: Building2,      color: '#d97706' },
];

const CORE_LINKS = [
  { path: '/dashboard',    label: 'Dashboard',       icon: LayoutDashboard },
  { path: '/cskg',         label: 'CSKG Overview',   icon: Network },
  { path: '/event-bus',    label: 'Event Bus',        icon: Radio },
];

const BOTTOM_LINKS = [
  { path: '/help',     label: 'Help Center',         icon: HelpCircle },
];

export default function Sidebar({ collapsed, onCollapse, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const NavItem = ({ path, label, icon: Icon, badge, color }) => {
    const active = isActive(path);
    return (
      <button
        type="button"
        className={`sidebar-nav-item${active ? ' active' : ''}`}
        onClick={() => navigate(path)}
        title={collapsed ? label : undefined}
      >
        <span className="sidebar-nav-icon" style={{ color: active ? 'var(--brand-blue)' : (color || 'inherit') }}>
          <Icon size={16} />
        </span>
        <span className="sidebar-nav-text">{label}</span>
        {badge && <span className="sidebar-nav-badge">{badge}</span>}
      </button>
    );
  };

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      <div className="sidebar-scroll">
        {/* Core */}
        <div className="sidebar-section-label">Core</div>
        {CORE_LINKS.map(link => (
          <NavItem key={link.path} {...link} />
        ))}

        {/* AI Agents */}
        <div className="sidebar-section-label" style={{ marginTop: 12 }}>AI Agents</div>
        {AGENTS.map(agent => (
          <NavItem
            key={agent.path}
            path={agent.path}
            label={agent.label}
            icon={agent.icon}
            color={agent.color}
          />
        ))}

        {/* Other */}
        <div className="sidebar-section-label" style={{ marginTop: 12 }}>Other</div>
        {BOTTOM_LINKS.map(link => (
          <NavItem key={link.path} {...link} />
        ))}
      </div>

      {/* Collapse button */}
      <div className="sidebar-bottom">
        <button
          type="button"
          className="sidebar-collapse-btn"
          onClick={onCollapse}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <span className="sidebar-nav-icon">
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </span>
          <span className="sidebar-nav-text">Collapse</span>
        </button>
      </div>
    </aside>
  );
}
