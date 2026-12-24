'use client'

export function AckButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        try {
          localStorage.setItem('rkb.notice', '1')
        } catch {
          /* private mode: the slip simply returns next visit */
        }
        document.documentElement.dataset.notice = 'read'
        document.getElementById('main')?.focus({ preventScroll: true })
      }}
    >
      I understand
    </button>
  )
}
