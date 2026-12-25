import React, { useMemo } from 'react';
import { normalizeText } from '../utils/searchEngine';

// Key Pali technical terms to softly underline for instant glossary pop-ups
const CORE_PALI_REGEX = /\b(dukkha|anicca|anattā|suññatā|nibbāna|kamma|dhamma|saṅgha|jhāna|jhānas|samādhi|sati|satipaṭṭhāna|vipassanā|samatha|sīla|paññā|mettā|karuṇā|muditā|upekkhā|vedanā|saññā|saṅkhāra|saṅkhārā|viññāṇa|khandha|āyatana|phassa|taṇhā|upādāna|avijjā|āsava|āsavas|bhikkhu|bhikkhus|bhikkhunī|arahant|tathāgata|māra|brahmā|samaṇa|papañca|sakkāya|vimutti|virāga|nirodha|bojjhaṅga|saṁsāra|nekkhamma|vitakka|vicāra|animitta|appaṇihita)\b/gi;

function renderGlossarySlice(str, keyPrefix, glossaryMap, showInlineNotes, onClickGlossary) {
  if (!str) return null;
  if (!glossaryMap || !showInlineNotes || !onClickGlossary) return str;

  const subParts = str.split(CORE_PALI_REGEX);
  return subParts.map((sp, si) => {
    if (si % 2 === 1) {
      const norm = normalizeText(sp).replace(/s$/, '');
      const entry = glossaryMap[normalizeText(sp)] || glossaryMap[norm];
      if (entry) {
        return (
          <span
            key={`${keyPrefix}-g-${si}`}
            className="inline-pali-term"
            title={`${entry.term}: ${entry.def}`}
            onClick={(e) => {
              const sel = window.getSelection()?.toString().trim();
              if (sel && sel.length >= 2) return;
              e.stopPropagation();
              onClickGlossary(entry, e);
            }}
          >
            {sp}
          </span>
        );
      }
    }
    return sp;
  });
}

export default function RichParagraphText({
  text,
  richText,
  mn,
  showInlineNotes = true,
  showHighlights = true,
  highlights = [], // [{ id, quote, color, note, ... }]
  glossaryMap, // normalized term -> { term, def }
  onClickNote, // (mn, noteNum, event)
  onClickGlossary, // (glossaryEntry, event)
  onClickHighlight // (highlightObj, event)
}) {
  const source = showInlineNotes && richText ? richText : text;

  const nodes = useMemo(() => {
    if (!source) return null;

    // 1. Parse source into note badges and text segments with continuous plain-text offsets
    const rawChunks = source.split(/(\[\[NOTE:\d+\]\])/g);
    const segments = [];
    let plainText = '';

    rawChunks.forEach((chunk) => {
      if (!chunk) return;
      const m = chunk.match(/^\[\[NOTE:(\d+)\]\]$/);
      if (m) {
        segments.push({ type: 'note', num: parseInt(m[1], 10) });
      } else {
        const start = plainText.length;
        plainText += chunk;
        segments.push({ type: 'text', text: chunk, start, end: plainText.length });
      }
    });

    // 2. Locate user highlights in plainText (works even when a highlight spans across a footnote badge!)
    const ranges = [];
    if (showHighlights && highlights && highlights.length > 0) {
      const lowerPlain = plainText.toLowerCase();
      const sorted = [...highlights]
        .filter((h) => h?.quote && h.quote.trim().length >= 2)
        .sort((a, b) => b.quote.length - a.quote.length);

      sorted.forEach((hl) => {
        const q = hl.quote.trim();
        let idx = plainText.indexOf(q);
        if (idx === -1) idx = lowerPlain.indexOf(q.toLowerCase());
        if (idx === -1) return;
        const start = idx;
        const end = idx + q.length;
        // Skip if completely overlapping an already placed longer highlight
        const overlaps = ranges.some((r) => !(end <= r.start || start >= r.end));
        if (!overlaps) {
          ranges.push({ start, end, hl });
        }
      });
      ranges.sort((a, b) => a.start - b.start);
    }

    // 3. Render segments with highlights + inline footnote badges + Pāli glossary underlines
    const out = [];
    segments.forEach((seg, si) => {
      if (seg.type === 'note') {
        out.push(
          <button
            key={`n-${si}-${seg.num}`}
            type="button"
            className="inline-note-badge"
            title={`Ver comentario / nota ${seg.num} de MN ${mn}`}
            onClick={(e) => {
              e.stopPropagation();
              onClickNote?.(mn, seg.num, e);
            }}
          >
            {seg.num}
          </button>
        );
        return;
      }

      // Slice text segment against overlapping highlight ranges
      const overlapping = ranges.filter((r) => r.end > seg.start && r.start < seg.end);
      if (overlapping.length === 0) {
        out.push(
          <React.Fragment key={`t-${si}`}>
            {renderGlossarySlice(seg.text, `t-${si}`, glossaryMap, showInlineNotes, onClickGlossary)}
          </React.Fragment>
        );
        return;
      }

      let cursor = seg.start;
      overlapping.forEach((r, ri) => {
        const hlStart = Math.max(seg.start, r.start);
        const hlEnd = Math.min(seg.end, r.end);

        if (hlStart > cursor) {
          const pre = seg.text.slice(cursor - seg.start, hlStart - seg.start);
          out.push(
            <React.Fragment key={`pre-${si}-${ri}`}>
              {renderGlossarySlice(pre, `pre-${si}-${ri}`, glossaryMap, showInlineNotes, onClickGlossary)}
            </React.Fragment>
          );
        }

        const markedText = seg.text.slice(hlStart - seg.start, hlEnd - seg.start);
        const isLastPiece = hlEnd === r.end;
        out.push(
          <mark
            key={`hl-${si}-${ri}-${r.hl.id}`}
            className={`user-hl user-hl-${r.hl.color || 'gold'} ${r.hl.note ? 'has-note' : ''}`}
            title={r.hl.note ? `Nota personal: ${r.hl.note} (clic para editar)` : 'Subrayado personal (clic para agregar nota o cambiar color)'}
            onClick={(e) => {
              const sel = window.getSelection()?.toString().trim();
              if (sel && sel.length >= 2) return;
              e.stopPropagation();
              onClickHighlight?.(r.hl, e);
            }}
          >
            {markedText}
            {isLastPiece && r.hl.note && (
              <span className="hl-note-dot" aria-label="Tiene nota">✎</span>
            )}
          </mark>
        );

        cursor = hlEnd;
      });

      if (cursor < seg.end) {
        const post = seg.text.slice(cursor - seg.start);
        out.push(
          <React.Fragment key={`post-${si}`}>
            {renderGlossarySlice(post, `post-${si}`, glossaryMap, showInlineNotes, onClickGlossary)}
          </React.Fragment>
        );
      }
    });

    return out;
  }, [source, mn, showInlineNotes, showHighlights, highlights, glossaryMap, onClickNote, onClickGlossary, onClickHighlight]);

  return <>{nodes}</>;
}
