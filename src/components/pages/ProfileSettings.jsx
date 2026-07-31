import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { User, Lock, Bell, Cpu, Palette, Camera, Save, Eye, EyeOff, CheckCircle2, Shield } from 'lucide-react';

const TABS = [
  { id: 'profile',       label: 'Profile',        icon: User },
  { id: 'security',      label: 'Security',        icon: Lock },
  { id: 'notifications', label: 'Notifications',   icon: Bell },
  { id: 'ai-models',     label: 'AI Models',       icon: Cpu },
  { id: 'appearance',    label: 'Appearance',       icon: Palette },
];

function getStrength(p) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p)) s++;
  if (/[0-9]/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}

export default function ProfileSettings({ user, onUpdateUser }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = searchParams.get('tab');
  const [tab, setTab] = useState(tabFromUrl && TABS.some(t => t.id === tabFromUrl) ? tabFromUrl : 'profile');

  useEffect(() => {
    if (tabFromUrl && TABS.some(t => t.id === tabFromUrl)) {
      setTab(tabFromUrl);
    }
  }, [tabFromUrl]);

  const handleTabChange = (tabId) => {
    setTab(tabId);
    setSearchParams({ tab: tabId });
  };
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    department: user?.department || 'Computer Science',
    designation: user?.designation || 'Associate Professor',
    institution: user?.institution || 'National Institute of Technology',
    bio: '',
  });

  useEffect(() => {
    if (user) {
      setForm(f => ({
        ...f,
        name: user.name || f.name,
        email: user.email || f.email,
        department: user.department || f.department,
        designation: user.designation || f.designation,
      }));
    }
  }, [user]);

  const [newPass, setNewPass] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [apiKey, setApiKey] = useState('gsk_••••••••••••••••••••••••••••••••');
  const [selectedModel, setSelectedModel] = useState('llama-3.3-70b-versatile');
  const [notifPrefs, setNotifPrefs] = useState({
    agentAlerts: true, atRiskAlerts: true, gradingComplete: true,
    systemUpdates: false, weeklyReport: true, emailNotifs: false,
  });
  const [theme, setTheme] = useState(() => localStorage.getItem('teachsphere_theme') || 'light');
  const [density, setDensity] = useState(() => localStorage.getItem('teachsphere_density') || 'comfortable');
  const [fontSize, setFontSize] = useState(() => Number(localStorage.getItem('teachsphere_fontsize')) || 14);

  useEffect(() => {
    localStorage.setItem('teachsphere_theme', theme);
    if (theme === 'auto') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('teachsphere_density', density);
    document.documentElement.setAttribute('data-density', density);
  }, [density]);

  useEffect(() => {
    localStorage.setItem('teachsphere_fontsize', fontSize);
    document.documentElement.style.fontSize = `${fontSize}px`;
    document.documentElement.setAttribute('data-fontsize', fontSize);
  }, [fontSize]);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const toggleNotif = k => setNotifPrefs(p => ({ ...p, [k]: !p[k] }));

  const handleSave = () => {
    setSaved(true);
    if (onUpdateUser) {
      onUpdateUser({
        ...user,
        name: form.name,
        designation: form.designation,
        department: form.department,
        institution: form.institution,
      });
    }
    setTimeout(() => setSaved(false), 2500);
  };

  const initials = form.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="page-container animate-fade-up">
      <div className="page-header">
        <div className="page-title-group">
          <div className="page-breadcrumb">
            <span>Core</span><span className="page-breadcrumb-sep">/</span>
            <span style={{ color: 'var(--text-brand)', fontWeight: 600 }}>Profile & Settings</span>
          </div>
          <h1 className="page-title">Profile & Settings</h1>
          <p className="page-subtitle">Manage your account, preferences, and AI configuration</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleSave}
        >
          {saved ? <><CheckCircle2 size={15} /> Saved!</> : <><Save size={15} /> Save Changes</>}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 24 }}>
        {/* Sidebar tabs */}
        <div>
          <div className="card profile-sidebar-card" style={{ overflow: 'hidden' }}>
            {/* Avatar section */}
            <div className="profile-avatar-box" style={{ padding: '20px', background: 'var(--brand-gradient-soft)', borderBottom: '1px solid var(--border-default)', textAlign: 'center', transition: 'all 0.3s' }}>
              <div style={{ position: 'relative', display: 'inline-block', marginBottom: 12 }}>
                <div className="avatar avatar-xl" style={{ margin: '0 auto' }}>{initials}</div>
                <button
                  type="button"
                  style={{
                    position: 'absolute', bottom: 0, right: 0,
                    width: 26, height: 26, borderRadius: '50%',
                    background: 'var(--brand-blue)', color: 'white',
                    border: '2px solid white', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <Camera size={11} />
                </button>
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{form.name || 'Your Name'}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{form.designation}</div>
            </div>

            {/* Tab nav */}
            <div style={{ padding: '8px 0' }}>
              {TABS.map(t => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`agent-nav-item${tab === t.id ? ' active' : ''}`}
                    onClick={() => handleTabChange(t.id)}
                  >
                    <Icon size={15} />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tab content */}
        <div className="card">
          <div className="card-body-lg">

            {/* Profile tab */}
            {tab === 'profile' && (
              <div className="animate-fade-up">
                <h3 style={{ fontSize: 16, marginBottom: 20 }}>Personal Information</h3>
                <div className="grid grid-2" style={{ gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input className="form-control" value={form.name} onChange={set('name')} placeholder="Dr. Ananya Sharma" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input className="form-control" type="email" value={form.email} onChange={set('email')} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department</label>
                    <select className="form-control" value={form.department} onChange={set('department')}>
                      <option value="Computer and Communication Engineering">Computer & Communication Engineering (CCE)</option>
                      <option value="Computer Science and Engineering">Computer Science & Engineering (CSE)</option>
                      <option value="Artificial Intelligence & Machine Learning">AI & Machine Learning (AIML)</option>
                      <option value="Cyber Security">Cyber Security (CYS)</option>
                      <option value="Artificial Intelligence & Data Science">AI & Data Science (AI-DS)</option>
                      <option value="Electronics & Communication Engineering">Electronics & Communication (ECE)</option>
                      <option value="Information Technology">Information Technology (IT)</option>
                      <option value="Electrical & Electronics Engineering">Electrical & Electronics (EEE)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Designation</label>
                    <select className="form-control" value={form.designation} onChange={set('designation')}>
                      <option value="Associate Professor">Associate Professor</option>
                      <option value="Assistant Professor">Assistant Professor</option>
                      <option value="Professor & HOD">Professor & HOD</option>
                      <option value="Administrator">Administrator</option>
                      <option value="Research Fellow">Research Fellow</option>
                      <option value="Senior Faculty">Senior Faculty</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label">Institution</label>
                    <input className="form-control" value={form.institution} onChange={set('institution')} />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label">Bio</label>
                    <textarea className="form-control" rows={3} value={form.bio} onChange={set('bio')} placeholder="Brief description about yourself..." />
                  </div>
                </div>
              </div>
            )}

            {/* Security tab */}
            {tab === 'security' && (
              <div className="animate-fade-up">
                <h3 style={{ fontSize: 16, marginBottom: 20 }}>Security Settings</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 440 }}>
                  <div className="form-group">
                    <label className="form-label">Current Password</label>
                    <div className="input-with-icon">
                      <Lock size={14} className="input-icon" />
                      <input className="form-control" type="password" placeholder="Enter current password" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <div className="input-with-icon" style={{ position: 'relative' }}>
                      <Lock size={14} className="input-icon" />
                      <input
                        className="form-control"
                        type={showNewPass ? 'text' : 'password'}
                        placeholder="Min. 8 characters"
                        value={newPass}
                        onChange={e => setNewPass(e.target.value)}
                        style={{ paddingRight: 40 }}
                      />
                      <button type="button" onClick={() => setShowNewPass(v => !v)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                        {showNewPass ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                    {newPass && (
                      <div className="password-strength" style={{ marginTop: 6 }}>
                        <div className="password-strength-bar">
                          {[1,2,3,4].map(i => {
                            const s = getStrength(newPass);
                            const cls = s >= i ? (s === 1 ? 'weak' : s === 2 ? 'fair' : s === 3 ? 'good' : 'strong') : '';
                            return <div key={i} className={`strength-seg${cls ? ' ' + cls : ''}`} />;
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm New Password</label>
                    <div className="input-with-icon">
                      <Lock size={14} className="input-icon" />
                      <input className="form-control" type="password" placeholder="Re-enter new password" />
                    </div>
                  </div>
                  <div className="alert alert-info">
                    <Shield size={15} style={{ flexShrink: 0 }} />
                    <div>Passwords must be at least 8 characters with uppercase, numbers, and symbols for maximum security.</div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications tab */}
            {tab === 'notifications' && (
              <div className="animate-fade-up">
                <h3 style={{ fontSize: 16, marginBottom: 20 }}>Notification Preferences</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {[
                    { key: 'agentAlerts',    label: 'Agent Activity Alerts',   desc: 'Notify when an AI agent completes a task' },
                    { key: 'atRiskAlerts',   label: 'At-Risk Student Alerts',  desc: 'Notify when a student is flagged as at-risk' },
                    { key: 'gradingComplete',label: 'Grading Completed',        desc: 'Notify when assignments are graded' },
                    { key: 'systemUpdates',  label: 'System Updates',           desc: 'Platform updates and maintenance notices' },
                    { key: 'weeklyReport',   label: 'Weekly Analytics Report',  desc: 'Receive a weekly summary every Monday' },
                    { key: 'emailNotifs',    label: 'Email Notifications',      desc: 'Also send notifications to your email' },
                  ].map(item => (
                    <div key={item.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border-light)' }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{item.label}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{item.desc}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleNotif(item.key)}
                        style={{
                          width: 42, height: 24,
                          borderRadius: 12,
                          border: 'none',
                          background: notifPrefs[item.key] ? 'var(--brand-blue)' : 'var(--border-medium)',
                          cursor: 'pointer',
                          position: 'relative',
                          transition: 'background 0.2s',
                          flexShrink: 0,
                        }}
                      >
                        <div style={{
                          position: 'absolute',
                          top: 3,
                          left: notifPrefs[item.key] ? 20 : 3,
                          width: 18, height: 18,
                          borderRadius: '50%',
                          background: 'white',
                          transition: 'left 0.2s',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                        }} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Models tab */}
            {tab === 'ai-models' && (
              <div className="animate-fade-up">
                <h3 style={{ fontSize: 16, marginBottom: 6 }}>AI Model Configuration</h3>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>Configure the AI provider and model used by all agents</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Model cards */}
                  <div>
                    <div className="form-label" style={{ marginBottom: 10 }}>Select Model Provider</div>
                    <div className="grid grid-3" style={{ gap: 12 }}>
                      {[
                        { name: 'Groq', model: 'llama-3.3-70b-versatile', badge: 'Connected', color: '#059669', bg: '#ecfdf5' },
                        { name: 'OpenAI', model: 'gpt-4o-mini', badge: 'Configure', color: '#64748b', bg: '#f8fafc' },
                        { name: 'Gemini', model: 'gemini-1.5-flash', badge: 'Configure', color: '#64748b', bg: '#f8fafc' },
                      ].map(provider => (
                        <div
                          key={provider.name}
                          onClick={() => setSelectedModel(provider.model)}
                          style={{
                            padding: 14, borderRadius: 12,
                            border: selectedModel === provider.model ? '2px solid var(--brand-blue)' : '1px solid var(--border-default)',
                            background: selectedModel === provider.model ? 'var(--brand-blue-light)' : 'var(--bg-card)',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                          }}
                        >
                          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{provider.name}</div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', marginBottom: 10 }}>{provider.model}</div>
                          <span className="badge" style={{ background: provider.bg, color: provider.color, border: 'none' }}>{provider.badge}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">API Key</label>
                    <div className="input-with-icon">
                      <Lock size={14} className="input-icon" />
                      <input
                        className="form-control"
                        type="password"
                        value={apiKey}
                        onChange={e => setApiKey(e.target.value)}
                        style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}
                      />
                    </div>
                    <div className="form-hint">Your API key is stored locally and never sent to our servers.</div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Active Model</label>
                    <input className="form-control" style={{ fontFamily: 'var(--font-mono)' }} value={selectedModel} readOnly />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button type="button" className="btn btn-success btn-sm">
                      <CheckCircle2 size={13} /> Test Connection
                    </button>
                    <div className="status-dot" />
                    <span style={{ fontSize: 12, color: 'var(--color-success)', fontWeight: 600 }}>Connected — 42ms latency</span>
                  </div>
                </div>
              </div>
            )}

            {/* Appearance tab */}
            {tab === 'appearance' && (
              <div className="animate-fade-up">
                <h3 style={{ fontSize: 16, marginBottom: 20 }}>Appearance & Display</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                  <div>
                    <div className="form-label" style={{ marginBottom: 12 }}>Theme</div>
                    <div style={{ display: 'flex', gap: 12 }}>
                      {[
                        { value: 'light', label: '☀️ Light', bg: '#ffffff', border: '#cbd5e1' },
                        { value: 'dark',  label: '🌙 Dark',  bg: '#0f172a', border: '#334155' },
                        { value: 'auto',  label: '⚙️ System', bg: 'linear-gradient(135deg,#ffffff 50%,#0f172a 50%)', border: '#cbd5e1' },
                      ].map(t => (
                        <button
                          key={t.value}
                          type="button"
                          onClick={() => setTheme(t.value)}
                          style={{
                            padding: '14px 20px', borderRadius: 12,
                            border: theme === t.value ? '2px solid var(--brand-blue)' : '1px solid var(--border-default)',
                            background: 'var(--bg-app)', cursor: 'pointer',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                            transition: 'all 0.2s',
                          }}
                        >
                          <div style={{ width: 48, height: 32, borderRadius: 6, background: t.bg, border: `1px solid ${t.border}` }} />
                          <span style={{ fontSize: 12, fontWeight: 600, color: theme === t.value ? 'var(--brand-blue)' : 'var(--text-secondary)' }}>{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="form-label" style={{ marginBottom: 12 }}>Layout Density</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {['compact', 'comfortable', 'spacious'].map(d => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDensity(d)}
                          style={{
                            padding: '7px 16px', borderRadius: 8,
                            border: density === d ? '2px solid var(--brand-blue)' : '1px solid var(--border-default)',
                            background: density === d ? 'var(--brand-blue-light)' : 'var(--bg-card)',
                            color: density === d ? 'var(--brand-blue)' : 'var(--text-secondary)',
                            fontSize: 13, fontWeight: density === d ? 600 : 500,
                            cursor: 'pointer', textTransform: 'capitalize',
                            fontFamily: 'inherit', transition: 'all 0.2s',
                          }}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="form-label" style={{ marginBottom: 8 }}>Font Size ({fontSize}px)</div>
                    <input
                      type="range"
                      min="12"
                      max="18"
                      step="1"
                      value={fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
                      style={{ width: '100%', accentColor: 'var(--brand-blue)', cursor: 'pointer' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                      <span style={{ fontWeight: fontSize === 12 ? 700 : 400, color: fontSize === 12 ? 'var(--brand-blue)' : 'inherit' }}>Small (12px)</span>
                      <span style={{ fontWeight: fontSize === 14 ? 700 : 400, color: fontSize === 14 ? 'var(--brand-blue)' : 'inherit' }}>Default (14px)</span>
                      <span style={{ fontWeight: fontSize === 18 ? 700 : 400, color: fontSize === 18 ? 'var(--brand-blue)' : 'inherit' }}>Large (18px)</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
