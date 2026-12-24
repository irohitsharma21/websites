export default function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" focusable="false">
      <rect width="28" height="28" fill="#4fe3bc" />
      <path d="M6 7.5 L13 12.5 L15 17 L22 20.5" fill="none" stroke="#04130f" strokeWidth="2" />
      <rect x="3.5" y="5" width="5" height="5" fill="#04130f" />
      <circle cx="14" cy="14.8" r="2.4" fill="#04130f" />
      <rect x="19.5" y="18" width="5" height="5" fill="#04130f" />
    </svg>
  )
}
