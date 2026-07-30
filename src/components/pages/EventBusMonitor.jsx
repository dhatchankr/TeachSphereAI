import React, { useState, useEffect } from 'react';
import { Play, Pause, Trash2, Filter, ChevronRight, X } from 'lucide-react';
import { EventBus } from '../../orchestrator/EventBus';

const AGENTS = ['Classroom Assistant','Attendance Advisor','Study Planner','Placement Assistant','Mentorship Agent','Grading Engine','Research Assistant','Administrator'];
const EVENT_TYPES = ['SYLLABUS_UPLOADED','CONTENT_GENERATED','PPT_CREATED','QUIZ_CREATED','ATTENDANCE_MARKED','STUDENT_FLAGGED','GRADE_POSTED','INTERVENTION_GENERATED','STUDY_PLAN_CREATED','RESUME_ANALYZED','PAPER_REVIEWED','NOTICE_SENT'];
const COLORS = { INFO: '#0284c7', SUCCESS: '#059669', WARNING: '#d97706', ERROR: '#dc2626' };
const TYPE_CATS = { SYLLABUS_UPLOADED:'INFO', CONTENT_GENERATED:'SUCCESS', PPT_CREATED:'SUCCESS', QUIZ_CREATED:'SUCCESS', ATTENDANCE_MARKED:'INFO', STUDENT_FLAGGED:'WARNING', GRADE_POSTED:'SUCCESS', INTERVENTION_GENERATED:'WARNING', STUDY_PLAN_CREATED:'INFO', RESUME_ANALYZED:'INFO', PAPER_REVIEWED:'INFO', NOTICE_SENT:'INFO' };

function formatLiveEvent(envelope, id) {
  const type = envelope.type || 'EVENT_DISPATCHED';
  const cat = TYPE_CATS[type] || (type.includes('FLAG') || type.includes('RISK') ? 'WARNING' : type.includes('GRADE') || type.includes('GENERATED') || type.includes('CREATED') ? 'SUCCESS' : 'INFO');
  const payloadData = envelope.payload || {};
  const agent = payloadData.sourceAgent || 'System Core';
  const now = new Date(envelope.timestamp || Date.now());

  return {
    id: id || Date.now() + Math.random(),
    agent,
    type,
    category: cat,
    timestamp: now,
    timeStr: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    payload: JSON.stringify(payloadData),
    detail: `Live Event emitted by ${agent} — ${type.toLowerCase().replace(/_/g,' ')}.`,
  };
}

