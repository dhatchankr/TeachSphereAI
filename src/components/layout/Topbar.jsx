import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Network, Radio, User, Bell, Search, HelpCircle,
  ChevronDown, Settings, LogOut, Sun, Moon, Menu, X, MessageCircle,
  Sparkles
} from 'lucide-react';

export default function Topbar({ user, onLogout, onToggleSidebar, sidebarCollapsed, onOpenSearch, onOpenNotifs, onOpenChat }) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // CMD+K shortcut for search
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onOpenSearch?.();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onOpenSearch]);

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  const getFormattedRole = (u) => {
    if (!u) return 'Associate Professor';
    const raw = u.designation || u.role || '';
    if (!raw) return 'Associate Professor';
    if (raw === 'teacher') return 'Associate Professor';
    if (raw === 'admin') return 'Administrator';
    if (raw === 'hod') return 'Professor & HOD';
    return raw;
  };

  return (
    <header className="topbar">
      {/* Left: Toggle + Logo */}
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-sidebar-toggle"
          onClick={onToggleSidebar}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <Menu size={16} />
        </button>

        <a href="/" className="topbar-logo" onClick={(e) => { e.preventDefault(); navigate('/dashboard'); }}>
          <div className="topbar-logo-icon">
            <Sparkles size={16} />
          </div>
          <span className="topbar-logo-text">
            <span>TeachSphere</span> AI
          </span>
        </a>
      </div>

      {/* Center: Search */}
      <div className="topbar-search">
        <div className="topbar-search-inner">
          <Search size={14} className="topbar-search-icon" />
          <input
            type="text"
            placeholder="Search students, content, agents..."
            readOnly
            onClick={onOpenSearch}
            style={{ cursor: 'pointer' }}
          />
          <span className="topbar-search-kbd">⌘K</span>
        </div>
      </div>

      {/* Right: Actions + User */}
      <div className="topbar-right">
        <button type="button" className="topbar-icon-btn" title="Notifications" onClick={onOpenNotifs}>
          <Bell size={16} />
          <span className="topbar-badge">4</span>
        </button>

        <button type="button" className="topbar-icon-btn" title="AI Assistant" onClick={onOpenChat}>
          <MessageCircle size={16} />
        </button>

        <button
          type="button"
          className="topbar-icon-btn"
          title="Help Center"
          onClick={() => navigate('/help')}
        >
          <HelpCircle size={16} />
        </button>

        <div className="topbar-divider" />

        {/* User Menu */}
        <div ref={menuRef} style={{ position: 'relative' }}>
          <button
            type="button"
            className="topbar-user"
            onClick={() => setShowUserMenu(v => !v)}
          >
            <div className="topbar-avatar">{initials}</div>
            <div className="topbar-user-info">
              <span className="topbar-user-name">{user?.name || 'User'}</span>
              <span className="topbar-user-role">{getFormattedRole(user)}</span>
            </div>
            <ChevronDown size={12} style={{ color: 'var(--text-subtle)', marginLeft: 2, flexShrink: 0 }} />
          </button>

          {showUserMenu && (
            <div className="user-dropdown">
              <div className="user-dropdown-header">
                <div className="user-dropdown-name">{user?.name || 'User'}</div>
                <div className="user-dropdown-email">{user?.email || ''}</div>
              </div>

              <button type="button" className="user-dropdown-item" onClick={() => { navigate('/profile'); setShowUserMenu(false); }}>
                <User size={14} /> Profile & Settings
              </button>
              <button type="button" className="user-dropdown-item" onClick={() => { navigate('/profile?tab=notifications'); setShowUserMenu(false); }}>
                <Bell size={14} /> Notifications
              </button>
              <button type="button" className="user-dropdown-item" onClick={() => { navigate('/profile?tab=ai-models'); setShowUserMenu(false); }}>
                <Settings size={14} /> AI Configuration
              </button>

              <div className="user-dropdown-divider" />

              <button type="button" className="user-dropdown-item danger" onClick={() => { setShowUserMenu(false); onLogout(); }}>
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
