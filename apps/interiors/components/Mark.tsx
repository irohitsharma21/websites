/** The studio's mark: a room in one-point perspective. */
export function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <rect x="3" y="3" width="42" height="42" />
      <rect x="16" y="12" width="16" height="16" />
      <path d="M3 3l13 9M45 3l-13 9M3 45l13-17M45 45L32 28" />
    </svg>
  )
}
