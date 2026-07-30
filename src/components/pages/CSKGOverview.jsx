import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, BarChart3, CalendarDays, Briefcase, HeartHandshake,
  CheckSquare, FlaskConical, Building2, Sparkles, ZoomIn, ZoomOut,
  RefreshCw, Download, X, ArrowRight, Activity
} from 'lucide-react';

const AGENTS = [
  { id: 1, label: 'Classroom\nAssistant',  icon: GraduationCap, path: '/classroom-assistant',  color: '#2563eb', bg: '#eff6ff', x: 50,  y: 8  },
  { id: 2, label: 'Attendance\nAdvisor',   icon: BarChart3,     path: '/attendance-advisor',   color: '#0d9488', bg: '#f0fdfa', x: 78,  y: 25 },
  { id: 3, label: 'Study\nPlanner',        icon: CalendarDays,  path: '/study-planner',        color: '#7c3aed', bg: '#f5f3ff', x: 82,  y: 55 },
  { id: 4, label: 'Placement\nAssistant',  icon: Briefcase,     path: '/placement-prep',       color: '#ea580c', bg: '#fff7ed', x: 62,  y: 78 },
  { id: 5, label: 'Mentorship\nAgent',     icon: HeartHandshake,path: '/mentorship-agent',     color: '#db2777', bg: '#fdf2f8', x: 32,  y: 78 },
  { id: 6, label: 'Grading\nEngine',       icon: CheckSquare,   path: '/grading-engine',       color: '#059669', bg: '#ecfdf5', x: 12,  y: 55 },
  { id: 7, label: 'Research\nAssistant',   icon: FlaskConical,  path: '/research-assistant',   color: '#0284c7', bg: '#f0f9ff', x: 14,  y: 25 },
  { id: 8, label: 'Administrator',         icon: Building2,     path: '/academic-admin',       color: '#d97706', bg: '#fffbeb', x: 38,  y: 8  },
];

