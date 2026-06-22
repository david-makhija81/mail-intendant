import React from "react";

export function GmailLogo({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      width="20"
      height="20"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* Right blue panel */}
      <path fill="#4285F4" d="M45 20v21a3 3 0 0 1-3 3h-7V20l10-1z" />
      {/* Left green panel */}
      <path fill="#34A853" d="M3 20v21a3 3 0 0 0 3 3h7V20L3 21z" />
      {/* V-fold / envelope folds in Red */}
      <path fill="#EA4335" d="M35 11l-11 9L13 11a2 2 0 0 0-3 2v20h5V20l9 7 9-7v13h5V13a2 2 0 0 0-3-2z" />
      {/* Top yellow fold */}
      <path fill="#FBBC05" d="M35 11V7a3 3 0 0 0-3-3H16a3 3 0 0 0-3 3v4l11 9 11-9z" />
    </svg>
  );
}

export function OutlookLogo({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      width="20"
      height="20"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* Background Document (Blue) */}
      <rect x="14" y="6" width="26" height="36" rx="3" fill="#0078d4" />
      
      {/* Document details (subtle white lines inside envelope) */}
      <line x1="20" y1="16" x2="34" y2="16" stroke="white" strokeWidth="2.5" strokeLinecap="round" opacity="0.3" />
      <line x1="20" y1="24" x2="34" y2="24" stroke="white" strokeWidth="2.5" strokeLinecap="round" opacity="0.3" />
      <line x1="20" y1="32" x2="34" y2="32" stroke="white" strokeWidth="2.5" strokeLinecap="round" opacity="0.3" />
      
      {/* Foreground envelope panel (Darker Blue) */}
      <rect x="6" y="14" width="20" height="20" rx="3" fill="#106ebe" />
      
      {/* Letter 'O' inside foreground box */}
      <text
        x="11"
        y="29"
        fill="white"
        fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        fontWeight="bold"
        fontSize="15"
      >
        O
      </text>
    </svg>
  );
}
