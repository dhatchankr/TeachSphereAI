import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Lock, ArrowRight, Sparkles, Eye, EyeOff, Building2, ChevronDown } from 'lucide-react';
import { db } from '../../firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

function getPasswordStrength(password) {
  if (!password) return { level: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const levels = [
    { level: 0, label: '', color: '' },
    { level: 1, label: 'Weak', color: 'weak' },
    { level: 2, label: 'Fair', color: 'fair' },
    { level: 3, label: 'Good', color: 'good' },
    { level: 4, label: 'Strong', color: 'strong' },
  ];
  return levels[score] || levels[0];
}

export default function Register({ onLogin }) {
  const [form, setForm] = useState({ name: '', email: '', department: '', role: 'Associate Professor', password: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const strength = getPasswordStrength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!agreed) { setError('Please accept the terms and conditions.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setIsLoading(true);
    try {
      const cleanEmail = form.email.trim().toLowerCase();
      const cleanId = cleanEmail.replace(/[^a-z0-9]/g, '_');
      const userRef = doc(db, 'userAccounts', cleanId);
      const snap = await getDoc(userRef);
      if (snap.exists()) { setError('An account with this email already exists.'); setIsLoading(false); return; }
      const newUser = { name: form.name.trim(), email: cleanEmail, password: form.password.trim(), role: form.role, department: form.department, createdAt: new Date().toISOString() };
      await setDoc(userRef, newUser);
      onLogin(newUser);
    } catch {
      setError('Registration failed. Please check your connection.');
    }
    setIsLoading(false);
  };

  return (
    <div className="auth-root">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo-mark"><Sparkles size={24} /></div>
          <h1 className="auth-left-title">Join<br />TeachSphere AI</h1>
          <p className="auth-left-subtitle">
            Create your faculty account and get access to all 8 AI-powered teaching agents.
          </p>
          <div style={{ marginTop: 32 }}>
            {['Instant AI content generation', 'Real-time student analytics', 'Automated attendance tracking', 'Smart grading engine', 'Mentorship & intervention tools'].map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'rgba(255,255,255,0.85)', fontSize: 14, marginBottom: 12 }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <ArrowRight size={11} />
                </div>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-right" style={{ overflowY: 'auto' }}>
        <div className="auth-form-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--brand-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
              <Sparkles size={16} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 15, fontFamily: 'var(--font-heading)' }}>TeachSphere AI</span>
          </div>
          <h2 className="auth-form-title">Create staff account</h2>
          <p className="auth-form-subtitle">Fill in your details to get started</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="alert alert-danger" style={{ fontSize: 13 }}>{error}</div>}

          <div className="form-group">
            <label className="form-label" htmlFor="reg-name">Full Name</label>
            <div className="input-with-icon">
              <User size={15} className="input-icon" />
              <input id="reg-name" type="text" className="form-control form-control-lg" placeholder="Dr. Ananya Sharma" value={form.name} onChange={set('name')} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">Staff Email</label>
            <div className="input-with-icon">
              <Mail size={15} className="input-icon" />
              <input id="reg-email" type="email" className="form-control form-control-lg" placeholder="you@institution.edu" value={form.email} onChange={set('email')} required />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-dept">Department</label>
              <div className="input-with-icon">
                <Building2 size={15} className="input-icon" />
                <input id="reg-dept" type="text" className="form-control form-control-lg" placeholder="Computer Science" value={form.department} onChange={set('department')} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-role">Role</label>
              <select id="reg-role" className="form-control form-control-lg" value={form.role} onChange={set('role')}>
                <option value="Associate Professor">Associate Professor</option>
                <option value="Assistant Professor">Assistant Professor</option>
                <option value="Professor & HOD">Professor & HOD</option>
                <option value="Administrator">Administrator</option>
                <option value="Research Fellow">Research Fellow</option>
                <option value="Senior Faculty">Senior Faculty</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">Password</label>
            <div className="input-with-icon" style={{ position: 'relative' }}>
              <Lock size={15} className="input-icon" />
              <input
                id="reg-password"
                type={showPass ? 'text' : 'password'}
                className="form-control form-control-lg"
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={set('password')}
                style={{ paddingRight: 40 }}
                required
              />
              <button type="button" onClick={() => setShowPass(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}>
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {form.password && (
              <div className="password-strength">
                <div className="password-strength-bar">
                  {[1,2,3,4].map(i => (
                    <div key={i} className={`strength-seg${strength.level >= i ? ' ' + strength.color : ''}`} />
                  ))}
                </div>
                <span className="password-strength-label" style={{ color: strength.color === 'weak' ? 'var(--color-danger)' : strength.color === 'fair' ? 'var(--color-warning)' : 'var(--color-success)' }}>
                  {strength.label}
                </span>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
            <div className="input-with-icon">
              <Lock size={15} className="input-icon" />
              <input
                id="reg-confirm"
                type="password"
                className={`form-control form-control-lg${form.confirm && form.confirm !== form.password ? ' error' : ''}`}
                placeholder="Re-enter password"
                value={form.confirm}
                onChange={set('confirm')}
                required
              />
            </div>
            {form.confirm && form.confirm !== form.password && (
              <span className="form-error">Passwords do not match</span>
            )}
          </div>

          <div className="form-check">
            <input type="checkbox" id="terms" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
            <label htmlFor="terms" style={{ cursor: 'pointer', fontSize: 12 }}>
              I agree to the <a href="#terms" style={{ color: 'var(--brand-blue)' }}>Terms of Service</a> and <a href="#privacy" style={{ color: 'var(--brand-blue)' }}>Privacy Policy</a>
            </label>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-xl"
            disabled={isLoading}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {isLoading ? (
              <><div className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> Creating account...</>
            ) : (
              <>Create Account <ArrowRight size={16} /></>
            )}
          </button>
        </form>

        <div className="auth-footer-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
