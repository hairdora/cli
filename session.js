/* Copyright 2025 HairDora LLC */
const createSessionStore = require('@monorepool/agentfirst/sessionStore.js')

// ~/.hairdora/ holding both credential kinds: the accessToken +
// refreshToken pair a browser login stores, and the API key secret
// `login --with-key` stores. The directory is only created on first use —
// `hairdora --help` leaves nothing behind.
module.exports = createSessionStore({ productDirName: 'hairdora' })
