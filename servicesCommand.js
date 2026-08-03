/* Copyright 2025 HairDora LLC */
const commander = require('commander')
const {
  printJson,
  withJson,
  fail,
} = require('@monorepool/agentfirst/output.js')
const buildQuery = require('./buildQuery.js')
const parseBody = require('./parseBody.js')
const api = require('./request.js')
const resolveSalonId = require('./resolveSalonId.js')
const { dim, bold, cyan } = require('./formatOutput.js')

function servicesCommand() {
  const command = new commander.Command('services')
  command.description(
    'manage the services of your organization (services:read / services:write)',
  )

  withJson(
    command
      .command('list')
      .description('list services (GET /api/services)')
      .option('--salonId <salonId>', 'only services of this salon')
      .option('-n, --limit <limit>', 'max results (0 means no limit)')
      .option('--skip <skip>', 'skip the first N results')
      .option('--fields <fields>', 'comma-separated projection of fields'),
  ).action(async options => {
    try {
      const services = await api.get(
        `/api/services${buildQuery({
          salonId: options.salonId,
          limit: options.limit,
          skip: options.skip,
          fields: options.fields,
        })}`,
      )

      if (options.json) {
        printJson(services)
        return
      }

      if (services.length === 0) {
        console.log('No services found')
        return
      }

      console.log(`Found ${services.length} service(s):`)
      services.forEach((service, index) => {
        const price =
          service.price !== undefined ? ` — price ${service.price}` : ''
        console.log(
          `${index + 1}. ${service.name || service._id}${price}` +
            ` (${service._id})`,
        )
      })
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  withJson(
    command
      .command('get <serviceId>')
      .description('raw JSON for one service (GET /api/services/:serviceId)'),
  ).action(async (serviceId, options) => {
    try {
      const service = await api.get(`/api/services/${serviceId}`)
      printJson(service)
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  withJson(
    command
      .command('read <serviceId>')
      .description('read one service formatted for the terminal'),
  ).action(async (serviceId, options) => {
    try {
      const service = await api.get(`/api/services/${serviceId}`)
      if (options.json) {
        printJson(service)
        return
      }
      if (!service) {
        console.log('Service not found')
        return
      }
      console.log()
      console.log(bold(service.name || service._id))
      console.log(dim(service._id))
      console.log()
      if (service.price !== undefined) {
        console.log(`${cyan('price')}  ${service.price}`)
      }
      if (service.description) {
        console.log(`${cyan('description')}  ${service.description}`)
      }
      if (service.salonId) {
        console.log(`${cyan('salonId')}  ${service.salonId}`)
      }
      if (service.creationTime) {
        console.log(`${cyan('created')}  ${service.creationTime}`)
      }
      console.log()
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  withJson(
    command
      .command('add')
      .description(
        'create a service (POST /api/services, fires service.created)',
      )
      .requiredOption('--name <name>', 'service name')
      .option(
        '--salonId <salonId>',
        'salon the service belongs to (required unless the key is locked to one salon)',
      )
      .option('--price <price>', 'price in the salon currency')
      .option('--description <description>', 'free-text service description')
      .option(
        '--body <json>',
        'extra JSON fields merged into the request body',
      ),
  ).action(async options => {
    try {
      const body = options.body ? parseBody(options.body) : {}
      const service = await api.post('/api/services', {
        ...body,
        name: options.name,
        ...(options.salonId && { salonId: options.salonId }),
        ...(options.price !== undefined && {
          price: parseFloat(options.price),
        }),
        ...(options.description && { description: options.description }),
      })
      if (options.json) {
        printJson({ ok: true, id: service._id })
        return
      }
      printJson(service)
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  withJson(
    command
      .command('update <serviceId>')
      .description(
        'update a service (PUT /api/services/:serviceId, fires service.updated)',
      )
      .option('--name <name>', 'service name')
      .option('--price <price>', 'price in the salon currency')
      .option('--description <description>', 'free-text service description')
      .option('--salonId <salonId>', 'salon the service belongs to')
      .option(
        '--body <json>',
        'extra JSON fields merged into the request body',
      ),
  ).action(async (serviceId, options) => {
    try {
      const body = options.body ? parseBody(options.body) : {}
      const salonId = await resolveSalonId(options, body, () =>
        api.get(`/api/services/${serviceId}`),
      )
      const service = await api.put(`/api/services/${serviceId}`, {
        ...body,
        _id: serviceId,
        ...(salonId && { salonId }),
        ...(options.name && { name: options.name }),
        ...(options.price !== undefined && {
          price: parseFloat(options.price),
        }),
        ...(options.description && { description: options.description }),
      })
      if (options.json) {
        printJson({ ok: true, id: service._id })
        return
      }
      printJson(service)
    } catch (error) {
      fail(error, { json: options.json })
    }
  })

  withJson(
    command
      .command('delete <serviceId...>')
      .description(
        'delete one or more services by id (DELETE /api/services/:serviceId)',
      ),
  ).action(async (serviceIds, options) => {
    const deleted = []
    for (let index = 0; index < serviceIds.length; index += 1) {
      const serviceId = serviceIds[index]
      try {
        await api.del(`/api/services/${serviceId}`)
        deleted.push(serviceId)
        if (!options.json) {
          console.log(`deleted ${serviceId}`)
        }
      } catch (error) {
        fail(error, { json: options.json })
      }
    }
    if (options.json) {
      printJson({ ok: deleted.length === serviceIds.length, deleted })
    }
  })

  return command
}

module.exports = servicesCommand
