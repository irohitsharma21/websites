import { useSyncExternalStore } from 'react'

const none = () => () => {}
/** False in the exported HTML and during hydration, true straight after. */
export const useMounted = () => useSyncExternalStore(none, () => true, () => false)
