import React, { useState } from 'react';

const FALLBACK_THEMES = {
  Steel: { bg: '#e5eaee', fg: '#334155', label: 'Stainless Steel' },
  Aluminium: { bg: '#e8e6e3', fg: '#44403c', label: 'Heavy Aluminium' },
  Brass: { bg: '#f4e7c5', fg: '#85581f', label: 'Pure Brass' },
  Copper: { bg: '#f5dcd0', fg: '#8c3b19', label: 'Pure Copper' },
  Marriage: { bg: '#ebe5d8', fg: '#173d32', label: 'Marriage Set' },
  Pooja: { bg: '#f6e7c1', fg: '#7c4d12', label: 'Pooja Essentials' },
  Gifting: { bg: '#e3ece6', fg: '#173d32', label: 'Curated Gift' },
};

export default function SmartImage({ src, alt, category = 'Steel', className = '' }) {
  const [failed, setFailed] = useState(false);
  const theme = FALLBACK_THEMES[category] || FALLBACK_THEMES.Steel;

  if (!src || failed) {
    return (
      <div
        className={`smart-fallback ${className}`}
        style={{ background: theme.bg, color: theme.fg }}
        role="img"
        aria-label={alt}
      >
        <svg viewBox="0 0 64 64" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="1.6">
          <ellipse cx="32" cy="24" rx="20" ry="6" />
          <path d="M12 24v12c0 8 9 14 20 14s20-6 20-14V24" />
          <path d="M8 26c-3 0-4 2-4 4s1 4 4 4M56 26c3 0 4 2 4 4s-1 4-4 4" />
          <path d="M24 14c0-3 2-5 2-7M32 13c0-3 2-5 2-7M40 14c0-3 2-5 2-7" strokeLinecap="round" />
        </svg>
        <span>{theme.label}</span>
      </div>
    );
  }

  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />;
}
