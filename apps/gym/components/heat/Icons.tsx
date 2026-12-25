const base = { viewBox: '0 0 24 24', width: 24, height: 24, fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'square', 'aria-hidden': true } as const
export const Book = () => (<svg {...base}><path d="M2 12h20" /><path d="M6 6v12M18 6v12M10 9v6M14 9v6" /></svg>)
export const Week = () => (<svg {...base}><path d="M4 5h16v15H4zM4 10h16M9 3v4M15 3v4" /></svg>)
export const Lift = () => (<svg {...base}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.4" /></svg>)
export const Desk = () => (<svg {...base}><path d="M3 5h18v11H3zM8 20h8M12 16v4" /></svg>)
export const Close = () => (<svg {...base}><path d="m6 6 12 12M18 6 6 18" /></svg>)
export const Back = () => (<svg {...base}><path d="M20 12H5M11 6l-6 6 6 6" /></svg>)
export const Tick = () => (<svg {...base} strokeWidth={3}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>)
