import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, ArrowLeft, Sparkles, CheckCircle2, Send } from 'lucide-react';

export default function ForgotPassword() {
  const [step, setStep] = useState(1); // 1: email, 2: sent
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1500)); // Simulate send
    setIsLoading(false);
    setStep(2);
  };

  return (
    <div className="auth-root">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo-mark"><Sparkles size={24} /></div>
          <h1 className="auth-left-title">Reset your<br />password</h1>
          <p className="auth-left-subtitle">
            We'll send a secure reset link to your registered staff email address.
          </p>
          <div style={{ marginTop: 32, padding: '20px 24px', background: 'rgba(255,255,255,0.08)', borderRadius: 16, backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)' }}>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: 1.7 }}>
              🔒 <strong>Secure Reset Process</strong><br /><br />
              Your account security is our priority. Reset links expire in 30 minutes and can only be used once.
            </p>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--brand-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            <Sparkles size={16} />
          </div>
          <span style={{ fontWeight: 700, fontSize: 15, fontFamily: 'var(--font-heading)' }}>TeachSphere AI</span>
        </div>

        {step === 1 ? (
          <>
            <div className="auth-form-header">
              <h2 className="auth-form-title">Forgot password?</h2>
              <p className="auth-form-subtitle">Enter your email to receive a reset link</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} style={{ marginTop: 28 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="fp-email">Staff Email Address</label>
                <div className="input-with-icon">
                  <Mail size={15} className="input-icon" />
                  <input
                    id="fp-email"
                    type="email"
                    className="form-control form-control-lg"
                    placeholder="you@institution.edu"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-xl"
                disabled={isLoading}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {isLoading ? (
                  <><div className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> Sending...</>
                ) : (
                  <><Send size={16} /> Send Reset Link</>
                )}
              </button>
            </form>
          </>
        ) : (
          <div style={{ textAlign: 'center', paddingTop: 40 }} className="animate-scale-in">
            <div style={{
              width: 80, height: 80,
              borderRadius: '50%',
              background: 'var(--color-success-bg)',
              border: '2px solid var(--color-success-border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 24px',
              color: 'var(--color-success)',
            }}>
              <CheckCircle2 size={36} />
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 10, fontFamily: 'var(--font-heading)' }}>
              Check your inbox!
            </h2>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, maxWidth: 320, margin: '0 auto 32px' }}>
              We've sent a password reset link to <strong style={{ color: 'var(--text-primary)' }}>{email}</strong>.
              The link expires in 30 minutes.
            </p>

            <div style={{ background: 'var(--bg-app)', border: '1px solid var(--border-default)', borderRadius: 12, padding: '16px 20px', textAlign: 'left', marginBottom: 28 }}>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                <strong>Didn't receive it?</strong> Check your spam folder or{' '}
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', color: 'var(--brand-blue)', fontWeight: 600, cursor: 'pointer', fontSize: 12, padding: 0 }}
                  onClick={() => setStep(1)}
                >
                  try again with a different email
                </button>.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-xl"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => window.location.href = '/login'}
            >
              <ArrowLeft size={16} /> Back to Sign In
            </button>
          </div>
        )}

        <div className="auth-footer-link">
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
            <ArrowLeft size={14} /> Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
