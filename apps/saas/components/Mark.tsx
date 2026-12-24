// The Pheri mark: a round that leaves the shop and comes back to it.
export default function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="7" fill="#0d1117" />
      <path d="M10 22V12.5a3.5 3.5 0 0 1 3.5-3.5h5A3.5 3.5 0 0 1 22 12.5v2a3.5 3.5 0 0 1-3.5 3.5H10" fill="none" stroke="#b6f000" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="10" cy="22.5" r="2.6" fill="#fff" />
    </svg>
  )
}
