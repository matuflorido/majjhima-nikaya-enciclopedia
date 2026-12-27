import React, { useState } from 'react';
import {
  Bookmark, StickyNote, Cloud, CloudOff, LogIn, LogOut, UserPlus,
  Trash2, Edit3, Save, X, Send, CheckCircle2, AlertCircle, BookOpen,
  Layers, Search, Sparkles, Highlighter, Download, User, ShieldCheck
} from 'lucide-react';
import {
  isAdminUser,
  signInEmail,
  upgradeAccountWithEmail,
  resetPassword,
  logoutUser,
  submitFeedbackCloud,
  friendlyFirebaseError
} from '../services/firebaseClient';
import { HIGHLIGHT_COLORS } from './BookAnnotations';
import BetaAdminDashboard from './BetaAdminDashboard';

export default function StudyCloudView({
  user,
  activeUserName = '',
  highlights = [],
  favorites,
  personalNotes,
  suttasData,
  appVersion,
  lang = 'es',
  onOpenSutta,
  onOpenChapter,
  onRemoveFavorite,
  onAddPersonalNote,
  onUpdatePersonalNote,
  onDeletePersonalNote,
  onUpdateHighlight,
  onDeleteHighlight,
  onRenameProfile,
  onSwitchProfile
}) {
  const [tab, setTab] = useState(highlights.length > 0 ? 'highlights' : 'favorites'); // 'highlights' | 'favorites' | 'notes' | 'account'
  const [filterQ, setFilterQ] = useState('');
  const [colorFilter, setColorFilter] = useState('all');

  // Inline highlight editing inside My Study
  const [editingHlId, setEditingHlId] = useState(null);
  const [hlNoteDraft, setHlNoteDraft] = useState('');

  // Note composer state
  const [noteMn, setNoteMn] = useState(9);
  const [noteLabel, setNoteLabel] = useState('');
  const [noteText, setNoteText] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteSaving, setNoteSaving] = useState(false);

  // Auth & Profile rename form state
  const [profileNameDraft, setProfileNameDraft] = useState(activeUserName || '');
  const [profileSavedMsg, setProfileSavedMsg] = useState('');
  const [authMode, setAuthMode] = useState('register'); // default to linking email to current passwordless profile
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState(activeUserName || '');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMsg, setAuthMsg] = useState(null);

  // Feedback form state
  const [fbCategory, setFbCategory] = useState('sugerencia');
  const [fbMn, setFbMn] = useState(0);
  const [fbLabel, setFbLabel] = useState('');
  const [fbMessage, setFbMessage] = useState('');
  const [fbBusy, setFbBusy] = useState(false);
  const [fbMsg, setFbMsg] = useState(null);

  const hasEmailAccount = Boolean(user && !user.isAnonymous);
  const isCloudSynced = Boolean(user?.uid);
  const isAdmin = isAdminUser(user);

  const filteredHighlights = highlights.filter((h) => {
    if (colorFilter !== 'all' && (h.color || 'gold') !== colorFilter) return false;
    if (!filterQ.trim()) return true;
    const q = filterQ.toLowerCase();
    return (
      String(h.quote || '').toLowerCase().includes(q) ||
      String(h.note || '').toLowerCase().includes(q) ||
      String(h.suttaTitle || '').toLowerCase().includes(q) ||
      `mn ${h.mn}`.includes(q)
    );
  });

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

  const handleExportNotebook = () => {
    const lines = [
      '# Cuaderno Personal — Majjhima Nikāya Enciclopedia',
      `Exportado: ${new Date().toLocaleString()}`,
      `Subrayados: ${highlights.length} · Marcadores: ${favorites.length} · Notas: ${personalNotes.length}`,
      ''
    ];
    if (highlights.length > 0) {
      lines.push('## Subrayados', '');
      highlights.forEach((h) => {
        lines.push(`### MN ${h.mn} · §${h.label} (${(h.lang || 'es').toUpperCase()}) — ${h.suttaTitle}`);
        lines.push(`> «${h.quote}»`);
        if (h.note) lines.push('', `**Nota:** ${h.note}`);
        lines.push('');
      });
    }
    if (personalNotes.length > 0) {
      lines.push('## Notas Personales', '');
      personalNotes.forEach((n) => {
        lines.push(`### MN ${n.mn}${n.label ? ` · §${n.label}` : ''} — ${n.suttaTitle}`);
        lines.push(n.text, '');
      });
    }
    if (favorites.length > 0) {
      lines.push('## Marcadores y Favoritos', '');
      favorites.forEach((f) => {
        const ref = f.kind === 'chapter' ? `Capítulo ${f.chapterNum}` : `MN ${f.mn}${f.label ? ` · §${f.label}` : ''}`;
        lines.push(`- **${ref}** — ${f.title}`);
        if (f.excerpt) lines.push(`  > ${f.excerpt}`);
      });
      lines.push('');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Mi_Cuaderno_Majjhima_Nikaya_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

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
        await upgradeAccountWithEmail(email, password, displayName || activeUserName);
        setAuthMsg({ type: 'ok', text: 'Correo vinculado sin perder tus subrayados ni notas. Ahora podés abrir tu mismo espacio desde otra compu.' });
      } else {
        await signInEmail(email, password);
        setAuthMsg({ type: 'ok', text: 'Sesión iniciada. Tus subrayados, marcadores y notas ya se cargaron desde Firebase.' });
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
      <div style={{ maxWidth: 1040, margin: '0 auto' }}>
        {/* Header Card */}
        <div className="sutta-hero" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1.3, textTransform: 'uppercase', color: 'var(--gold)' }}>
              {lang === 'zh'
                ? '個人修學筆記 · 離線 + Firebase 雲端同步'
                : lang === 'pt'
                ? 'Meu Livro Próprio · Destaques, Marcadores e Notas'
                : lang === 'en'
                ? 'Personal Study Book · Offline + Firebase Sync'
                : 'Tu Libro Propio · Subrayados, Marcadores y Notas'}
            </div>
            <h1 style={{ fontSize: 28, margin: '4px 0 4px' }}>
              {activeUserName
                ? (lang === 'zh' ? `${activeUserName} 的修學筆記本` : lang === 'pt' ? `Caderno de ${activeUserName}` : lang === 'en' ? `${activeUserName}’s Study Notebook` : `Cuaderno de ${activeUserName}`)
                : (lang === 'zh' ? '我的修學筆記本' : lang === 'pt' ? 'Meu Estudo e Livro Anotado' : lang === 'en' ? 'My Study Notebook' : 'Mi Estudio y Libro Anotado')}
            </h1>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
              {lang === 'zh'
                ? '私人專屬空間：僅您本人可見所有畫線、眉批與收藏書籤。'
                : lang === 'pt'
                ? 'Espaço privado sob seu perfil: apenas você vê seus destaques, notas e marcadores.'
                : lang === 'en'
                ? 'Private to your profile: only you see your highlights, margin notes, and bookmarks.'
                : 'Espacio privado bajo tu usuario: solo vos ves tus subrayados, notas al margen y marcadores.'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {(highlights.length + favorites.length + personalNotes.length) > 0 && (
              <button className="btn" style={{ padding: '7px 11px', fontSize: 12 }} onClick={handleExportNotebook} title="Descargar copia de todos tus subrayados y notas">
                <Download size={14} /> {lang === 'en' ? 'Export (.md)' : 'Exportar cuaderno'}
              </button>
            )}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 13px',
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: isCloudSynced ? 'var(--accent-light)' : 'var(--bg-soft)'
              }}
            >
              {isCloudSynced ? <Cloud size={18} color="var(--accent)" /> : <CloudOff size={18} color="var(--ink-subtle)" />}
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: isCloudSynced ? 'var(--accent)' : 'var(--ink)' }}>
                  {activeUserName || user?.displayName || user?.email || 'Estudiante'}
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                  {hasEmailAccount
                    ? 'Sincronizado con email'
                    : isCloudSynced
                      ? 'Perfil privado activo (sin contraseña)'
                      : 'Guardado local (offline)'}
                </div>
              </div>
              <button className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 11.5 }} onClick={() => setTab('account')}>
                <User size={13} /> Perfil
              </button>
            </div>
          </div>
        </div>

        {/* Tab Strip */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button className={`btn ${tab === 'highlights' ? 'btn-primary' : ''}`} onClick={() => setTab('highlights')}>
              <Highlighter size={14} /> {lang === 'en' ? 'Highlights' : 'Subrayados'} ({highlights.length})
            </button>
            <button className={`btn ${tab === 'favorites' ? 'btn-primary' : ''}`} onClick={() => setTab('favorites')}>
              <Bookmark size={14} /> {lang === 'en' ? 'Bookmarks' : 'Marcadores'} ({favorites.length})
            </button>
            <button className={`btn ${tab === 'notes' ? 'btn-primary' : ''}`} onClick={() => setTab('notes')}>
              <StickyNote size={14} /> {lang === 'en' ? 'Margin Notes' : 'Mis Notas'} ({personalNotes.length})
            </button>
            <button className={`btn ${tab === 'account' ? 'btn-primary' : ''}`} onClick={() => setTab('account')}>
              <Cloud size={14} /> {lang === 'en' ? 'Account & Inbox' : 'Cuenta y Buzón'}
            </button>
            {isAdmin && (
              <button
                className={`btn ${tab === 'admin' ? 'btn-primary' : ''}`}
                style={tab !== 'admin' ? { borderColor: 'var(--gold)', color: 'var(--gold)' } : undefined}
                onClick={() => setTab('admin')}
                title="Panel exclusivo de administrador (solo visible para tu cuenta)"
              >
                <ShieldCheck size={14} /> Seguimiento Beta (Admin)
              </button>
            )}
          </div>

          {tab !== 'account' && tab !== 'admin' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-elev)', border: '1px solid var(--border)', borderRadius: 8, padding: '5px 10px', minWidth: 230 }}>
              <Search size={13} color="var(--ink-subtle)" />
              <input
                type="text"
                value={filterQ}
                onChange={(e) => setFilterQ(e.target.value)}
                placeholder={lang === 'en' ? 'Filter by sutta, quote or note…' : 'Filtrar por sutta, frase o nota…'}
                style={{ border: 'none', outline: 'none', background: 'transparent', color: 'var(--ink)', fontSize: 12.5, width: '100%' }}
              />
            </div>
          )}
        </div>

        {/* TAB 0: HIGHLIGHTS */}
        {tab === 'highlights' && (
          <div>
            {/* Color Filter Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
              <button
                className={`chip ${colorFilter === 'all' ? 'active' : ''}`}
                onClick={() => setColorFilter('all')}
              >
                {lang === 'en' ? 'All colors' : 'Todos los colores'} ({highlights.length})
              </button>
              {HIGHLIGHT_COLORS.map((c) => {
                const cnt = highlights.filter((h) => (h.color || 'gold') === c.id).length;
                return (
                  <button
                    key={c.id}
                    className={`chip ${colorFilter === c.id ? 'active' : ''}`}
                    onClick={() => setColorFilter(c.id)}
                  >
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: c.swatch, display: 'inline-block', border: '1px solid rgba(0,0,0,0.2)' }} />
                    {(lang === 'en' ? c.labelEn : c.labelEs).split('·')[0].trim()} ({cnt})
                  </button>
                );
              })}
            </div>

            {filteredHighlights.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '38px 22px' }}>
                <Highlighter size={30} color="var(--gold)" style={{ marginBottom: 8 }} />
                <div style={{ fontWeight: 700, fontSize: 15.5, marginBottom: 6 }}>
                  {highlights.length === 0
                    ? (lang === 'en' ? 'No highlights yet' : 'Todavía no subrayaste ningún pasaje')
                    : (lang === 'en' ? 'No highlights match your filter' : 'Ningún subrayado coincide con ese filtro')}
                </div>
                <p style={{ margin: '0 auto', maxWidth: 490, fontSize: 13.2, color: 'var(--ink-muted)', lineHeight: 1.55 }}>
                  {lang === 'en'
                    ? 'While reading any sutta or thematic chapter, select any word or sentence with your mouse — a floating highlighter bar will appear with 4 colors and a quick Note button.'
                    : 'Mientras leés cualquier discurso en la Biblioteca o en los 19 Capítulos, seleccioná cualquier palabra o frase con el mouse: va a aparecer la barra flotante con 4 colores de resaltador y botón para dejar una nota pegada.'}
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                {filteredHighlights.map((hl) => {
                  const isEditing = editingHlId === hl.id;
                  return (
                    <div key={hl.id} className={`card study-hl-card hl-border-${hl.color || 'gold'}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                          <span className="badge-mn">MN {hl.mn} · §{hl.label}</span>
                          <span className="badge-gold" style={{ fontSize: 10 }}>{(hl.lang || 'es').toUpperCase()}</span>
                          <strong style={{ fontSize: 14 }}>{hl.suttaTitle}</strong>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          {HIGHLIGHT_COLORS.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              className={`hl-swatch-mini ${(hl.color || 'gold') === c.id ? 'active' : ''}`}
                              style={{ background: c.swatch }}
                              title={lang === 'en' ? c.labelEn : c.labelEs}
                              onClick={() => onUpdateHighlight?.(hl.id, { ...hl, color: c.id })}
                            />
                          ))}
                          <button
                            className="btn btn-primary"
                            style={{ fontSize: 11.5, padding: '4px 10px', marginLeft: 4 }}
                            onClick={() => onOpenSutta(hl.mn, hl.label, hl.lang)}
                          >
                            <BookOpen size={12} /> {lang === 'en' ? 'Go to passage' : 'Volver al pasaje'}
                          </button>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: 5 }}
                            title={lang === 'en' ? 'Add / Edit note' : 'Agregar o editar nota'}
                            onClick={() => {
                              setEditingHlId(isEditing ? null : hl.id);
                              setHlNoteDraft(hl.note || '');
                            }}
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: 5 }}
                            title={lang === 'en' ? 'Delete highlight' : 'Quitar subrayado'}
                            onClick={() => onDeleteHighlight?.(hl.id)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      <blockquote className={`hl-quote-preview user-hl-${hl.color || 'gold'}`} style={{ margin: '0 0 8px' }}>
                        «{hl.quote}»
                      </blockquote>

                      {isEditing ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                          <textarea
                            rows={2}
                            autoFocus
                            value={hlNoteDraft}
                            onChange={(e) => setHlNoteDraft(e.target.value)}
                            placeholder={lang === 'en' ? 'Add your reflection on this highlight…' : 'Escribí tu nota personal sobre este subrayado…'}
                            style={{ width: '100%', padding: '7px 9px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 13, fontFamily: 'inherit' }}
                          />
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                            <button className="btn btn-ghost" style={{ fontSize: 11.5, padding: '4px 8px' }} onClick={() => setEditingHlId(null)}>
                              {lang === 'en' ? 'Cancel' : 'Cancelar'}
                            </button>
                            <button
                              className="btn btn-primary"
                              style={{ fontSize: 11.5, padding: '4px 10px' }}
                              onClick={async () => {
                                await onUpdateHighlight?.(hl.id, { ...hl, note: hlNoteDraft.trim() || null });
                                setEditingHlId(null);
                              }}
                            >
                              <Save size={12} /> {lang === 'en' ? 'Save note' : 'Guardar nota'}
                            </button>
                          </div>
                        </div>
                      ) : hl.note ? (
                        <div style={{ fontSize: 13.2, lineHeight: 1.55, color: 'var(--ink)', background: 'var(--bg-soft)', padding: '8px 11px', borderRadius: 7, whiteSpace: 'pre-wrap' }}>
                          <strong style={{ fontSize: 11.5, color: 'var(--accent)', display: 'block', marginBottom: 2 }}>
                            ✎ {lang === 'en' ? 'Personal note:' : 'Tu nota:'}
                          </strong>
                          {hl.note}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 1: FAVORITES / BOOKMARKS */}
        {tab === 'favorites' && (
          <div>
            {filteredFavorites.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '36px 20px' }}>
                <Bookmark size={28} color="var(--ink-subtle)" style={{ marginBottom: 8 }} />
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                  {lang === 'en' ? 'No bookmarks saved yet' : 'Todavía no guardaste marcadores'}
                </div>
                <p style={{ margin: '0 auto', maxWidth: 460, fontSize: 13, color: 'var(--ink-muted)' }}>
                  {lang === 'en'
                    ? 'Bookmark entire suttas, chapters, or individual paragraphs by clicking the ribbon icon next to any paragraph.'
                    : 'Podés marcar suttas completos, capítulos o párrafos individuales tocando el ícono de señalador junto a cualquier párrafo.'}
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
                        {f.kind === 'para' && <span className="badge-gold" style={{ fontSize: 10 }}>Párrafo marcado</span>}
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
                        {f.kind === 'chapter' ? <Layers size={13} /> : <BookOpen size={13} />} {lang === 'en' ? 'Open' : 'Volver'}
                      </button>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: 6 }}
                        title="Quitar marcador"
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
                Todavía no tenés notas guardadas. Podés escribir la primera arriba o tocar el ícono de nota en cualquier párrafo mientras leés.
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
                          <BookOpen size={12} /> Ir al pasaje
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
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Passwordless User Profile Section */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--accent)', marginBottom: 8 }}>
                  Tu Usuario Personal (Sin Contraseña)
                </div>
                <p style={{ fontSize: 12.6, color: 'var(--ink-muted)', margin: '0 0 8px', lineHeight: 1.5 }}>
                  Tus <strong>{highlights.length} subrayados</strong>, <strong>{favorites.length} marcadores</strong> y <strong>{personalNotes.length} notas</strong> están guardados de forma privada solo para tu usuario (<strong>{activeUserName || 'Estudiante'}</strong>) y se recuerdan siempre al abrir el programa.
                </p>
                <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                  <input
                    type="text"
                    value={profileNameDraft}
                    onChange={(e) => { setProfileNameDraft(e.target.value); setProfileSavedMsg(''); }}
                    placeholder="Tu nombre o apodo…"
                    maxLength={60}
                    style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 13 }}
                  />
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ fontSize: 12 }}
                    disabled={profileNameDraft.trim().length < 2}
                    onClick={async () => {
                      await onRenameProfile?.(profileNameDraft.trim());
                      setProfileSavedMsg('Nombre actualizado.');
                    }}
                  >
                    <Save size={13} /> Guardar
                  </button>
                </div>
                {profileSavedMsg && (
                  <div style={{ fontSize: 11.5, color: 'var(--accent)', fontWeight: 600, marginBottom: 4 }}>✓ {profileSavedMsg}</div>
                )}
                {onSwitchProfile && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ fontSize: 11.5, padding: '4px 6px', color: 'var(--ink-muted)' }}
                    onClick={() => {
                      if (window.confirm('¿Querés cambiar de usuario en esta computadora? Tus notas quedan guardadas en tu perfil actual.')) {
                        onSwitchProfile();
                      }
                    }}
                  >
                    <LogOut size={12} /> Cambiar de usuario en esta compu
                  </button>
                )}
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--gold)', marginBottom: 6 }}>
                  Opcional: Respaldo entre dispositivos (Email)
                </div>
                {hasEmailAccount ? (
                  <div>
                    <p style={{ fontSize: 13, lineHeight: 1.55, margin: '0 0 10px' }}>
                      Cuenta vinculada a <strong>{user.email}</strong>. Podés abrir tus mismas notas y subrayados en cualquier Mac o Windows.
                    </p>
                    <button className="btn" style={{ fontSize: 12 }} onClick={() => logoutUser()}>
                      <LogOut size={13} /> Cerrar sesión de email
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                    <p style={{ fontSize: 12, color: 'var(--ink-muted)', margin: 0, lineHeight: 1.48 }}>
                      No hace falta contraseña para usar esta compu. Solo si querés abrir tus mismas marcas en <em>otra computadora</em>, vinculá un correo acá:
                    </p>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className={`btn ${authMode === 'register' ? 'btn-primary' : ''}`} style={{ flex: 1, justifyContent: 'center', fontSize: 11.5 }} onClick={() => { setAuthMode('register'); setAuthMsg(null); }}>
                        <UserPlus size={12} /> Vincular mi correo
                      </button>
                      <button type="button" className={`btn ${authMode === 'login' ? 'btn-primary' : ''}`} style={{ flex: 1, justifyContent: 'center', fontSize: 11.5 }} onClick={() => { setAuthMode('login'); setAuthMsg(null); }}>
                        <LogIn size={12} /> Ya tengo correo
                      </button>
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@correo.com"
                      style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 13 }}
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Contraseña (mínimo 6 caracteres)"
                      style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 13 }}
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
                      <button type="submit" className="btn btn-primary" style={{ fontSize: 12 }} disabled={authBusy}>
                        {authBusy ? 'Conectando…' : authMode === 'register' ? 'Vincular sin perder notas' : 'Recuperar cuenta'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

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

        {/* TAB 5: EXCLUSIVE ADMIN BETA TELEMETRY (ONLY matuflorido@gmail.com) */}
        {tab === 'admin' && isAdmin && (
          <BetaAdminDashboard user={user} onOpenSutta={onOpenSutta} />
        )}
      </div>
    </div>
  );
}
