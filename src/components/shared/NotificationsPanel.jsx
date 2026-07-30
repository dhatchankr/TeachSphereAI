import React, { useState } from 'react';
import { X, Bell, Check, CheckCheck, GraduationCap, BarChart3, HeartHandshake, Briefcase, CheckSquare, FlaskConical } from 'lucide-react';

const MOCK_NOTIFS = [
  { id: 1, title: 'PPT Generated', desc: 'Data Structures – Stacks slide deck is ready', time: '2 min ago', icon: GraduationCap, color: '#2563eb', unread: true },
  { id: 2, title: 'New At-Risk Student', desc: 'Rohan Verma flagged with 62% attendance', time: '45 min ago', icon: HeartHandshake, color: '#db2777', unread: true },
  { id: 3, title: 'Resume Analyzed', desc: 'ATS report generated for Aisha Khan', time: '1 hr ago', icon: Briefcase, color: '#ea580c', unread: true },
  { id: 4, title: 'Attendance Updated', desc: "3 subjects marked for today's session", time: '2 hr ago', icon: BarChart3, color: '#0d9488', unread: true },
  { id: 5, title: 'Assignment Graded', desc: 'Array Implementation – 28 submissions graded', time: '3 hr ago', icon: CheckSquare, color: '#059669', unread: false },
  { id: 6, title: 'Research Paper Reviewed', desc: 'AI detection complete for project submission', time: 'Yesterday', icon: FlaskConical, color: '#0284c7', unread: false },
];

export default function NotificationsPanel({ onClose }) {
  const [notifs, setNotifs] = useState(MOCK_NOTIFS);

  const unreadCount = notifs.filter(n => n.unread).length;

  const markAllRead = () => setNotifs(prev => prev.map(n => ({ ...n, unread: false })));
  const dismiss = (id) => setNotifs(prev => prev.filter(n => n.id !== id));

  return (
    <>
      <div className="panel-overlay" onClick={onClose} />
      <div className="panel-drawer" style={{ width: 380 }}>
        <div className="panel-drawer-header">
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
              Notifications
            </div>
            {unreadCount > 0 && (
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                {unreadCount} unread
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {unreadCount > 0 && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={markAllRead}>
                <CheckCheck size={13} /> Mark all read
              </button>
            )}
            <button type="button" className="btn btn-ghost btn-icon-only btn-sm" onClick={onClose}>
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="panel-drawer-body" style={{ padding: '0 20px' }}>
          {notifs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Bell size={24} /></div>
              <div className="empty-state-title">All caught up!</div>
              <div className="empty-state-desc">No new notifications right now.</div>
            </div>
          ) : (
            notifs.map(notif => {
              const Icon = notif.icon;
              return (
                <div
                  key={notif.id}
                  className="notif-item"
                  style={notif.unread ? {
                    background: 'var(--brand-blue-light)',
                    margin: '0 -20px',
                    padding: '14px 20px',
                    borderBottom: '1px solid var(--border-light)'
                  } : {}}
                >
                  <div
                    className="notif-icon-wrap"
                    style={{ background: notif.color + '15', color: notif.color }}
                  >
                    <Icon size={16} />
                  </div>
                  <div className="notif-content">
                    <div className="notif-title">
                      {notif.title}
                      {notif.unread && (
                        <span style={{
                          display: 'inline-block', width: 6, height: 6,
                          borderRadius: '50%', background: 'var(--brand-blue)',
                          marginLeft: 6, verticalAlign: 'middle'
                        }} />
                      )}
                    </div>
                    <div className="notif-desc">{notif.desc}</div>
                    <div className="notif-time">{notif.time}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon-only btn-sm"
                    style={{ flexShrink: 0 }}
                    onClick={() => dismiss(notif.id)}
                  >
                    <X size={12} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
