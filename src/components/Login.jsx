import React, { useState } from 'react';
import { User, Lock, Mail, ArrowRight, Sparkles, UserPlus, LogIn, CheckCircle } from 'lucide-react';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export default function Login({ onLogin }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('Professor Kabil');
  const [email, setEmail] = useState('kabilmunishwar160607@gmail.com');
  const [password, setPassword] = useState('kabil');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanId = cleanEmail.replace(/[^a-z0-9]/g, '_');
    if (!cleanEmail || !password.trim()) return alert('Please fill in all credentials.');

    setIsLoading(true);
    try {
      const userRef = doc(db, 'userAccounts', cleanId);
      const snap = await getDoc(userRef);

      if (isSignUp) {
        if (snap.exists()) {
          alert('An account with this Email ID already exists. Please Sign In.');
          setIsSignUp(false);
        } else {
          const newUser = {
            name: name || 'Staff Member',
            email: cleanEmail,
            password: password.trim(),
            role: 'teacher',
            createdAt: new Date().toISOString()
          };
          await setDoc(userRef, newUser);
          alert('✅ Staff Account created successfully! Logging in...');
          onLogin(newUser);
        }
      } else {
        if (snap.exists()) {
          const userData = snap.data();
          if (userData.password && userData.password !== password.trim()) {
            alert('❌ Incorrect Password. Please enter valid password credentials.');
            setIsLoading(false);
            return;
          }
          onLogin({ role: 'teacher', name: userData.name || name || 'Staff Member', email: cleanEmail, password: password.trim() });
        } else {
          // If first time logging in without previous signup, create account record
          const newUser = {
            name: name || 'Staff Member',
            email: cleanEmail,
            password: password.trim(),
            role: 'teacher',
            createdAt: new Date().toISOString()
          };
          await setDoc(userRef, newUser);
          onLogin(newUser);
        }
      }
    } catch (err) {
      console.warn('Authentication sync warning:', err);
      // Fallback local sign in if offline
      onLogin({ role: 'teacher', name: name || 'Staff Member', email: cleanEmail, password: password.trim() });
    }
    setIsLoading(false);
  };

  return (
    <div className="login-wrapper">
      <div className="login-bg-decor">
        <div className="decor-circle circle-1"></div>
        <div className="decor-circle circle-2"></div>
      </div>

      <div className="login-card animate-fade">
        <div className="login-logo">
          <div className="logo-icon-bg">
            <Sparkles className="logo-icon text-primary animate-pulse" />
          </div>
          <h1>AI Smart Classroom</h1>
          <p className="subtitle">Staff &amp; Faculty Portal</p>
        </div>

        {/* Toggle Sign In / Sign Up */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '20px' }}>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              background: 'transparent',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              color: !isSignUp ? 'var(--primary-color)' : 'var(--text-muted)',
              borderBottom: !isSignUp ? '2px solid var(--primary-color)' : 'none'
            }}
            onClick={() => setIsSignUp(false)}
          >
            <LogIn size={14} style={{ display: 'inline', marginRight: '6px' }} /> Sign In
          </button>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              background: 'transparent',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              color: isSignUp ? 'var(--primary-color)' : 'var(--text-muted)',
              borderBottom: isSignUp ? '2px solid var(--primary-color)' : 'none'
            }}
            onClick={() => setIsSignUp(true)}
          >
            <UserPlus size={14} style={{ display: 'inline', marginRight: '6px' }} /> Create Staff Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-fields animate-fade">
            {isSignUp && (
              <div className="form-group">
                <label className="form-label" htmlFor="teacher-name">Staff Full Name</label>
                <div className="input-with-icon">
                  <User size={18} className="input-icon" />
                  <input
                    type="text"
                    id="teacher-name"
                    className="form-control"
                    placeholder="e.g. Prof. Sarah Jenkins"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="teacher-email">Staff Email ID</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  id="teacher-email"
                  className="form-control"
                  placeholder="Enter staff email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="teacher-password">Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input
                  type="password"
                  id="teacher-password"
                  className="form-control"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-login-submit" disabled={isLoading}>
            <span>{isLoading ? 'Authenticating...' : isSignUp ? 'Register & Sign In' : 'Sign In to Portal'}</span>
            <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
