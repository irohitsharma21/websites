// Build-time switches for the live voice call. Plain module (no 'use client'), so pages can read the values.
//   NEXT_PUBLIC_VOICE_LIVE=0            hide the live call
//   NEXT_PUBLIC_VOICE_TOKEN_URL=...     where the token function answers (default: this site's /api/voice-token)
// On since 25 Dec 2026: the four LIVEKIT_* values are set on the Vercel project. Build with NEXT_PUBLIC_VOICE_LIVE=0 to hide it.
export const liveAvailable = process.env.NEXT_PUBLIC_VOICE_LIVE !== '0'
export const VOICE_TOKEN_URL = (process.env.NEXT_PUBLIC_VOICE_TOKEN_URL || '/api/voice-token').trim()
