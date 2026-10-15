#!/usr/bin/env node
/* Copyright 2025 HairDora LLC */

import { existsSync, realpathSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'

import skillsCommand from '@monorepool/agentfirst/skillsCommand.js'
import { program } from 'commander'

import appointmentsCommand from './appointmentsCommand.js'
import clientsCommand from './clientsCommand.js'
import loginCommand from './loginCommand.js'
import logoutCommand from './logoutCommand.js'
import packageJson from './package.json' with { type: 'json' }
import salonsCommand from './salonsCommand.js'
import schemaCommand from './schemaCommand.js'
import servicesCommand from './servicesCommand.js'
import signupCommand from './signupCommand.js'

const cliDirectory = fileURLToPath(new URL('.', import.meta.url))

function isDirectRun() {
  return Boolean(
    process.argv[1] &&
    existsSync(process.argv[1]) &&
    import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href,
  )
}

program
  .name('hairdora')
  .description(
    'hairdora cli — manage the salons, clients, services and appointments' +
      ' of your hair salon from the terminal',
  )
  .version(packageJson.version)
  .addCommand(signupCommand())
  .addCommand(loginCommand())
  .addCommand(logoutCommand())
  .addCommand(salonsCommand())
  .addCommand(clientsCommand())
  .addCommand(servicesCommand())
  .addCommand(appointmentsCommand())
  // baseDirectory must be this file's directory: the shared factory resolves
  // the bundled skills/ relative to it (dist/index.js → ../skills).
  .addCommand(skillsCommand({ baseDirectory: cliDirectory }))

// `schema` describes the assembled program, itself included, so it is added
// after every other command is registered and before parsing.
program.addCommand(schemaCommand(program))
if (isDirectRun()) program.parse(process.argv)

export default program
