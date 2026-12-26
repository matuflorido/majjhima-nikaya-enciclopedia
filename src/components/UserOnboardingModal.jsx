import React, { useState } from 'react';
import { User, Sparkles, Lock, LogIn, AlertCircle, ShieldCheck } from 'lucide-react';
import { signInEmail, friendlyFirebaseError } from '../services/firebaseClient';

export default function UserOnboardingModal({
  isOpen,
  lang = 'es',
  onCreateProfile, // async (displayName) => void
  onSignedInExisting // (user) => void
}) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showEmailLogin, setShowEmailLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (!isOpen) return null;
  const isEn = lang === 'en';

  const handleStart = async (e) => {
    e.preventDefault();
    const clean = name.trim();
    if (clean.length < 2) {
      setError(isEn ? 'Please enter at least 2 characters for your name.' : 'Escribí al menos 2 letras para tu nombre o apodo.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onCreateProfile(clean);
    } catch (err) {
      setError(friendlyFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleExistingLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await signInEmail(email, password);
      onSignedInExisting?.(user);
    } catch (err) {
      setError(friendlyFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" style={{ zIndex: 350 }}>
      <div className="modal-card" style={{ width: 470, borderTop: 'none' }} onClick={(e) => e.stopPropagation()}>
        <div className="whats-new-hero" style={{ textAlign: 'center', padding: '24px 24px 20px' }}>
          <img
            src="./illustrations/app_icon.jpg"
            alt="Dhammacakka"
            style={{ width: 56, height: 56, borderRadius: 14, border: '2px solid rgba(218,174,84,0.75)', marginBottom: 10 }}
          />
          <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: 1.3, textTransform: 'uppercase', color: '#E8C574' }}>
            {isEn ? 'Personal Study Space' : 'Tu Ejemplar Personal del Majjhima Nikāya'}
          </div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 23, margin: '5px 0 6px', color: '#FBF5E6' }}>
            {isEn ? 'What should we call you?' : '¿Cuál es tu nombre o usuario?'}
          </h2>
          <p style={{ margin: 0, fontSize: 12.8, color: '#C9DCCB', lineHeight: 1.5 }}>
            {isEn
              ? 'No password needed. Your highlights, margin notes, and bookmarks stay private to your profile and are remembered automatically.'
              : 'Sin contraseña. Tus subrayados, notas al margen y marcadores quedan privados bajo tu usuario y se recuerdan siempre.'}
          </p>
        </div>

        <div className="modal-body" style={{ padding: '20px 24px 22px' }}>
          {!showEmailLogin ? (
            <form onSubmit={handleStart} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-muted)' }}>
                {isEn ? 'Your name or study handle' : 'Tu nombre o apodo (sin contraseña)'}
              </label>
              <div className="global-search-box" style={{ width: '100%', padding: '10px 13px' }}>
                <User size={16} color="var(--accent)" />
                <input
                  type="text"
                  autoFocus
                  maxLength={60}
                  value={name}
                  onChange={(e) => { setName(e.target.value); setError(''); }}
                  placeholder={isEn ? 'e.g. Matías, Sofia, Bhikkhu…' : 'Ej: Matías, Lucía, Juan…'}
                  style={{ fontSize: 14.5 }}
                />
              </div>

              {error && (
                <div className="update-banner" style={{ background: 'rgba(180,50,40,0.1)', color: '#a6342a', borderColor: 'rgba(180,50,40,0.3)' }}>
                  <AlertCircle size={14} /> <span>{error}</span>
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', padding: '10px 16px', fontSize: 14 }} disabled={busy || name.trim().length < 2}>
                <Sparkles size={15} />
                {busy
                  ? (isEn ? 'Preparing your space…' : 'Preparando tu espacio…')
                  : (isEn ? 'Enter my personal book' : 'Entrar a mi libro personal')}
              </button>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 11.5, color: 'var(--ink-subtle)', lineHeight: 1.48, paddingTop: 4 }}>
                <ShieldCheck size={15} color="var(--accent)" style={{ flexShrink: 0, marginTop: 1 }} />
                <span>
                  {isEn
                    ? 'Private by design: only you see your notes, highlights, and bookmarks. You can optionally link an email later to sync across another computer.'
                    : '100% privado: solo vos ves tus notas, subrayados y marcadores. Más adelante, si querés, podés vincular un correo desde Mi Estudio para llevarlos a otra compu.'}
                </span>
              </div>

              <div style={{ textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ fontSize: 11.8, color: 'var(--accent)' }}
                  onClick={() => { setShowEmailLogin(true); setError(''); }}
                >
                  <LogIn size={12} /> {isEn ? 'Already have an email account? Sign in' : '¿Ya tenías cuenta con email? Iniciar sesión'}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleExistingLogin} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--accent)', marginBottom: 2 }}>
                <Lock size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                {isEn ? 'Sign in with existing email account' : 'Recuperar tu cuenta existente con email'}
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                style={{ padding: '9px 11px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 13.5 }}
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isEn ? 'Password' : 'Contraseña'}
                style={{ padding: '9px 11px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 13.5 }}
              />

              {error && (
                <div className="update-banner" style={{ background: 'rgba(180,50,40,0.1)', color: '#a6342a', borderColor: 'rgba(180,50,40,0.3)' }}>
                  <AlertCircle size={14} /> <span>{error}</span>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', marginTop: 4 }}>
                <button type="button" className="btn" onClick={() => { setShowEmailLogin(false); setError(''); }}>
                  {isEn ? 'Back (no password)' : 'Volver (sin contraseña)'}
                </button>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  {busy ? (isEn ? 'Signing in…' : 'Entrando…') : (isEn ? 'Sign in' : 'Entrar')}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
