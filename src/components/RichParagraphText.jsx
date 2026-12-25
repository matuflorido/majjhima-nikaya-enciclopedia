import React, { useMemo } from 'react';
import { normalizeText } from '../utils/searchEngine';

// Key Pali technical terms to softly underline for instant glossary pop-ups
const CORE_PALI_REGEX = /\b(dukkha|anicca|anattā|suññatā|nibbāna|kamma|dhamma|saṅgha|jhāna|jhānas|samādhi|sati|satipaṭṭhāna|vipassanā|samatha|sīla|paññā|mettā|karuṇā|muditā|upekkhā|vedanā|saññā|saṅkhāra|saṅkhārā|viññāṇa|khandha|āyatana|phassa|taṇhā|upādāna|avijjā|āsava|āsavas|bhikkhu|bhikkhus|bhikkhunī|arahant|tathāgata|māra|brahmā|samaṇa|papañca|sakkāya|vimutti|virāga|nirodha|bojjhaṅga|saṁsāra|nekkhamma|vitakka|vicāra|animitta|appaṇihita)\b/gi;

export default function RichParagraphText({
  text,
  richText,
  mn,
  showInlineNotes = true,
  glossaryMap, // normalized term -> { term, def }
  onClickNote, // (mn, noteNum, event)
  onClickGlossary // (glossaryEntry, event)
}) {
  const source = showInlineNotes && richText ? richText : text;

  const nodes = useMemo(() => {
    if (!source) return null;
    // 1. Split by [[NOTE:N]] tokens first
    const chunks = source.split(/(\[\[NOTE:\d+\]\])/g);
    const out = [];

    chunks.forEach((chunk, ci) => {
      const m = chunk.match(/^\[\[NOTE:(\d+)\]\]$/);
      if (m) {
        const nNum = parseInt(m[1], 10);
        out.push(
          <button
            key={`n-${ci}-${nNum}`}
            type="button"
            className="inline-note-badge"
            title={`Ver comentario / nota ${nNum} de MN ${mn}`}
            onClick={(e) => {
              e.stopPropagation();
              onClickNote(mn, nNum, e);
            }}
          >
            {nNum}
          </button>
        );
        return;
      }

      if (!chunk) return;
      if (!glossaryMap || !showInlineNotes) {
        out.push(chunk);
        return;
      }

      // 2. Softly underline recognized Pali technical terms for 1-click glossary pop-up
      const subParts = chunk.split(CORE_PALI_REGEX);
      subParts.forEach((sp, si) => {
        if (si % 2 === 1) {
          const norm = normalizeText(sp).replace(/s$/, '');
          const entry = glossaryMap[normalizeText(sp)] || glossaryMap[norm];
          if (entry) {
            out.push(
              <span
                key={`g-${ci}-${si}`}
                className="inline-pali-term"
                title={`${entry.term}: ${entry.def}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onClickGlossary(entry, e);
                }}
              >
                {sp}
              </span>
            );
            return;
          }
        }
        out.push(sp);
      });
    });

    return out;
  }, [source, mn, showInlineNotes, glossaryMap, onClickNote, onClickGlossary]);

  return <>{nodes}</>;
}
