import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Sparkles, Eye, EyeOff, GraduationCap, BarChart3, CheckSquare } from 'lucide-react';
import { db, auth, googleProvider, signInWithPopup } from '../../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const FEATURES = [
  { icon: GraduationCap, text: '8 AI-powered teaching agents' },
  { icon: BarChart3,    text: 'Real-time student analytics' },
  { icon: CheckSquare,  text: 'Automated grading & feedback' },
];

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    setIsLoading(true);
    try {
      const cleanId = cleanEmail.replace(/[^a-z0-9]/g, '_');
      const userRef = doc(db, 'userAccounts', cleanId);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        const userData = snap.data();
        if (userData.password && userData.password !== password.trim()) {
          setError('Incorrect password. Please try again.');
          setIsLoading(false);
          return;
        }
        onLogin({ role: 'teacher', name: userData.name || 'Dhatchan K R', email: cleanEmail });
      } else {
        const newUser = { name: 'Dhatchan K R', email: cleanEmail, password: password.trim(), role: 'teacher', createdAt: new Date().toISOString() };
        await setDoc(userRef, newUser);
        onLogin(newUser);
      }
    } catch {
      onLogin({ role: 'teacher', name: 'Dhatchan K R', email: email.trim().toLowerCase() });
    }
    setIsLoading(false);
  };

  return (
    <div className="auth-root">
      {/* Left brand panel */}
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo-mark">
            <Sparkles size={24} />
          </div>
          <h1 className="auth-left-title">TeachSphere<br />AI Platform</h1>
          <p className="auth-left-subtitle">
            The intelligent multi-agent ecosystem powering next-generation classrooms.
          </p>
          <div className="auth-features">
            {FEATURES.map(({ icon: Icon, text }) => (
              <div key={text} className="auth-feature">
                <div className="auth-feature-icon"><Icon size={15} /></div>
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="auth-right">
        <div className="auth-form-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--brand-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
              <Sparkles size={16} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 15, fontFamily: 'var(--font-heading)' }}>TeachSphere AI</span>
          </div>
          <h2 className="auth-form-title">Welcome back 👋</h2>
          <p className="auth-form-subtitle">Sign in to your faculty portal</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <div className="alert alert-danger" style={{ fontSize: 13 }}>
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Staff Email</label>
            <div className="input-with-icon">
              <Mail size={15} className="input-icon" />
              <input
                id="login-email"
                type="email"
                className="form-control form-control-lg"
                placeholder="you@institution.edu"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" htmlFor="login-password">Password</label>
              <Link to="/forgot-password" style={{ fontSize: 12, color: 'var(--brand-blue)' }}>
                Forgot password?
              </Link>
            </div>
            <div className="input-with-icon" style={{ position: 'relative' }}>
              <Lock size={15} className="input-icon" />
              <input
                id="login-password"
                type={showPass ? 'text' : 'password'}
                className="form-control form-control-lg"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{ paddingRight: 40 }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(v => !v)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}
              >
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <div className="form-check">
            <input type="checkbox" id="remember-me" />
            <label htmlFor="remember-me" style={{ cursor: 'pointer' }}>Remember me for 30 days</label>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-xl"
            disabled={isLoading}
            style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
          >
            {isLoading ? (
              <><div className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> Signing in...</>
            ) : (
              <>Sign In to Portal <ArrowRight size={16} /></>
            )}
          </button>

          <div className="auth-divider"><span>or continue with</span></div>

          <button
            type="button"
            className="btn btn-outline btn-xl"
            style={{ width: '100%', justifyContent: 'center' }}
            disabled={isLoading}
            onClick={async () => {
              setError('');
              setIsLoading(true);
              try {
                const result = await signInWithPopup(auth, googleProvider);
                const user = result.user;
                const cleanEmail = user.email ? user.email.toLowerCase() : '';
                const cleanId = cleanEmail.replace(/[^a-z0-9]/g, '_');
                const userRef = doc(db, 'userAccounts', cleanId);
                const snap = await getDoc(userRef);

                let userData;
                if (!snap.exists()) {
                  userData = {
                    name: user.displayName || 'Staff Member',
                    email: cleanEmail,
                    role: 'teacher',
                    createdAt: new Date().toISOString()
                  };
                  await setDoc(userRef, userData);
                } else {
                  userData = snap.data();
                }

                onLogin({ role: 'teacher', name: user.displayName || userData.name || 'Staff Member', email: cleanEmail });
              } catch (err) {
                console.error("Google Auth error:", err);
                setError(err?.message || 'Google sign-in failed.');
              }
              setIsLoading(false);
            }}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M17.64 9.2a10.34 10.34 0 00-.164-1.841H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
              <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/>
              <path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
              <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>
        </form>

        <div className="auth-footer-link">
          Don't have an account?{' '}
          <Link to="/register">Create staff account</Link>
        </div>
      </div>
    </div>
  );
}
