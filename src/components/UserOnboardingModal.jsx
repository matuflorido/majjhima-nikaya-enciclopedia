import React, { useState } from 'react';
import { User, Sparkles, Lock, LogIn, AlertCircle, ShieldCheck } from 'lucide-react';
import { signInEmail, friendlyFirebaseError } from '../services/firebaseClient';
import { SUPPORTED_UI_LANGS } from '../utils/i18n';

const ONBOARD_COPY = {
  en: {
    eyebrow: 'Personal Study Space',
    title: 'What should we call you?',
    sub: 'No password needed. Your highlights, margin notes, and bookmarks stay private to your profile and are remembered automatically.',
    nameLabel: 'Your name or study handle',
    namePlaceholder: 'e.g. Matías, Sofia, Bhikkhu…',
    minErr: 'Please enter at least 2 characters for your name.',
    busy: 'Preparing your space…',
    enter: 'Enter my personal book',
    privacy: 'Your profile stays separate from other readers (no password required). During this Beta phase, app usage and study annotations may be reviewed by the project maintainer solely to improve the encyclopedia.',
    existingBtn: 'Already have an email account? Sign in',
    existingTitle: 'Sign in with existing email account',
    emailPlaceholder: 'you@email.com',
    passwordPlaceholder: 'Password',
    back: 'Back (no password)',
    signingIn: 'Signing in…',
    signIn: 'Sign in'
  },
  es: {
    eyebrow: 'Tu Ejemplar Personal del Majjhima Nikāya',
    title: '¿Cuál es tu nombre o usuario?',
    sub: 'Sin contraseña. Tus subrayados, notas al margen y marcadores quedan privados bajo tu usuario y se recuerdan siempre.',
    nameLabel: 'Tu nombre o apodo (sin contraseña)',
    namePlaceholder: 'Ej: Matías, Lucía, Juan…',
    minErr: 'Escribí al menos 2 letras para tu nombre o apodo.',
    busy: 'Preparando tu espacio…',
    enter: 'Entrar a mi libro personal',
    privacy: 'Tu perfil queda separado de otros lectores (sin contraseña). Durante esta etapa Beta, el uso de la app y las anotaciones pueden ser revisados por el equipo del proyecto únicamente para mejorar la enciclopedia.',
    existingBtn: '¿Ya tenías cuenta con email? Iniciar sesión',
    existingTitle: 'Recuperar tu cuenta existente con email',
    emailPlaceholder: 'tu@correo.com',
    passwordPlaceholder: 'Contraseña',
    back: 'Volver (sin contraseña)',
    signingIn: 'Entrando…',
    signIn: 'Entrar'
  },
  pt: {
    eyebrow: 'Seu Exemplar Pessoal do Majjhima Nikāya',
    title: 'Como devemos chamar você?',
    sub: 'Sem senha. Seus destaques, notas de margem e marcadores ficam privados no seu perfil e são lembrados automaticamente.',
    nameLabel: 'Seu nome ou apelido (sem senha)',
    namePlaceholder: 'Ex.: Matías, Sofia, Pedro…',
    minErr: 'Digite pelo menos 2 caracteres para seu nome.',
    busy: 'Preparando seu espaço…',
    enter: 'Entrar no meu livro pessoal',
    privacy: 'Seu perfil fica separado de outros leitores (sem senha). Durante esta fase Beta, o uso e as anotações podem ser revisados pelo mantenedor do projeto apenas para aprimorar a enciclopédia.',
    existingBtn: 'Já tem conta com e-mail? Entrar',
    existingTitle: 'Entrar com conta de e-mail existente',
    emailPlaceholder: 'voce@email.com',
    passwordPlaceholder: 'Senha',
    back: 'Voltar (sem senha)',
    signingIn: 'Entrando…',
    signIn: 'Entrar'
  },
  zh: {
    eyebrow: '您的中部經典個人研讀空間',
    title: '請問該如何稱呼您？',
    sub: '無須密碼。您的畫線標記、段落筆記與書籤將安全保留於個人檔案中並自動記憶。',
    nameLabel: '您的姓名或稱呼（免密碼）',
    namePlaceholder: '例如：道明、法友…',
    minErr: '請至少輸入 2 個字元。',
    busy: '正在準備您的空間…',
    enter: '進入我的個人經本',
    privacy: '您的個人檔案與其他讀者獨立區隔（無須密碼）。在測試版期間，專案維護者可能會檢視使用狀況與研讀標記，僅用於改進本百科系統。',
    existingBtn: '已有電子郵件帳號？登入',
    existingTitle: '使用既有電子郵件帳號登入',
    emailPlaceholder: 'you@email.com',
    passwordPlaceholder: '密碼',
    back: '返回（免密碼）',
    signingIn: '登入中…',
    signIn: '登入'
  }
};

