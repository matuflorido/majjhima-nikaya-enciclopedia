import React, { useEffect, useState } from 'react';

const SPOKE_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export default function SplashScreen({ visible, version = '2.4.0-beta.1', statusText = '', onFinish }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setExiting(false);
    const tFade = setTimeout(() => setExiting(true), 2550);
    const tDone = setTimeout(() => onFinish?.(), 3100);
    return () => {
      clearTimeout(tFade);
      clearTimeout(tDone);
    };
  }, [visible, onFinish]);

  if (!visible) return null;

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    setTimeout(() => onFinish?.(), 340);
  };

  return (
    <div
      className={`splash-overlay ${exiting ? 'splash-exit' : ''}`}
      onClick={handleSkip}
      role="dialog"
      aria-label="Iniciando Majjhima Nikāya Enciclopedia"
    >
      <div className="splash-aura" />

      <div className="splash-center">
        <svg
          viewBox="0 0 240 205"
          className="splash-svg"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="splashGoldGrad" x1="30" y1="20" x2="210" y2="185" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f4da93" />
              <stop offset="48%" stopColor="#d4a44e" />
              <stop offset="100%" stopColor="#9c6f26" />
            </linearGradient>
          </defs>

          {/* Stationary Lotus Petals (stillness & foundation) */}
          <g className="splash-lotus" stroke="url(#splashGoldGrad)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 65 138 C 46 125, 36 105, 33 88 C 49 92, 60 103, 66 116" />
            <path d="M 175 138 C 194 125, 204 105, 207 88 C 191 92, 180 103, 174 116" />
            <path d="M 76 146 C 58 135, 50 118, 49 102 C 62 107, 70 118, 74 130" />
            <path d="M 164 146 C 182 135, 190 118, 191 102 C 178 107, 170 118, 166 130" />
            <path d="M 116 164 C 98 168, 82 167, 68 159 C 78 148, 96 147, 114 156" />
            <path d="M 124 164 C 142 168, 158 167, 172 159 C 162 148, 144 147, 126 156" />
          </g>

          {/* Rotating Dhammacakka Wheel (movement of Dhamma & Kamma) */}
          <g className="splash-wheel">
            <circle cx="120" cy="104" r="54" stroke="url(#splashGoldGrad)" strokeWidth="4.2" />
            <circle cx="120" cy="104" r="45.5" stroke="url(#splashGoldGrad)" strokeWidth="2.4" />
            {SPOKE_ANGLES.map((deg) => (
              <g key={deg} transform={`rotate(${deg} 120 104)`}>
                <path
                  d="M 117.5 90.5 L 118.4 76 L 116.5 72 L 118.5 58.5 L 121.5 58.5 L 123.5 72 L 121.6 76 L 122.5 90.5 Z"
                  fill="url(#splashGoldGrad)"
                  fillOpacity="0.28"
                  stroke="url(#splashGoldGrad)"
                  strokeWidth="1.8"
                />
                <path
                  d="M 116.8 49.5 C 116.8 44, 123.2 44, 123.2 49.5 Z"
                  fill="url(#splashGoldGrad)"
                />
                <circle cx="120" cy="43.2" r="2.1" fill="url(#splashGoldGrad)" />
              </g>
            ))}
            <circle cx="120" cy="104" r="13.5" fill="#0d2f24" stroke="url(#splashGoldGrad)" strokeWidth="3.2" />
            <circle cx="120" cy="104" r="7" stroke="url(#splashGoldGrad)" strokeWidth="2" />
          </g>
        </svg>

        <div className="splash-title-block">
          <div className="splash-main-title">MAJJHIMA NIKĀYA</div>
          <div className="splash-subtitle">Enciclopedia Theravāda · El giro del Dhamma</div>
          <div className="splash-meta">
            v{version}{statusText ? ` · ${statusText}` : ''}
          </div>
        </div>
      </div>

      <div className="splash-skip-hint">Clic para entrar</div>
    </div>
  );
}
