/** Build a wa.me link with a prefilled message. `number` in international format, e.g. "+91 98765 43210". */
export function whatsappLink(number: string, message: string): string {
  const digits = number.replace(/[^\d]/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
