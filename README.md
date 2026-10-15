# hairdora

The HairDora command-line interface — read and manage the salons, clients,
services and appointments of your hair salon from the terminal, and from
scripts and AI agents.

It wraps the public HairDora REST API documented at
[hairdora.com/developers](https://www.hairdora.com/developers/).

## Install

```bash
npm install -g hairdora
# or run it without installing
npx hairdora --help
```

Requires Node.js 18 or newer.

## Create an account

No HairDora account yet? You do not need a browser:

```bash
hairdora signup --email owner@example.com
```

The password is generated and printed exactly once (pass `--password` to
choose your own). Signing up creates your organization and its first salon,
and stores the session, so every command below works immediately afterwards.
Add `--json` for a machine-readable result.

## Log in

Three ways, all stored in `~/.hairdora/`:

```bash
hairdora login               # asks which method to use
hairdora login --browser     # opens app.hairdora.com to authorize
hairdora login --device      # approve from a phone or another computer
hairdora login --with-key    # masked prompt for an API key secret
hairdora logout              # clears the session and any stored key
```

`hairdora login --device` is for a terminal whose browser you cannot use: a
remote desktop without copy and paste, an SSH session, a server. It prints a
link, a QR code and a one-time code: open the link on your phone or on any
computer where you are signed in to HairDora, check that the code matches and
approve. The terminal then stores a session of its own, as `--browser` does. The
code works once and expires after ten minutes.

API keys are created by an organization administrator in the HairDora
dashboard, in the salon's API keys section; the secret is shown once, at
creation. The secret is never accepted as a command argument — it would land
in your shell history and in every `ps` listing — so it is prompted for, or
read from the environment:

```bash
export HAIRDORA_API_KEY=<key secret>
hairdora salons list
```

Precedence is: stored browser session, then stored key, then
`HAIRDORA_API_KEY`. Without a terminal and without credentials, commands fail
immediately with instructions on stderr and exit code 1 — nothing opens a
browser you cannot see.

Keys carry per-resource scopes and new keys start read-only, so a write can
fail with `403` on a valid key; widen it in the dashboard. The scope
vocabulary is `appointments:read`, `appointments:write`, `clients:read`,
`clients:write`, `services:read`, `services:write` and `salons:read`. There is
no `salons:write` scope — a salon is created when you sign up, not by an
integration.

## Commands

### Salons (read-only)

```bash
hairdora salons list                 # id, name, city
hairdora salons get <salonId>        # raw JSON
hairdora salons read <salonId>       # formatted: contact, currency, timezone
```

### Clients

```bash
hairdora clients list [--salonId <id>] [--email <email>] [--userId <id>]
                      [--ids id1,id2] [--fields name,email] [-n 25] [--skip 0]
hairdora clients get <clientId>
hairdora clients read <clientId>
hairdora clients add --name "Jane Fonda" [--salonId <id>] [--email <email>]
                     [--phone <phone>] [--language en] [--body '<json>']
hairdora clients update <clientId> [--name] [--email] [--phone] [--language]
                                   [--salonId] [--body '<json>']
hairdora clients delete <clientId...>
```

### Services

```bash
hairdora services list [--salonId <id>] [--fields name,price] [-n 50] [--skip 0]
hairdora services get <serviceId>
hairdora services read <serviceId>
hairdora services add --name "Cut and blow-dry" [--price 45] [--salonId <id>]
                      [--description <text>] [--body '<json>']
hairdora services update <serviceId> [--name] [--price] [--description]
                                     [--salonId] [--body '<json>']
hairdora services delete <serviceId...>
```

Prices are plain numbers in the salon's own currency.

### Appointments

```bash
hairdora appointments list [--salonId <id>] [--clientId <id>]
                           [--startTime <iso>] [--endTime <iso>]
                           [--sortField startTime] [--sortDirection ASC]
                           [--fields ...] [-n 25] [--skip 0]
hairdora appointments get <appointmentId>
hairdora appointments read <appointmentId>
hairdora appointments add --startTime <iso> [--endTime <iso>] [--salonId <id>]
                          [--clientId <id>] [--note <text>] [--body '<json>']
hairdora appointments update <appointmentId> [--startTime] [--endTime]
                             [--status SCHEDULED|CLIENT_ARRIVED|NO_SHOW|CANCELED]
                             [--clientId] [--note] [--salonId] [--body '<json>']
hairdora appointments delete <appointmentId...>
```

`--startTime`/`--endTime` are ISO 8601 instants and the list filter is a
half-open window (`startTime >= from`, `endTime < to`). Prefer
`--status CANCELED` over `delete`: deleting is permanent and also removes the
appointment's scheduled reminders.

Every write needs a `--salonId` unless the key is locked to a single salon;
`update` reuses the record's own salon when the flag is omitted (one extra
read). Writes fire your organization's webhook subscriptions
(`client.created`, `appointment.updated`, …) exactly like dashboard edits.

### Skills and introspection

```bash
hairdora skills list           # the agent guides bundled with this version
hairdora skills get hairdora   # print one in full
hairdora schema                # the whole command tree as JSON
hairdora schema clients list   # one subtree only
```

## Output contract

Every data command accepts `--json` and then prints real, parseable JSON on
stdout — no colors, no ANSI escapes. Mutations with `--json` print a small
result object (`{ "ok": true, "id": … }`). Errors always go to stderr with
exit code 1; with `--json` they are a single JSON line
(`{"error":{"message":…,"status":…}}`), so stdout stays parseable.

```bash
hairdora clients list --json | jq '.[] | {id: ._id, name, email}'
```

`hairdora --help` and `hairdora <command> --help` document every flag.

## Configuration

| Variable           | Purpose                                                    |
| ------------------ | ---------------------------------------------------------- |
| `HAIRDORA_API_KEY` | API key secret used when no session is stored              |
| `HAIRDORA_API_URL` | Override the API endpoint (defaults to the production API) |

## Usage with AI agents

HairDora publishes [Agent Skills](https://agentskills.io) that teach coding
agents how to drive this CLI and the HairDora MCP connector:

```bash
npx skills add hairdora/skills
```

That installs into Claude Code, Cursor, Codex, Gemini CLI and any other agent
following the Skills standard. The same guides ship inside this package,
version-matched to the commands you have installed —
`hairdora skills get hairdora` prints one on demand — and `hairdora schema`
lets an agent discover the command tree without scraping help text.

For a chat-native connector instead of a CLI, add the MCP server at
`https://mcp.hairdora.com/mcp`; setup for each client is documented at
[hairdora.com/developers](https://www.hairdora.com/developers/#mcp).

## License

[Apache-2.0](LICENSE)
