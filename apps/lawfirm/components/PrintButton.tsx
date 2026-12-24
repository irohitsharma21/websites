'use client'

export function PrintButton({ children = 'Print this page', className = 'btn quiet' }: { children?: string; className?: string }) {
  return (
    <button type="button" className={`${className} noprint`} onClick={() => window.print()}>
      {children}
    </button>
  )
}
