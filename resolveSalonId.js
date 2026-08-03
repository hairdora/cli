/* Copyright 2025 HairDora LLC */

// hairdora/api requires a salonId on every client/service/appointment write
// (`checkStringNotEmpty(salonId, 'missing salonId')`). A key locked to one
// salon supplies it implicitly through response.locals; an organization-wide
// key must send it. On update, when the caller passed no --salonId, reuse the
// salonId of the existing record (costs one extra read).
module.exports = async function resolveSalonId(options, body, getExisting) {
  let salonId = options.salonId || body.salonId
  if (!salonId) {
    const existing = await getExisting()
    salonId = existing?.salonId
  }
  return salonId
}
