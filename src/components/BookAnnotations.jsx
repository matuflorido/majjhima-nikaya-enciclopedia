import React, { useState, useEffect } from 'react';
import {
  Highlighter, StickyNote, Sparkles, Trash2, Save, X, Edit3,
  BookA, HelpCircle, Languages
} from 'lucide-react';
import { t } from '../utils/i18n';

export const HIGHLIGHT_COLORS = [
  { id: 'gold', labelEs: 'Dorado · Clave doctrinal', labelEn: 'Gold · Key teaching', swatch: '#E9C46A' },
  { id: 'sage', labelEs: 'Verde · Práctica / Meditación', labelEn: 'Sage · Practice', swatch: '#8AB89B' },
  { id: 'rose', labelEs: 'Terracota · Pregunta / Revisar', labelEn: 'Rose · Question / Review', swatch: '#E29587' },
  { id: 'sky', labelEs: 'Celeste · Término Pāli / Definición', labelEn: 'Sky · Pāli / Definition', swatch: '#8AB6D6' }
];

// Floating Kindle-like toolbar shown immediately when user selects words/phrases in a paragraph
export function SelectionHighlighterBar({
  selectionBar, // { x, y, mn, label, lang, suttaTitle, quote, blk }
  lang = 'en',
  onHighlight, // (color, openNoteAfter)
  onStudyAction, // ('dict' | 'explain' | 'translate')
  onInspect,
  onClose
}) {
  if (!selectionBar) return null;
  return (
    <div
      className="selection-toolbar"
      style={{ left: selectionBar.x, top: selectionBar.y }}
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="selection-toolbar-colors">
        {HIGHLIGHT_COLORS.map((c) => (
          <button
            key={c.id}
            type="button"
            className="hl-swatch-btn"
            style={{ background: c.swatch }}
            title={lang === 'en' ? c.labelEn : c.labelEs}
            onClick={() => onHighlight(c.id, false)}
          />
        ))}
      </div>
      <span className="selection-toolbar-sep" />
      <button
        type="button"
        className="selection-toolbar-btn"
        title="Subrayar y escribir nota personal"
        onClick={() => onHighlight('gold', true)}
      >
        <StickyNote size={13} /> {t(lang, 'selNote')}
      </button>
      {onStudyAction && (
        <>
          <button
            type="button"
            className="selection-toolbar-btn"
            title="Buscar en el Diccionario local (618 términos Pāli↔Sánscrito)"
            onClick={() => onStudyAction('dict')}
          >
            <BookA size={13} /> {t(lang, 'selDict')}
          </button>
          <button
            type="button"
            className="selection-toolbar-btn"
            title="Explicar / Interpretar con notas canónicas locales (0 IA)"
            onClick={() => onStudyAction('explain')}
          >
            <HelpCircle size={13} /> {t(lang, 'selExplain')}
          </button>
          <button
            type="button"
            className="selection-toolbar-btn"
            title="Traducir selección (comparación offline + 15 idiomas)"
            onClick={() => onStudyAction('translate')}
          >
            <Languages size={13} /> {t(lang, 'selTranslate')}
          </button>
        </>
      )}
      <button
        type="button"
        className="selection-toolbar-btn"
        title="Consultar en Inspector Pāli y Maestros"
        onClick={onInspect}
      >
        <Sparkles size={13} /> {t(lang, 'selPali')}
      </button>
      <button
        type="button"
        className="selection-toolbar-close"
        onClick={onClose}
        title="Cerrar"
      >
        <X size={12} />
      </button>
    </div>
  );
}

// Floating pop-up editor when clicking an existing highlight (or creating a highlight + note)
export function HighlightEditorPopup({
  popup, // { hl, x, y }
  lang = 'es',
  onUpdate, // (hlId, patch)
  onDelete, // (hlId)
  onClose
}) {
  const [noteText, setNoteText] = useState(popup?.hl?.note || '');
  const [color, setColor] = useState(popup?.hl?.color || 'gold');

  useEffect(() => {
    setNoteText(popup?.hl?.note || '');
    setColor(popup?.hl?.color || 'gold');
  }, [popup?.hl?.id]);

  if (!popup?.hl) return null;
  const hl = popup.hl;

  const handleSave = () => {
    onUpdate(hl.id, {
      ...hl,
      color,
      note: noteText.trim() || null
    });
    onClose();
  };

  return (
    <>
      <div className="comment-popup-backdrop" onClick={onClose} />
      <div
        className="comment-popup hl-editor-popup"
        style={{ left: popup.x, top: popup.y }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Highlighter size={14} color="var(--gold)" />
            <span className="badge-mn">MN {hl.mn} · §{hl.label}</span>
            <span style={{ fontSize: 11, color: 'var(--ink-subtle)' }}>
              {lang === 'en' ? 'Personal Highlight' : 'Subrayado propio'}
            </span>
          </div>
          <button className="btn btn-ghost" style={{ padding: 3 }} onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <blockquote className={`hl-quote-preview user-hl-${color}`}>
          «{hl.quote}»
        </blockquote>

        {/* Color picker */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '10px 0' }}>
          <span style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 600 }}>
            {lang === 'en' ? 'Color:' : 'Color:'}
          </span>
          {HIGHLIGHT_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`hl-swatch-btn ${color === c.id ? 'active' : ''}`}
              style={{ background: c.swatch }}
              title={lang === 'en' ? c.labelEn : c.labelEs}
              onClick={() => {
                setColor(c.id);
                onUpdate(hl.id, { ...hl, color: c.id, note: noteText.trim() || null });
              }}
            />
          ))}
        </div>

        <textarea
          rows={3}
          autoFocus
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder={lang === 'en' ? 'Write a personal reflection or note about this phrase…' : 'Escribí una reflexión o nota personal sobre este subrayado…'}
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: 8,
            border: '1px solid var(--border)',
            background: 'var(--bg)',
            color: 'var(--ink)',
            fontSize: 13,
            lineHeight: 1.5,
            fontFamily: 'inherit',
            resize: 'vertical'
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, gap: 8 }}>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ color: '#a6342a', fontSize: 12, padding: '5px 8px' }}
            onClick={() => { onDelete(hl.id); onClose(); }}
          >
            <Trash2 size={13} /> {lang === 'en' ? 'Remove' : 'Quitar subrayado'}
          </button>
          <button type="button" className="btn btn-primary" style={{ fontSize: 12 }} onClick={handleSave}>
            <Save size={13} /> {lang === 'en' ? 'Save note' : 'Guardar nota'}
          </button>
        </div>
      </div>
    </>
  );
}

