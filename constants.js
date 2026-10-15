/* Copyright 2025 HairDora LLC */

// The per-product configuration every @monorepool/agentfirst factory needs.
//
// HAIRDORA_API_KEY is read from the environment at request time; a stored
// login (browser session or pasted key) always wins over it, so a globally
// exported key cannot silently hijack an interactive session.
export const binaryName = 'hairdora'

export const appUrl = 'https://app.hairdora.com'
export const envKeyName = 'HAIRDORA_API_KEY'
