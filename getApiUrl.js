/* Copyright 2025 HairDora LLC */

// Production HairDora API. Override with HAIRDORA_API_URL for staging/dev.
module.exports = function getApiUrl() {
  return process.env.HAIRDORA_API_URL || 'https://api.hairdora.com'
}