export default function CSKGOverview() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pulsingEdges, setPulsingEdges] = useState([]);
  const containerRef = useRef(null);

  // Animate random edges periodically to simulate live events
  useEffect(() => {
    const interval = setInterval(() => {
      const randomAgent = Math.floor(Math.random() * 8) + 1;
      setPulsingEdges([randomAgent]);
      setTimeout(() => setPulsingEdges([]), 1200);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const selectedAgent = AGENTS.find(a => a.id === selected);

  // Center of the canvas (percentage-based)
  const CX = 50; const CY = 44;

  return (
    <div className="page-container animate-fade-up">
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-breadcrumb">
            <span>Core</span><span className="page-breadcrumb-sep">/</span>
            <span style={{ color: 'var(--brand-violet)', fontWeight: 600 }}>CSKG Overview</span>
          </div>
          <h1 className="page-title">Centralized Student Knowledge Graph</h1>
          <p className="page-subtitle">Live visualization of all agents connected through the knowledge graph</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setZoom(v => Math.max(0.6, v - 0.1))}>
            <ZoomOut size={13} /> Zoom Out
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setZoom(v => Math.min(1.6, v + 0.1))}>
            <ZoomIn size={13} /> Zoom In
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setZoom(1)}>
            <RefreshCw size={13} /> Reset
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
        {/* CSKG Canvas */}
        <div className="card" style={{ overflow: 'hidden' }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--color-success)', fontWeight: 600 }}>
                <div className="status-dot" /> Live
              </div>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>8 agents connected • Events flowing</span>
            </div>
            <span className="badge badge-violet">CSKG v2.4</span>
          </div>

          <div
            ref={containerRef}
            className="cskg-canvas"
            style={{
              borderRadius: 0,
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
              transition: 'transform 0.3s ease',
            }}
          >
            {/* SVG edges */}
            <svg
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <defs>
                <marker id="arrowBlue" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L6,3 z" fill="#2563eb" opacity="0.4" />
                </marker>
              </defs>
              {AGENTS.map(agent => {
                const isPulsing = pulsingEdges.includes(agent.id);
                return (
                  <line
                    key={agent.id}
                    x1={`${CX}%`} y1={`${CY}%`}
                    x2={`${agent.x}%`} y2={`${agent.y}%`}
                    stroke={isPulsing ? agent.color : '#cbd5e1'}
                    strokeWidth={isPulsing ? 0.6 : 0.3}
                    strokeDasharray={isPulsing ? 'none' : '1.5 1.5'}
                    style={{ transition: 'all 0.4s ease' }}
                  />
                );
              })}
            </svg>

            {/* Central CSKG node */}
            <div
              className="cskg-node cskg-central"
              style={{ position: 'absolute', left: `${CX}%`, top: `${CY}%`, transform: 'translate(-50%, -50%)' }}
            >
              <div
                className="cskg-node-circle"
                style={{
                  width: 88, height: 88,
                  background: 'var(--brand-gradient)',
                  color: 'white',
                  flexDirection: 'column',
                  gap: 2,
                  animation: 'nodePulse 3s ease-in-out infinite',
                }}
              >
                <Sparkles size={22} />
                <span style={{ fontSize: 9, fontWeight: 700, opacity: 0.9 }}>CSKG</span>
              </div>
              <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textAlign: 'center', whiteSpace: 'nowrap' }}>
                Knowledge Graph
              </span>
            </div>

            {/* Agent nodes */}
            {AGENTS.map(agent => {
              const Icon = agent.icon;
              const isSelected = selected === agent.id;
              const isPulsing = pulsingEdges.includes(agent.id);
              return (
                <button
                  key={agent.id}
                  type="button"
                  className={`cskg-node${isPulsing ? ' active' : ''}`}
                  style={{
                    position: 'absolute',
                    left: `${agent.x}%`,
                    top: `${agent.y}%`,
                    transform: 'translate(-50%, -50%)',
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                  onClick={() => setSelected(isSelected ? null : agent.id)}
                >
                  <div
                    className="cskg-node-circle"
                    style={{
                      background: agent.bg,
                      color: agent.color,
                      border: isSelected ? `2.5px solid ${agent.color}` : `2px solid ${agent.color}40`,
                      boxShadow: isSelected ? `0 0 0 4px ${agent.color}20, var(--shadow-md)` : 'var(--shadow-sm)',
                      width: 56, height: 56,
                    }}
                  >
                    <Icon size={22} />
                  </div>
                  <span className="cskg-node-label" style={{ whiteSpace: 'pre-line', color: isSelected ? agent.color : 'var(--text-primary)', fontWeight: isSelected ? 700 : 600 }}>
                    {agent.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detail Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {selectedAgent ? (
            <div className="card animate-scale-in">
              <div className="card-header" style={{ background: selectedAgent.bg }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: 'white', color: selectedAgent.color, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)' }}>
                    {React.createElement(selectedAgent.icon, { size: 18 })}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                      Agent {selectedAgent.id}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{selectedAgent.label.replace('\n', ' ')}</div>
                  </div>
                </div>
                <button type="button" className="btn btn-ghost btn-icon-only btn-sm" onClick={() => setSelected(null)}>
                  <X size={14} />
                </button>
              </div>
              <div className="card-body">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { label: 'Status', value: 'Active', color: 'var(--color-success)' },
                    { label: 'Last Event', value: '2 minutes ago' },
                    { label: 'Events Today', value: '47' },
                    { label: 'Connected to', value: 'All 8 agents via CSKG' },
                  ].map(item => (
                    <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                      <span style={{ fontWeight: 600, color: item.color || 'var(--text-primary)' }}>{item.value}</span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}
                  onClick={() => navigate(selectedAgent.path)}
                >
                  Open Agent <ArrowRight size={13} />
                </button>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="card-body">
                <div className="empty-state" style={{ padding: '24px 16px' }}>
                  <div className="empty-state-icon"><Activity size={22} /></div>
                  <div className="empty-state-title">Select an agent</div>
                  <div className="empty-state-desc">Click any node on the graph to see its details and status</div>
                </div>
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="card">
            <div className="card-header"><div className="card-header-title">Legend</div></div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Active agent', color: 'var(--color-success)', type: 'dot' },
                { label: 'Live event flow', color: '#2563eb', type: 'line-solid' },
                { label: 'Idle connection', color: '#cbd5e1', type: 'line-dashed' },
                { label: 'CSKG Core', color: 'var(--brand-violet)', type: 'grad' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: 'var(--text-secondary)' }}>
                  {item.type === 'dot' && <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, flexShrink: 0 }} />}
                  {item.type === 'line-solid' && <div style={{ width: 20, height: 2, borderRadius: 1, background: item.color, flexShrink: 0 }} />}
                  {item.type === 'line-dashed' && <div style={{ width: 20, height: 2, borderRadius: 1, background: `repeating-linear-gradient(to right, ${item.color} 0px, ${item.color} 4px, transparent 4px, transparent 8px)`, flexShrink: 0 }} />}
                  {item.type === 'grad' && <div style={{ width: 20, height: 10, borderRadius: 4, background: 'var(--brand-gradient)', flexShrink: 0 }} />}
                  {item.label}
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="card">
            <div className="card-header"><div className="card-header-title">Graph Statistics</div></div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Total Nodes', value: '9' },
                { label: 'Active Edges', value: '8' },
                { label: 'Events/min', value: '3.2' },
                { label: 'Uptime', value: '99.8%' },
              ].map(stat => (
                <div key={stat.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{stat.label}</span>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