export default function EventBusMonitor() {
  const [events, setEvents] = useState([]);
  const [paused, setPaused] = useState(false);
  const [filterAgent, setFilterAgent] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [selected, setSelected] = useState(null);
  const [eventsPerMin, setEventsPerMin] = useState(0);

  useEffect(() => {
    // Synchronize live history from central EventBus
    const history = EventBus.getHistory();
    if (history && history.length > 0) {
      setEvents(history.map((env, i) => formatLiveEvent(env, i + 1)));
    }

    const handleLiveEvent = (envelope) => {
      if (paused) return;
      const formatted = formatLiveEvent(envelope, Date.now() + Math.random());
      setEvents(prev => [formatted, ...prev.slice(0, 199)]);
      setEventsPerMin(prev => +(prev + 1).toFixed(1));
    };

    EventBus.onAny(handleLiveEvent);
    return () => EventBus.offAny(handleLiveEvent);
  }, [paused]);

  const filtered = events.filter(e =>
    (!filterAgent || e.agent === filterAgent) &&
    (!filterCat || e.category === filterCat)
  );

  const catCounts = events.reduce((acc, e) => { acc[e.category] = (acc[e.category] || 0) + 1; return acc; }, {});

  return (
    <div className="page-container animate-fade-up">
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-breadcrumb">
            <span>Core</span><span className="page-breadcrumb-sep">/</span>
            <span style={{ color: 'var(--brand-blue)', fontWeight: 600 }}>Event Bus Monitor</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <h1 className="page-title" style={{ margin: 0 }}>Event Bus Monitor</h1>
            {!paused && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#ecfdf5', color: '#059669', border: '1px solid #6ee7b7', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981', display: 'inline-block', animation: 'pulse 1.5s ease-in-out infinite' }}></span>
                LIVE
              </div>
            )}
            {paused && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700 }}>
                ⏸ PAUSED
              </div>
            )}
          </div>
          <p className="page-subtitle">
            Real-time inter-agent event stream from active system actions — {events.length} event{events.length !== 1 ? 's' : ''} captured
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setPaused(v => !v)}>
            {paused ? <><Play size={13} /> Resume</> : <><Pause size={13} /> Pause</>}
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setEvents([])}>
            <Trash2 size={13} /> Clear
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-4 mb-20" style={{ gap: 14 }}>
        <div className="stat-card" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Filter size={18} />
          </div>
          <div>
            <div className="stat-card-label">Total Events</div>
            <div className="stat-card-value" style={{ fontSize: 22 }}>{events.length}</div>
          </div>
        </div>
        <div className="stat-card" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Play size={18} />
          </div>
          <div>
            <div className="stat-card-label">Events/min</div>
            <div className="stat-card-value" style={{ fontSize: 22 }}>{eventsPerMin}</div>
          </div>
        </div>
        {Object.entries(COLORS).slice(0, 2).map(([cat, color]) => (
          <div key={cat} className="stat-card" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, background: color + '18', color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: color }} />
            </div>
            <div>
              <div className="stat-card-label">{cat} Events</div>
              <div className="stat-card-value" style={{ fontSize: 22 }}>{catCounts[cat] || 0}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card mb-20">
        <div className="card-body" style={{ padding: '12px 20px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <Filter size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>Filter:</span>
          <select
            className="form-control"
            style={{ height: 32, width: 200, fontSize: 12 }}
            value={filterAgent}
            onChange={e => setFilterAgent(e.target.value)}
          >
            <option value="">All Agents</option>
            {AGENTS.map(a => <option key={a}>{a}</option>)}
          </select>
          <div style={{ display: 'flex', gap: 6 }}>
            {['', 'INFO', 'SUCCESS', 'WARNING', 'ERROR'].map(cat => (
              <button
                key={cat}
                type="button"
                className="badge badge-gray"
                style={{
                  cursor: 'pointer', border: 'none', padding: '4px 10px',
                  background: filterCat === cat ? (cat ? COLORS[cat] + '20' : 'var(--brand-blue-light)') : 'var(--bg-app)',
                  color: filterCat === cat ? (cat ? COLORS[cat] : 'var(--brand-blue)') : 'var(--text-muted)',
                  borderColor: filterCat === cat ? (cat ? COLORS[cat] : 'var(--brand-blue-muted)') : 'var(--border-default)',
                  transition: 'all 0.15s'
                }}
                onClick={() => setFilterCat(cat)}
              >
                {cat || 'All'}
              </button>
            ))}
          </div>
          {(filterAgent || filterCat) && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setFilterAgent(''); setFilterCat(''); }}>
              <X size={12} /> Clear filters
            </button>
          )}
          <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>
            Showing {filtered.length} of {events.length} events
          </div>
        </div>
      </div>

      {/* Events table */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20 }}>
        <div className="card" style={{ overflow: 'hidden' }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div className="status-dot" style={paused ? { background: 'var(--text-subtle)' } : {}} />
              <span className="card-header-title">{paused ? 'Paused' : 'Live'} Event Stream</span>
            </div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-subtle)' }}>
              {paused ? '⏸ Stream paused' : '▶ Streaming'}
            </span>
          </div>

          <div style={{ maxHeight: 500, overflowY: 'auto' }}>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Agent</th>
                    <th>Event Type</th>
                    <th>Category</th>
                    <th>Payload</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(evt => (
                    <tr key={evt.id} style={{ cursor: 'pointer', background: selected?.id === evt.id ? 'var(--brand-blue-light)' : '' }} onClick={() => setSelected(evt)}>
                      <td>
                        <span className="font-mono text-xs" style={{ color: 'var(--text-subtle)' }}>{evt.timeStr}</span>
                      </td>
                      <td>
                        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--brand-violet)' }}>{evt.agent}</span>
                      </td>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>{evt.type}</span>
                      </td>
                      <td>
                        <span
                          className="badge"
                          style={{
                            background: COLORS[evt.category] + '18',
                            color: COLORS[evt.category],
                            fontSize: 10,
                          }}
                        >
                          <div className="event-dot" style={{ background: COLORS[evt.category], width: 6, height: 6 }} />
                          {evt.category}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', maxWidth: 150, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {evt.payload}
                        </span>
                      </td>
                      <td>
                        <ChevronRight size={13} style={{ color: 'var(--text-subtle)' }} />
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '48px 20px' }}>
                        <div style={{
                          display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 14,
                          background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
                          border: '1px solid #86efac',
                          borderRadius: '16px',
                          padding: '32px 40px',
                          maxWidth: '420px'
                        }}>
                          <div style={{ position: 'relative', width: 56, height: 56 }}>
                            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#22c55e', opacity: 0.15, animation: 'pulse 2s ease-in-out infinite' }}></div>
                            <div style={{ position: 'absolute', inset: 6, borderRadius: '50%', background: '#22c55e', opacity: 0.25, animation: 'pulse 2s ease-in-out infinite 0.4s' }}></div>
                            <div style={{ position: 'absolute', inset: 12, borderRadius: '50%', background: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <span style={{ fontSize: 18 }}>📡</span>
                            </div>
                          </div>
                          <div>
                            <div style={{ fontSize: '15px', fontWeight: 800, color: '#14532d', marginBottom: '6px' }}>Awaiting Live Events</div>
                            <p style={{ fontSize: '12px', color: '#16a34a', margin: 0, lineHeight: '1.6' }}>
                              Use any AI Agent — upload a syllabus, mark attendance, post a grade, or generate a lesson plan — to fire real-time events here.
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Detail Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {selected ? (
            <div className="card animate-scale-in">
              <div className="card-header">
                <div className="card-header-title">Event Detail</div>
                <button type="button" className="btn btn-ghost btn-icon-only btn-sm" onClick={() => setSelected(null)}>
                  <X size={14} />
                </button>
              </div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-subtle)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Event Type</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--brand-violet)', fontWeight: 600 }}>{selected.type}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-subtle)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Source Agent</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{selected.agent}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-subtle)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Timestamp</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)' }}>{selected.timestamp?.toISOString()}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-subtle)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Category</div>
                  <span className="badge" style={{ background: COLORS[selected.category] + '18', color: COLORS[selected.category] }}>{selected.category}</span>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-subtle)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Payload</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, background: 'var(--bg-app)', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-default)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {selected.payload}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-subtle)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Description</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{selected.detail}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="card-body">
                <div className="empty-state" style={{ padding: '24px 16px' }}>
                  <div className="empty-state-icon" style={{ fontSize: 20 }}>📡</div>
                  <div className="empty-state-title">Select an event</div>
                  <div className="empty-state-desc">Click any row to see the full event payload and details</div>
                </div>
              </div>
            </div>
          )}

          {/* Type distribution */}
          <div className="card">
            <div className="card-header"><div className="card-header-title">Event Distribution</div></div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {Object.entries(COLORS).map(([cat, color]) => {
                const count = catCounts[cat] || 0;
                const pct = events.length ? Math.round((count / events.length) * 100) : 0;
                return (
                  <div key={cat}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                      <span style={{ color, fontWeight: 600 }}>{cat}</span>
                      <span style={{ color: 'var(--text-muted)' }}>{count} ({pct}%)</span>
                    </div>
                    <div className="progress-bar-wrap">
                      <div className="progress-bar-fill" style={{ width: `${pct}%`, background: color, transition: 'width 0.5s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
