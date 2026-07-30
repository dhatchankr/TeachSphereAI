import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, LayoutDashboard, Network, Radio, GraduationCap, BarChart3, CalendarDays, Briefcase, HeartHandshake, CheckSquare, FlaskConical, Building2, User, ArrowRight } from 'lucide-react';

const ALL_PAGES = [
  { title: 'Dashboard', desc: 'Overview of all agents & metrics', icon: LayoutDashboard, path: '/dashboard', group: 'Core Pages', color: '#2563eb' },
  { title: 'CSKG Overview', desc: 'Centralized Student Knowledge Graph', icon: Network, path: '/cskg', group: 'Core Pages', color: '#7c3aed' },
  { title: 'Event Bus Monitor', desc: 'Live inter-agent event stream', icon: Radio, path: '/event-bus', group: 'Core Pages', color: '#0284c7' },
  { title: 'Profile & Settings', desc: 'Account, security & AI config', icon: User, path: '/profile', group: 'Core Pages', color: '#64748b' },
  { title: 'Classroom Assistant', desc: 'Syllabus upload, PPT, quiz, notes', icon: GraduationCap, path: '/classroom-assistant', group: 'AI Agents', color: '#2563eb' },
  { title: 'Attendance Advisor', desc: 'Roster, attendance & performance', icon: BarChart3, path: '/attendance-advisor', group: 'AI Agents', color: '#0d9488' },
  { title: 'Study Planner', desc: 'Study plans, weekly roadmaps', icon: CalendarDays, path: '/study-planner', group: 'AI Agents', color: '#7c3aed' },
  { title: 'Placement Assistant', desc: 'Resume, ATS, DSA, mock interview', icon: Briefcase, path: '/placement-prep', group: 'AI Agents', color: '#ea580c' },
  { title: 'Mentorship Agent', desc: 'At-risk queue & intervention plans', icon: HeartHandshake, path: '/mentorship-agent', group: 'AI Agents', color: '#db2777' },
  { title: 'Grading Engine', desc: 'Submissions, rubrics, grade summary', icon: CheckSquare, path: '/grading-engine', group: 'AI Agents', color: '#059669' },
  { title: 'Research Assistant', desc: 'Paper upload, AI content analysis', icon: FlaskConical, path: '/research-assistant', group: 'AI Agents', color: '#0284c7' },
  { title: 'Administrator', desc: 'Notices, calendar, institution settings', icon: Building2, path: '/academic-admin', group: 'AI Agents', color: '#d97706' },
];

export default function GlobalSearch({ onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    inputRef.current?.focus();
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const filtered = query.trim()
    ? ALL_PAGES.filter(p =>
        p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.desc.toLowerCase().includes(query.toLowerCase())
      )
    : ALL_PAGES;

  const grouped = filtered.reduce((acc, page) => {
    if (!acc[page.group]) acc[page.group] = [];
    acc[page.group].push(page);
    return acc;
  }, {});

  const handleSelect = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="search-overlay" onClick={onClose}>
      <div className="search-modal" onClick={e => e.stopPropagation()}>
        <div className="search-modal-input">
          <Search size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search pages, agents, students..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <button type="button" className="btn btn-ghost btn-icon-only btn-sm" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <div className="search-results">
          {Object.entries(grouped).map(([group, pages]) => (
            <div key={group} className="search-result-group">
              <div className="search-result-group-label">{group}</div>
              {pages.map(page => {
                const Icon = page.icon;
                return (
                  <button
                    key={page.path}
                    type="button"
                    className="search-result-item"
                    style={{ width: '100%', border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer' }}
                    onClick={() => handleSelect(page.path)}
                  >
                    <div
                      className="search-result-icon"
                      style={{ background: page.color + '18', color: page.color }}
                    >
                      <Icon size={16} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="search-result-title">{page.title}</div>
                      <div className="search-result-desc">{page.desc}</div>
                    </div>
                    <ArrowRight size={12} style={{ color: 'var(--text-subtle)', flexShrink: 0 }} />
                  </button>
                );
              })}
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="empty-state" style={{ padding: '32px' }}>
              <div className="empty-state-title">No results for "{query}"</div>
              <div className="empty-state-desc">Try searching for a page or agent name</div>
            </div>
          )}
        </div>

        <div style={{ padding: '10px 20px', borderTop: '1px solid var(--border-default)', display: 'flex', gap: 16, fontSize: 11, color: 'var(--text-subtle)' }}>
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