// Inline margin notes & composer shown underneath a paragraph in the reader (like pencil notes in a real book)
export function ParagraphMarginNotes({
  mn,
  label,
  suttaTitle,
  notes = [], // personalNotes attached to this (mn, label)
  highlightNotes = [], // highlights on this (mn, label) that also have a note
  composerOpen = false,
  lang = 'es',
  onCloseComposer,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onClickHighlight
}) {
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState('');

  if (!composerOpen && notes.length === 0 && highlightNotes.length === 0) return null;

  const submitNew = async (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    await onAddNote({ mn, label: String(label), suttaTitle, text: draft.trim() });
    setDraft('');
    onCloseComposer?.();
  };

  return (
    <div className="para-margin-box" onClick={(e) => e.stopPropagation()}>
      {highlightNotes.map((hl) => (
        <div
          key={`hln-${hl.id}`}
          className={`para-margin-note hl-border-${hl.color || 'gold'}`}
          onClick={(e) => onClickHighlight?.(hl, e)}
          style={{ cursor: 'pointer' }}
        >
          <div className="para-margin-note-head">
            <span>
              <Highlighter size={11} style={{ verticalAlign: -1, marginRight: 4 }} />
              <strong>«{hl.quote.slice(0, 68)}{hl.quote.length > 68 ? '…' : ''}»</strong>
            </span>
            <span style={{ fontSize: 10.5, color: 'var(--ink-subtle)' }}>
              {lang === 'en' ? 'Edit' : 'Editar'}
            </span>
          </div>
          <div className="para-margin-note-body">{hl.note}</div>
        </div>
      ))}

      {notes.map((n) => (
        <div key={n.id} className="para-margin-note">
          {editingId === n.id ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <textarea
                rows={2}
                value={editDraft}
                onChange={(e) => setEditDraft(e.target.value)}
                style={{ width: '100%', padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 12.8, fontFamily: 'inherit' }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                <button type="button" className="btn btn-ghost" style={{ fontSize: 11, padding: '3px 7px' }} onClick={() => setEditingId(null)}>
                  {lang === 'en' ? 'Cancel' : 'Cancelar'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ fontSize: 11, padding: '3px 8px' }}
                  onClick={async () => {
                    if (!editDraft.trim()) return;
                    await onUpdateNote(n.id, { ...n, text: editDraft.trim() });
                    setEditingId(null);
                  }}
                >
                  <Save size={11} /> {lang === 'en' ? 'Save' : 'Guardar'}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="para-margin-note-head">
                <span>
                  <StickyNote size={11} style={{ verticalAlign: -1, marginRight: 4 }} />
                  <strong>{lang === 'en' ? 'Your note' : 'Tu nota en este párrafo'}</strong>
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ padding: 2 }}
                    title={lang === 'en' ? 'Edit note' : 'Editar nota'}
                    onClick={() => { setEditingId(n.id); setEditDraft(n.text); }}
                  >
                    <Edit3 size={11} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ padding: 2 }}
                    title={lang === 'en' ? 'Delete note' : 'Borrar nota'}
                    onClick={() => onDeleteNote(n.id)}
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>
              <div className="para-margin-note-body">{n.text}</div>
            </>
          )}
        </div>
      ))}

      {composerOpen && (
        <form className="para-margin-composer" onSubmit={submitNew}>
          <textarea
            rows={2}
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={lang === 'en' ? `Write your note for MN ${mn} · §${label}…` : `Escribí tu nota personal para MN ${mn} · §${label}…`}
            style={{ width: '100%', padding: '7px 9px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 12.8, fontFamily: 'inherit', resize: 'vertical' }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 6 }}>
            <button type="button" className="btn btn-ghost" style={{ fontSize: 11.5, padding: '4px 8px' }} onClick={onCloseComposer}>
              {lang === 'en' ? 'Cancel' : 'Cancelar'}
            </button>
            <button type="submit" className="btn btn-primary" style={{ fontSize: 11.5, padding: '4px 10px' }} disabled={!draft.trim()}>
              <Save size={12} /> {lang === 'en' ? 'Save note' : 'Guardar nota'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
