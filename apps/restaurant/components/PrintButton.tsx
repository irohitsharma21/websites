'use client'
export function PrintButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.print()}>
      <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M5 6V2h8v4M5 13H2.5V6h13v7H13M5 10.5h8V16H5z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
      Print this menu
    </button>
  )
}
