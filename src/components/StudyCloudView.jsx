import React, { useState } from 'react';
import {
  Bookmark, StickyNote, Cloud, CloudOff, LogIn, LogOut, UserPlus,
  Trash2, Edit3, Save, X, Send, CheckCircle2, AlertCircle, BookOpen,
  Layers, Search, Sparkles
} from 'lucide-react';
import {
  signInEmail,
  registerEmail,
  resetPassword,
  logoutUser,
  submitFeedbackCloud,
  friendlyFirebaseError
} from '../services/firebaseClient';

export default function StudyCloudView({
  user,
  favorites,
  personalNotes,
  suttasData,
  appVersion,
  onOpenSutta,
  onOpenChapter,
  onRemoveFavorite,
  onAddPersonalNote,
  onUpdatePersonalNote,
  onDeletePersonalNote
}) {
  const [tab, setTab] = useState('favorites'); // 'favorites' | 'notes' | 'account'
  const [filterQ, setFilterQ] = useState('');

  // Note composer state
  const [noteMn, setNoteMn] = useState(9);
  const [noteLabel, setNoteLabel] = useState('');
  const [noteText, setNoteText] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteSaving, setNoteSaving] = useState(false);

  // Auth form state
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMsg, setAuthMsg] = useState(null);

  // Feedback form state
  const [fbCategory, setFbCategory] = useState('sugerencia');
  const [fbMn, setFbMn] = useState(0);
  const [fbLabel, setFbLabel] = useState('');
  const [fbMessage, setFbMessage] = useState('');
  const [fbBusy, setFbBusy] = useState(false);
  const [fbMsg, setFbMsg] = useState(null);

  const isCloudSynced = Boolean(user && !user.isAnonymous);

  const filteredFavorites = favorites.filter((f) => {
    if (!filterQ.trim()) return true;
    const q = filterQ.toLowerCase();
    return (
      String(f.title || '').toLowerCase().includes(q) ||
      String(f.excerpt || '').toLowerCase().includes(q) ||
      (f.mn && `mn ${f.mn}`.includes(q))
    );
  });

  const filteredNotes = personalNotes.filter((n) => {
    if (!filterQ.trim()) return true;
    const q = filterQ.toLowerCase();
    return (
      String(n.text || '').toLowerCase().includes(q) ||
      String(n.suttaTitle || '').toLowerCase().includes(q) ||
      `mn ${n.mn}`.includes(q)
    );
  });

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setNoteSaving(true);
    try {
      const s = suttasData.find((x) => x.num === Number(noteMn));
      const suttaTitle = s ? `MN ${s.num} · ${s.pali}` : `MN ${noteMn}`;
      if (editingNoteId) {
        const existing = personalNotes.find((n) => n.id === editingNoteId);
        await onUpdatePersonalNote(editingNoteId, {
          mn: Number(noteMn),
          label: noteLabel.trim() || null,
          suttaTitle,
          text: noteText.trim(),
          createdAt: existing?.createdAt
        });
        setEditingNoteId(null);
      } else {
        await onAddPersonalNote({
          mn: Number(noteMn),
          label: noteLabel.trim() || null,
          suttaTitle,
          text: noteText.trim()
        });
      }
      setNoteText('');
      setNoteLabel('');
    } finally {
      setNoteSaving(false);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthMsg(null);
    try {
      if (authMode === 'register') {
        await registerEmail(email, password, displayName);
        setAuthMsg({ type: 'ok', text: 'Cuenta creada y sincronización en la nube activada.' });
      } else {
        await signInEmail(email, password);
        setAuthMsg({ type: 'ok', text: 'Sesión iniciada. Tus favoritos y notas ya se sincronizan en Firebase.' });
      }
      setPassword('');
    } catch (err) {
      setAuthMsg({ type: 'error', text: friendlyFirebaseError(err) });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResetPass = async () => {
    if (!email.trim()) {
      setAuthMsg({ type: 'error', text: 'Escribí primero tu correo arriba para enviar el enlace de recuperación.' });
      return;
    }
    setAuthBusy(true);
    setAuthMsg(null);
    try {
      await resetPassword(email);
      setAuthMsg({ type: 'ok', text: `Te enviamos un enlace para restablecer la contraseña a ${email.trim()}.` });
    } catch (err) {
      setAuthMsg({ type: 'error', text: friendlyFirebaseError(err) });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendFeedback = async (e) => {
    e.preventDefault();
    if (fbMessage.trim().length < 4) return;
    setFbBusy(true);
    setFbMsg(null);
    try {
      await submitFeedbackCloud(user, {
        mn: Number(fbMn) || 0,
        label: fbLabel.trim() || null,
        category: fbCategory,
        message: fbMessage.trim(),
        appVersion
      });
      setFbMessage('');
      setFbLabel('');
      setFbMsg({ type: 'ok', text: '¡Gracias! Tu aporte quedó guardado en Firestore para la próxima actualización.' });
    } catch (err) {
      setFbMsg({ type: 'error', text: friendlyFirebaseError(err) });
    } finally {
      setFbBusy(false);
    }
  };

  return (
    <div className="content-scroll">
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        {/* Header Card */}
        <div className="sutta-hero" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1.3, textTransform: 'uppercase', color: 'var(--gold)' }}>
              Cuaderno Personal · Firebase Cloud Firestore
            </div>
            <h1 style={{ fontSize: 28, margin: '4px 0 4px' }}>Mi Estudio y Sincronización</h1>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
              Guardá suttas favoritos, anotá tus reflexiones por párrafo y sincronizá tu estudio entre Mac y Windows.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 14px',
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: isCloudSynced ? 'var(--accent-light)' : 'var(--bg-soft)'
            }}
          >
            {isCloudSynced ? <Cloud size={18} color="var(--accent)" /> : <CloudOff size={18} color="var(--ink-subtle)" />}
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: isCloudSynced ? 'var(--accent)' : 'var(--ink)' }}>
                {isCloudSynced ? (user.displayName || user.email) : 'Modo Local (Offline)'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                {isCloudSynced ? 'Sincronizado en la nube' : 'Iniciá sesión para sincronizar'}
              </div>
            </div>
            {isCloudSynced ? (
              <button className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 11.5 }} onClick={() => logoutUser()}>
                <LogOut size={13} /> Salir
              </button>
            ) : (
              <button className="btn btn-primary" style={{ padding: '5px 10px', fontSize: 11.5 }} onClick={() => setTab('account')}>
                <LogIn size={13} /> Conectar
              </button>
            )}
          </div>
        </div>

        {/* Tab Strip */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button className={`btn ${tab === 'favorites' ? 'btn-primary' : ''}`} onClick={() => setTab('favorites')}>
              <Bookmark size={14} /> Favoritos ({favorites.length})
            </button>
            <button className={`btn ${tab === 'notes' ? 'btn-primary' : ''}`} onClick={() => setTab('notes')}>
              <StickyNote size={14} /> Mis Notas ({personalNotes.length})
            </button>
            <button className={`btn ${tab === 'account' ? 'btn-primary' : ''}`} onClick={() => setTab('account')}>
              <Cloud size={14} /> Cuenta y Buzón
            </button>
          </div>

          {tab !== 'account' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-elev)', border: '1px solid var(--border)', borderRadius: 8, padding: '5px 10px', minWidth: 230 }}>
              <Search size={13} color="var(--ink-subtle)" />
              <input
                type="text"
                value={filterQ}
                onChange={(e) => setFilterQ(e.target.value)}
                placeholder="Filtrar por sutta o texto…"
                style={{ border: 'none', outline: 'none', background: 'transparent', color: 'var(--ink)', fontSize: 12.5, width: '100%' }}
              />
            </div>
          )}
        </div>

        {/* TAB 1: FAVORITES */}
        {tab === 'favorites' && (
          <div>
            {filteredFavorites.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '36px 20px' }}>
                <Bookmark size={28} color="var(--ink-subtle)" style={{ marginBottom: 8 }} />
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Todavía no guardaste favoritos</div>
                <p style={{ margin: '0 auto', maxWidth: 460, fontSize: 13, color: 'var(--ink-muted)' }}>
                  Mientras leés cualquier discurso en la Biblioteca o un capítulo en la Enciclopedia por Temas, tocá el botón <strong>Guardar favorito</strong> para tenerlo siempre a mano acá.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredFavorites.map((f) => (
                  <div key={f.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 5, flexWrap: 'wrap' }}>
                        {f.kind === 'chapter' ? (
                          <span className="badge-gold">Capítulo {f.chapterNum}</span>
                        ) : (
                          <span className="badge-mn">MN {f.mn}{f.label ? ` · §${f.label}` : ''}</span>
                        )}
                        <strong style={{ fontSize: 15 }}>{f.title}</strong>
                      </div>
                      {f.excerpt && (
                        <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)', lineHeight: 1.55 }}>{f.excerpt}</p>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      <button
                        className="btn btn-primary"
                        style={{ fontSize: 12, padding: '5px 10px' }}
                        onClick={() => f.kind === 'chapter' ? onOpenChapter(f.chapterNum) : onOpenSutta(f.mn, f.label || null)}
                      >
                        {f.kind === 'chapter' ? <Layers size={13} /> : <BookOpen size={13} />} Abrir
                      </button>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: 6 }}
                        title="Quitar de favoritos"
                        onClick={() => onRemoveFavorite(f.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PERSONAL STUDY NOTES */}
        {tab === 'notes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <form className="card" onSubmit={handleSaveNote}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--accent)', marginBottom: 10 }}>
                <Sparkles size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
                {editingNoteId ? 'Editando nota personal' : 'Nueva nota personal de estudio'}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px', gap: 10, marginBottom: 10 }}>
                <select
                  value={noteMn}
                  onChange={(e) => setNoteMn(Number(e.target.value))}
                  style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 12.5 }}
                >
                  {suttasData.map((s) => (
                    <option key={s.num} value={s.num}>MN {s.num} — {s.pali} ({s.es})</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={noteLabel}
                  onChange={(e) => setNoteLabel(e.target.value)}
                  placeholder="Párrafo (opcional, ej. 14)"
                  style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 12.5 }}
                />
              </div>
              <textarea
                rows={3}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Escribí aquí tus reflexiones, dudas o conexiones con otros suttas…"
                style={{ width: '100%', padding: '9px 11px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 13.5, lineHeight: 1.55, resize: 'vertical', fontFamily: 'inherit' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                <span style={{ fontSize: 11.5, color: 'var(--ink-subtle)' }}>
                  {isCloudSynced ? 'Se guarda automáticamente en tu cuenta de Firebase (y en caché offline).' : 'Se guarda localmente en esta computadora.'}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {editingNoteId && (
                    <button type="button" className="btn" onClick={() => { setEditingNoteId(null); setNoteText(''); setNoteLabel(''); }}>
                      <X size={13} /> Cancelar
                    </button>
                  )}
                  <button type="submit" className="btn btn-primary" disabled={noteSaving || !noteText.trim()}>
                    <Save size={13} /> {editingNoteId ? 'Actualizar nota' : 'Guardar nota'}
                  </button>
                </div>
              </div>
            </form>

            {filteredNotes.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '28px 20px', color: 'var(--ink-muted)', fontSize: 13 }}>
                Todavía no tenés notas guardadas. Podés escribir la primera arriba o agregar una directamente desde cualquier sutta.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredNotes.map((n) => (
                  <div key={n.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                        <span className="badge-mn">MN {n.mn}{n.label ? ` · §${n.label}` : ''}</span>
                        <strong style={{ fontSize: 14 }}>{n.suttaTitle}</strong>
                      </div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-ghost" style={{ fontSize: 11.5, padding: '4px 8px' }} onClick={() => onOpenSutta(n.mn, n.label || null)}>
                          <BookOpen size={12} /> Ir al sutta
                        </button>
                        <button
                          className="btn btn-ghost"
                          style={{ padding: 5 }}
                          title="Editar"
                          onClick={() => {
                            setEditingNoteId(n.id);
                            setNoteMn(n.mn);
                            setNoteLabel(n.label || '');
                            setNoteText(n.text);
                          }}
                        >
                          <Edit3 size={13} />
                        </button>
                        <button className="btn btn-ghost" style={{ padding: 5 }} title="Borrar" onClick={() => onDeletePersonalNote(n.id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: 13.8, lineHeight: 1.62, whiteSpace: 'pre-wrap', color: 'var(--ink)' }}>
                      {n.text}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ACCOUNT & FEEDBACK */}
        {tab === 'account' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Cloud Account Card */}
            <div className="card">
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--accent)', marginBottom: 8 }}>
                Sincronización en la Nube (Firebase Auth)
              </div>
              {isCloudSynced ? (
                <div>
                  <p style={{ fontSize: 13.5, lineHeight: 1.6, margin: '0 0 12px' }}>
                    Sesión activa como <strong>{user.displayName || 'Estudiante'}</strong> ({user.email}).
                    Tus <strong>{favorites.length} favoritos</strong> y <strong>{personalNotes.length} notas personales</strong> se sincronizan automáticamente en Firestore y siguen disponibles sin internet.
                  </p>
                  <button className="btn" onClick={() => logoutUser()}>
                    <LogOut size={14} /> Cerrar sesión
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className={`btn ${authMode === 'login' ? 'btn-primary' : ''}`} style={{ flex: 1, justifyContent: 'center', fontSize: 12 }} onClick={() => { setAuthMode('login'); setAuthMsg(null); }}>
                      <LogIn size={13} /> Iniciar sesión
                    </button>
                    <button type="button" className={`btn ${authMode === 'register' ? 'btn-primary' : ''}`} style={{ flex: 1, justifyContent: 'center', fontSize: 12 }} onClick={() => { setAuthMode('register'); setAuthMsg(null); }}>
                      <UserPlus size={13} /> Crear cuenta gratis
                    </button>
                  </div>

                  {authMode === 'register' && (
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Tu nombre (opcional)"
                      style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 13 }}
                    />
                  )}
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 13 }}
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Contraseña (mínimo 6 caracteres)"
                    style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 13 }}
                  />

                  {authMsg && (
                    <div className="update-banner" style={{
                      background: authMsg.type === 'error' ? 'rgba(180,50,40,0.1)' : 'var(--accent-light)',
                      color: authMsg.type === 'error' ? '#a6342a' : 'var(--accent)'
                    }}>
                      {authMsg.type === 'error' ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
                      <span>{authMsg.text}</span>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    {authMode === 'login' ? (
                      <button type="button" className="btn btn-ghost" style={{ fontSize: 11.5, padding: '4px 6px' }} onClick={handleResetPass}>
                        Olvidé mi contraseña
                      </button>
                    ) : <span />}
                    <button type="submit" className="btn btn-primary" disabled={authBusy}>
                      {authBusy ? 'Conectando…' : authMode === 'register' ? 'Crear y sincronizar' : 'Entrar'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Reader Corrections & Suggestions Box */}
            <div className="card">
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--gold)', marginBottom: 8 }}>
                Buzón de Correcciones y Sugerencias
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: '0 0 10px', lineHeight: 1.5 }}>
                ¿Encontraste un detalle en una traducción, una nota o una mejora que te gustaría sumar? Se envía de forma privada a la base de Firebase del proyecto.
              </p>
              <form onSubmit={handleSendFeedback} style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px 100px', gap: 8 }}>
                  <select
                    value={fbCategory}
                    onChange={(e) => setFbCategory(e.target.value)}
                    style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 12.5 }}
                  >
                    <option value="sugerencia">Sugerencia</option>
                    <option value="correccion">Corrección de texto</option>
                    <option value="traduccion">Nota / Pāli</option>
                    <option value="error">Error técnico</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={152}
                    value={fbMn}
                    onChange={(e) => setFbMn(e.target.value)}
                    placeholder="MN #"
                    title="Número de MN (0 si es general)"
                    style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 12.5 }}
                  />
                  <input
                    type="text"
                    value={fbLabel}
                    onChange={(e) => setFbLabel(e.target.value)}
                    placeholder="§ (opc.)"
                    style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 12.5 }}
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  minLength={4}
                  value={fbMessage}
                  onChange={(e) => setFbMessage(e.target.value)}
                  placeholder="Contanos tu sugerencia o corrección…"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 13, fontFamily: 'inherit', resize: 'vertical' }}
                />

                {fbMsg && (
                  <div className="update-banner" style={{
                    background: fbMsg.type === 'error' ? 'rgba(180,50,40,0.1)' : 'var(--accent-light)',
                    color: fbMsg.type === 'error' ? '#a6342a' : 'var(--accent)'
                  }}>
                    {fbMsg.type === 'error' ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
                    <span>{fbMsg.text}</span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn btn-primary" disabled={fbBusy || fbMessage.trim().length < 4}>
                    <Send size={13} /> {fbBusy ? 'Enviando…' : 'Enviar aporte'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
