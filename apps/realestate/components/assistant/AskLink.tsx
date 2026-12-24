'use client'
/** Opens the assistant from inside a page, for when the floating button has stepped aside. */
export function AskLink({ className }: { className?: string }) {
  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => window.dispatchEvent(new Event('surmai:ask'))}>
      Ask a question
    </button>
  )
}
