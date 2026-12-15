import React, { useState } from 'react';

function HardwareVector({ variant = 'hardware', title = '' }) {
  const v = String(variant || 'hardware').toLowerCase();

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B1D14] via-[#10291D] to-[#06130D] p-6 select-none">
      <div
        className="absolute inset-0 opacity-35 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 35%, rgba(0, 233, 149, 0.16), transparent 65%)',
        }}
      />

      {v === 'smartphone' && (
        <svg viewBox="0 0 180 140" className="w-40 h-32 relative z-10" fill="none" aria-hidden="true">
          <rect x="58" y="12" width="64" height="116" rx="11" fill="#06130D" stroke="#376C52" strokeWidth="2.5" />
          <rect x="63" y="18" width="54" height="104" rx="7" fill="#0B1D14" stroke="#00C878" strokeOpacity="0.4" strokeWidth="1" />
          <rect x="69" y="25" width="20" height="28" rx="5" fill="#10291D" stroke="#00E995" strokeOpacity="0.5" strokeWidth="1.2" />
          <circle cx="79" cy="33" r="4" stroke="#00E995" strokeWidth="1.5" />
          <circle cx="79" cy="45" r="4" stroke="#00C878" strokeWidth="1.5" />
          <path d="M74 96H106" stroke="#376C52" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )}

      {v === 'audio' && (
        <svg viewBox="0 0 180 140" className="w-40 h-32 relative z-10" fill="none" aria-hidden="true">
          <path d="M46 74C46 46 65 26 90 26C115 26 134 46 134 74" stroke="#376C52" strokeWidth="7" strokeLinecap="round" />
          <path d="M52 72C52 48 68 32 90 32C112 32 128 48 128 72" stroke="#00C878" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
          <rect x="38" y="66" width="22" height="44" rx="11" fill="#0B1D14" stroke="#00E995" strokeWidth="2" />
          <rect x="120" y="66" width="22" height="44" rx="11" fill="#0B1D14" stroke="#00E995" strokeWidth="2" />
          <line x1="49" y1="78" x2="49" y2="98" stroke="#087B4C" strokeWidth="2" strokeLinecap="round" />
          <line x1="131" y1="78" x2="131" y2="98" stroke="#087B4C" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}

      {v === 'watch' && (
        <svg viewBox="0 0 180 140" className="w-40 h-32 relative z-10" fill="none" aria-hidden="true">
          <rect x="74" y="10" width="32" height="26" rx="4" fill="#087B4C" fillOpacity="0.45" stroke="#376C52" strokeWidth="1.5" />
          <rect x="74" y="104" width="32" height="26" rx="4" fill="#087B4C" fillOpacity="0.45" stroke="#376C52" strokeWidth="1.5" />
          <circle cx="90" cy="70" r="36" fill="#06130D" stroke="#376C52" strokeWidth="3" />
          <circle cx="90" cy="70" r="29" fill="#0B1D14" stroke="#00E995" strokeWidth="1.5" strokeOpacity="0.65" />
          <path d="M90 50V70L103 78" stroke="#00E995" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="90" cy="70" r="2.5" fill="#F2FFF7" />
        </svg>
      )}

      {v === 'camera' && (
        <svg viewBox="0 0 180 140" className="w-40 h-32 relative z-10" fill="none" aria-hidden="true">
          <rect x="34" y="42" width="112" height="72" rx="10" fill="#06130D" stroke="#376C52" strokeWidth="2.5" />
          <path d="M64 42L72 28H108L116 42" fill="#0B1D14" stroke="#376C52" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="90" cy="78" r="25" fill="#0B1D14" stroke="#00C878" strokeWidth="2.5" />
          <circle cx="90" cy="78" r="16" stroke="#00E995" strokeWidth="1.5" strokeOpacity="0.7" />
          <circle cx="90" cy="78" r="7" fill="#087B4C" fillOpacity="0.5" />
          <rect x="122" y="52" width="12" height="6" rx="2" fill="#00E995" />
        </svg>
      )}

      {v === 'laptop' && (
        <svg viewBox="0 0 180 140" className="w-40 h-32 relative z-10" fill="none" aria-hidden="true">
          <rect x="36" y="28" width="108" height="68" rx="6" fill="#06130D" stroke="#376C52" strokeWidth="2.5" />
          <rect x="43" y="35" width="94" height="54" rx="3" fill="#0B1D14" stroke="#00C878" strokeOpacity="0.4" strokeWidth="1" />
          <path d="M22 98H158L150 112H30L22 98Z" fill="#10291D" stroke="#00E995" strokeOpacity="0.55" strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="76" y1="104" x2="104" y2="104" stroke="#00E995" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}

      {(v === 'smarthome' || v === 'accessory' || v === 'hardware') && (
        <svg viewBox="0 0 180 140" className="w-40 h-32 relative z-10" fill="none" aria-hidden="true">
          <rect x="46" y="26" width="88" height="88" rx="14" fill="#06130D" stroke="#376C52" strokeWidth="2.5" />
          <rect x="56" y="36" width="68" height="68" rx="10" fill="#0B1D14" stroke="#00C878" strokeOpacity="0.45" strokeWidth="1.2" />
          <circle cx="90" cy="70" r="18" stroke="#00E995" strokeWidth="2" />
          <path d="M82 70H98M90 62V78" stroke="#00C878" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}

      <span className="mt-2 text-xs font-mono text-[#9CB7A8] tracking-wide truncate max-w-[90%] relative z-10">
        {title || 'BGLCart Precision Series'}
      </span>
    </div>
  );
}

export function ProductVisual({ imageUrl, visualVariant, alt, className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt || 'BGLCart Product'}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return <HardwareVector variant={visualVariant} title={alt} />;
}
