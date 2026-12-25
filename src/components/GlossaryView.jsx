import React, { useMemo, useState } from 'react';
import { Search, BookA } from 'lucide-react';
import { normalizeText } from '../utils/searchEngine';

export default function GlossaryView({ glossary, onSearchTerm }) {
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const nq = normalizeText(q).trim();
    if (!nq) return glossary;
    return glossary.filter(
      (g) => normalizeText(g.term).includes(nq) || normalizeText(g.def).includes(nq)
    );
  }, [glossary, q]);

  return (
    <div className="content-scroll">
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: 'var(--gold)' }}>
          Vocabulario Técnico del Canon Pāli · {glossary.length} Términos
        </div>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, margin: '4px 0 12px' }}>
          Glosario Pāli–Español
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <div className="global-search-box" style={{ width: '100%', maxWidth: 460, padding: '8px 12px' }}>
            <Search size={15} color="var(--ink-subtle)" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filtrar por término pāli o traducción (ej. suññatā, anicca, vedanā, dukkha)…"
            />
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--ink-subtle)' }}>
            Mostrando {filtered.length} de {glossary.length}
          </span>
        </div>

        <div className="grid-2" style={{ gap: 10 }}>
          {filtered.map((g, idx) => (
            <div key={`${g.term}-${idx}`} className="card" style={{ marginBottom: 0, padding: '12px 14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 16, fontWeight: 700, color: 'var(--accent)' }}>
                  <BookA size={13} style={{ verticalAlign: -2, marginRight: 6 }} />
                  {g.term}
                </div>
                <button
                  className="btn"
                  style={{ padding: '3px 8px', fontSize: 11 }}
                  onClick={() => onSearchTerm(g.term)}
                >
                  Ver pasajes
                </button>
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 4, lineHeight: 1.48 }}>
                {g.def}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
