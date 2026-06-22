import React from "react";

interface LogoProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

export function MailIntendantLogo({ className, ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <defs>
        {/* Modern circular-badge purple-to-black gradient */}
        <linearGradient id="purpleBlackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8b5cf6" /> {/* Vibrant Violet */}
          <stop offset="40%" stopColor="#4f46e5" /> {/* Indigo */}
          <stop offset="100%" stopColor="#09090b" /> {/* Slate 950/Black */}
        </linearGradient>
      </defs>

      {/* ── Background Circle Gradient ── */}
      <circle cx="50" cy="50" r="50" fill="url(#purpleBlackGrad)" />

      {/* ── Scaled Postman Silhouette Group ── */}
      <g transform="translate(17.5, 17.5) scale(0.65)">
        {/* ── Hat Cap (White) ── */}
        <path d="M 22,23 C 22,21.5 24,14 26,13 C 34,10 66,10 74,13 C 76,14 78,21.5 78,23 C 78,24.5 76,27 74,27.5 C 66,29 34,29 26,27.5 C 24,27 22,24.5 22,23 Z" fill="white" />
        
        {/* ── Hat Badge (Gradient cutout) ── */}
        <circle cx="50" cy="18.5" r="2.5" fill="url(#purpleBlackGrad)" />
        
        {/* ── Visor (White) ── */}
        <path d="M 27.5,30.5 C 33,38 67,38 72.5,30.5 C 72.5,30.5 67,41 50,41 C 33,41 27.5,30.5 27.5,30.5 Z" fill="white" />
        
        {/* ── Chin / Lower Head (White) ── */}
        <path d="M 26.5,37 C 26.5,37 32,52 50,52 C 68,52 73.5,37 73.5,37 C 73.5,37 68,56 50,56 C 32,56 26.5,37 26.5,37 Z" fill="white" />
        
        {/* ── Torso & Shoulders (White) ── */}
        <path d="M 14,80 C 14,64 24,57.5 33.5,57.5 C 37,57.5 41.5,60 41.5,60 L 50,71.5 L 58.5,60 C 58.5,60 63,57.5 66.5,57.5 C 76,57.5 86,64 86,80 C 86,84 83,84 81,84 L 70,84 L 70,68 C 70,65.8 68.2,64 66,64 L 34,64 C 31.8,64 30,65.8 30,68 L 30,84 L 19,84 C 17,84 14,84 14,80 Z" fill="white" />
        
        {/* ── Envelope (White with Gradient Stroke) ── */}
        <rect x="30" y="64" width="40" height="24" rx="2" fill="white" />
        <path d="M 30,65.5 L 50,78 L 70,65.5" stroke="url(#purpleBlackGrad)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x="30" y="64" width="40" height="24" rx="2" stroke="url(#purpleBlackGrad)" strokeWidth="3.5" fill="none" />
      </g>
    </svg>
  );
}
