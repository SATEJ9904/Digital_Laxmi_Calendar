import React from 'react';

// Original mark for Digital Laxmi Calendar: a marigold-style ring of petals (a
// motif common to Indian festival/calendar art) surrounding a calendar glyph.
// Built as inline SVG (not an image asset) so it stays crisp at any size and can
// be recolored via props without shipping a second file.
export default function BrandLogo({ size = 56, ringColor = '#A16207', coreColor = '#7A1F3D', glyphColor = '#FFF8F0' }) {
  const petalCount = 12;
  const petals = Array.from({ length: petalCount }, (_, i) => {
    const angle = (360 / petalCount) * i;
    return (
      <ellipse
        key={i}
        cx="32"
        cy="7.5"
        rx="3.4"
        ry="7"
        fill={ringColor}
        opacity={i % 2 === 0 ? 1 : 0.65}
        transform={`rotate(${angle} 32 32)`}
      />
    );
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Digital Laxmi Calendar logo"
    >
      <g>{petals}</g>
      <circle cx="32" cy="32" r="19" fill={coreColor} />
      <circle cx="32" cy="32" r="19" fill="none" stroke={ringColor} strokeWidth="1.5" />

      {/* calendar glyph */}
      <rect x="22" y="24" width="20" height="17" rx="3" fill={glyphColor} />
      <rect x="22" y="24" width="20" height="6" rx="3" fill={ringColor} />
      <rect x="26" y="20" width="2.4" height="6" rx="1.2" fill={ringColor} />
      <rect x="35.6" y="20" width="2.4" height="6" rx="1.2" fill={ringColor} />
      <circle cx="27" cy="35" r="1.4" fill={coreColor} />
      <circle cx="32" cy="35" r="1.4" fill={coreColor} />
      <circle cx="37" cy="35" r="1.4" fill={coreColor} />
    </svg>
  );
}
