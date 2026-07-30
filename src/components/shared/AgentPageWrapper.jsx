import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

/**
 * AgentPageWrapper
 * Wraps all existing agent components with:
 * – A breadcrumb + page header matching the new design system
 * – Consistent padding and animation
 * – No duplicate sidebar (AppShell handles that)
 */
export default function AgentPageWrapper({ agentNum, agentTitle, agentSubtitle, color = '#2563eb', bg = '#eff6ff', children }) {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 60px)' }}>
      {/* Sticky sub-header band */}
      <div
        style={{
          background: `linear-gradient(135deg, ${bg}, #ffffff)`,
          borderBottom: '1px solid var(--border-default)',
          padding: '14px 28px',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          position: 'sticky',
          top: 'var(--topbar-height)',
          zIndex: 20,
        }}
      >
        <div
          style={{
            width: 32, height: 32,
            borderRadius: 8,
            background: color,
            color: 'white',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700,
            fontFamily: 'var(--font-heading)',
            flexShrink: 0,
          }}
        >
          {agentNum}
        </div>

        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
            {agentTitle}
          </div>
          {agentSubtitle && (
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{agentSubtitle}</div>
          )}
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, color: 'var(--color-success)' }}>
          <div className="status-dot" />
          Agent Online
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, animation: 'fadeUp 0.35s ease both' }}>
        {children}
      </div>
    </div>
  );
}
