/* Copyright 2025 HairDora LLC */
const commander = require('commander')
const {
  printJson,
  withJson,
  fail,
} = require('@monorepool/agentfirst/output.js')
const api = require('./request.js')
const { dim, bold, cyan } = require('./formatOutput.js')

// Salons are read-only through the public API by design: a salon is the
// per-tenant container created at signup, so hairdora/api/handlers/scopes.js
// deliberately has no salons:write scope.
function salonsCommand() {
  const command = new commander.Command('salons')
  command.description(
    'read the salons of your organization (read-only, salons:read)',
  )

  withJson(
    command.command('list').description('list salons (GET /api/salons)'),
  ).action(async options => {
    try {
      const salons = await api.get('/api/salons')

      if (options.json) {
        printJson(salons)
        return
      }

      if (salons.length === 0) {
        console.log('No salons found')
        return
      }

      console.log(`Found ${salons.length} salon(s):`)
      salons.forEach((salon, index) => {
        const location = [salon.city, salon.country].filter(Boolean).join(', ')
        console.log(
          `${index + 1}. ${salon.name || salon._id}` +
            `${location ? ` — ${location}` : ''} (${salon._id})`,
        )
      })
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  withJson(
    command
      .command('get <salonId>')
      .description('raw JSON for one salon (GET /api/salons/:salonId)'),
  ).action(async (salonId, options) => {
    try {
      const salon = await api.get(`/api/salons/${salonId}`)
      printJson(salon)
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  withJson(
    command
      .command('read <salonId>')
      .description('read one salon formatted for the terminal'),
  ).action(async (salonId, options) => {
    try {
      const salon = await api.get(`/api/salons/${salonId}`)
      if (options.json) {
        printJson(salon)
        return
      }
      if (!salon) {
        console.log('Salon not found')
        return
      }
      console.log()
      console.log(bold(salon.name || salon._id))
      console.log(dim(salon._id))
      console.log()
      if (salon.email) console.log(`${cyan('email')}  ${salon.email}`)
      if (salon.phone) console.log(`${cyan('phone')}  ${salon.phone}`)
      if (salon.address) console.log(`${cyan('address')}  ${salon.address}`)
      if (salon.city) console.log(`${cyan('city')}  ${salon.city}`)
      if (salon.country) console.log(`${cyan('country')}  ${salon.country}`)
      if (salon.currency) console.log(`${cyan('currency')}  ${salon.currency}`)
      if (salon.timezone) console.log(`${cyan('timezone')}  ${salon.timezone}`)
      if (salon.language) console.log(`${cyan('language')}  ${salon.language}`)
      if (salon.vanityId) console.log(`${cyan('vanityId')}  ${salon.vanityId}`)
      if (salon.creationTime) {
        console.log(`${cyan('created')}  ${salon.creationTime}`)
      }
      console.log()
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  return command
}

module.exports = salonsCommand