export default function UserOnboardingModal({
  isOpen,
  lang = 'en',
  onChangeLang,
  onCreateProfile,
  onSignedInExisting
}) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showEmailLogin, setShowEmailLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (!isOpen) return null;
  const ui = ONBOARD_COPY[lang] || ONBOARD_COPY.en;

  const handleStart = async (e) => {
    e.preventDefault();
    const clean = name.trim();
    if (clean.length < 2) {
      setError(ui.minErr);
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
        <div className="whats-new-hero" style={{ textAlign: 'center', padding: '18px 24px 20px' }}>
          {onChangeLang && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 6 }}>
              <div style={{ display: 'inline-flex', background: 'rgba(0,0,0,0.28)', borderRadius: 7, padding: 2, border: '1px solid rgba(232,197,116,0.3)' }}>
                {SUPPORTED_UI_LANGS.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => onChangeLang(l.code)}
                    style={{
                      border: 'none',
                      cursor: 'pointer',
                      padding: '2px 7px',
                      borderRadius: 5,
                      fontSize: 10.5,
                      fontWeight: 700,
                      background: lang === l.code ? '#D4A44E' : 'transparent',
                      color: lang === l.code ? '#0E241B' : '#E8DFC8'
                    }}
                  >
                    {l.short}
                  </button>
                ))}
              </div>
            </div>
          )}
          <img
            src="./illustrations/app_icon.jpg"
            alt="Dhammacakka"
            style={{ width: 56, height: 56, borderRadius: 14, border: '2px solid rgba(218,174,84,0.75)', marginBottom: 10 }}
          />
          <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: 1.3, textTransform: 'uppercase', color: '#E8C574' }}>
            {ui.eyebrow}
          </div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 23, margin: '5px 0 6px', color: '#FBF5E6' }}>
            {ui.title}
          </h2>
          <p style={{ margin: 0, fontSize: 12.8, color: '#C9DCCB', lineHeight: 1.5 }}>
            {ui.sub}
          </p>
        </div>

        <div className="modal-body" style={{ padding: '20px 24px 22px' }}>
          {!showEmailLogin ? (
            <form onSubmit={handleStart} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-muted)' }}>
                {ui.nameLabel}
              </label>
              <div className="global-search-box" style={{ width: '100%', padding: '10px 13px', flex: '0 0 auto', height: 44 }}>
                <User size={16} color="var(--accent)" />
                <input
                  type="text"
                  autoFocus
                  maxLength={60}
                  value={name}
                  onChange={(e) => { setName(e.target.value); setError(''); }}
                  placeholder={ui.namePlaceholder}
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
                {busy ? ui.busy : ui.enter}
              </button>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 11.5, color: 'var(--ink-subtle)', lineHeight: 1.48, paddingTop: 4 }}>
                <ShieldCheck size={15} color="var(--accent)" style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{ui.privacy}</span>
              </div>

              <div style={{ textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ fontSize: 11.8, color: 'var(--accent)' }}
                  onClick={() => { setShowEmailLogin(true); setError(''); }}
                >
                  <LogIn size={12} /> {ui.existingBtn}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleExistingLogin} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--accent)', marginBottom: 2 }}>
                <Lock size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                {ui.existingTitle}
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={ui.emailPlaceholder}
                style={{ padding: '9px 11px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 13.5 }}
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={ui.passwordPlaceholder}
                style={{ padding: '9px 11px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 13.5 }}
              />

              {error && (
                <div className="update-banner" style={{ background: 'rgba(180,50,40,0.1)', color: '#a6342a', borderColor: 'rgba(180,50,40,0.3)' }}>
                  <AlertCircle size={14} /> <span>{error}</span>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', marginTop: 4 }}>
                <button type="button" className="btn" onClick={() => { setShowEmailLogin(false); setError(''); }}>
                  {ui.back}
                </button>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  {busy ? ui.signingIn : ui.signIn}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
