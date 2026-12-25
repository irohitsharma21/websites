// Build-time switches for the live voice call. Plain module (no 'use client'), so pages can read the values.
//   NEXT_PUBLIC_VOICE_LIVE=1            show the live call
//   NEXT_PUBLIC_VOICE_TOKEN_URL=...     where the token function answers (default: this site's /api/voice-token)
export const liveAvailable = process.env.NEXT_PUBLIC_VOICE_LIVE === '1'
export const VOICE_TOKEN_URL = (process.env.NEXT_PUBLIC_VOICE_TOKEN_URL || '/api/voice-token').trim()
