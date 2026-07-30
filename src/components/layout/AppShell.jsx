import React, { useState, useCallback } from 'react';
import Topbar from './Topbar';
import Sidebar from './Sidebar';
import NotificationsPanel from '../shared/NotificationsPanel';
import GlobalSearch from '../shared/GlobalSearch';
import AIChatPanel from '../shared/AIChatPanel';

export default function AppShell({ user, onLogout, children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showChat, setShowChat] = useState(false);

  const handleToggleSidebar = useCallback(() => setSidebarCollapsed(v => !v), []);

  return (
    <div className="app-shell">
      <Topbar
        user={user}
        onLogout={onLogout}
        onToggleSidebar={handleToggleSidebar}
        sidebarCollapsed={sidebarCollapsed}
        onOpenSearch={() => setShowSearch(true)}
        onOpenNotifs={() => setShowNotifs(true)}
        onOpenChat={() => setShowChat(v => !v)}
      />

      <div className="app-body">
        <Sidebar
          collapsed={sidebarCollapsed}
          onCollapse={handleToggleSidebar}
          onLogout={onLogout}
        />

        <main className={`main-content${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
          {children}
        </main>
      </div>

      {/* Global Panels */}
      {showNotifs && <NotificationsPanel onClose={() => setShowNotifs(false)} />}
      {showSearch && <GlobalSearch onClose={() => setShowSearch(false)} />}
      {showChat && <AIChatPanel onClose={() => setShowChat(false)} />}
    </div>
  );
}
