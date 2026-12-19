import { useId } from 'react'

interface LogoProps {
  variant?: 'icon' | 'compact' | 'full'
  className?: string
}

export function Logo({ variant = 'full', className = '' }: LogoProps) {
  const gradientId = useId().replaceAll(':', '')
  return (
    <span className={`numora-logo numora-logo-${variant} ${className}`.trim()}>
      <svg className="numora-logo-mark" viewBox="0 0 48 48" role="img" aria-label="Numora orbital nexus logo">
        <defs>
          <linearGradient id={`numora-ribbon-a-${gradientId}`} x1="4" y1="40" x2="40" y2="8" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8B5CF6" />
            <stop offset=".52" stopColor="#8BDFFF" />
            <stop offset="1" stopColor="#39D9FF" />
          </linearGradient>
          <linearGradient id={`numora-ribbon-b-${gradientId}`} x1="11" y1="7" x2="39" y2="42" gradientUnits="userSpaceOnUse">
            <stop stopColor="#39D9FF" />
            <stop offset=".53" stopColor="#C2F5FF" />
            <stop offset="1" stopColor="#8B5CF6" />
          </linearGradient>
          <linearGradient id={`numora-ribbon-highlight-${gradientId}`} x1="7" y1="12" x2="39" y2="35" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E5FCFF" stopOpacity=".9" />
            <stop offset="1" stopColor="#91A8FF" stopOpacity=".15" />
          </linearGradient>
        </defs>
        <path d="M9 37V11.5c0-2.1 2.6-3.1 4-1.5l22 25c1.4 1.6 4 .6 4-1.5V11" fill="none" stroke={`url(#numora-ribbon-a-${gradientId})`} strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M9 11v25.5c0 2.1 2.6 3.1 4 1.5l22-25c1.4-1.6 4-.6 4 1.5V37" fill="none" stroke={`url(#numora-ribbon-b-${gradientId})`} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M11.2 14.2 34.7 40M13.2 8.7l22.1 25.1" fill="none" stroke={`url(#numora-ribbon-highlight-${gradientId})`} strokeWidth=".8" strokeLinecap="round" opacity=".7" />
        <circle cx="9" cy="11" r="2.1" fill="#DDFBFF" />
        <circle cx="39" cy="37" r="2.1" fill="#BDA7FF" />
      </svg>
      {variant !== 'icon' && (
        <span className="numora-logo-type">
          <strong>NUMORA</strong>
          {variant === 'full' && <small>VALIDATE. VERIFY. UNDERSTAND.</small>}
        </span>
      )}
    </span>
  )
}
