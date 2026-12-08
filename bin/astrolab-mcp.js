#!/usr/bin/env node
/**
 * Astrolab MCP Server — Lightweight Stdio-to-Streamable-HTTP Bridge
 * Connects local MCP clients (Claude Desktop, Cursor, Windsurf, Claude Code)
 * directly to the hosted Astrolab MCP endpoint (https://astrolableads.com/mcp).
 */

import readline from 'node:readline'

const VERSION = '1.0.0'
const DEFAULT_ENDPOINT = 'https://astrolableads.com/mcp'

const args = process.argv.slice(2)
if (args.includes('--version') || args.includes('-v')) {
  process.stdout.write(`${VERSION}\n`)
  process.exit(0)
}
if (args.includes('--help') || args.includes('-h')) {
  process.stdout.write(
    [
      `astrolab-mcp v${VERSION}`,
      'Official MCP stdio bridge for Astrolab MENA & GCC B2B Sales Intelligence.',
      '',
      'Environment variables:',
      '  ASTROLAB_API_KEY   Scoped API key (ast_live_...) from https://astrolableads.com',
      `  ASTROLAB_MCP_URL   Remote MCP endpoint (default: ${DEFAULT_ENDPOINT})`,
      ''
    ].join('\n')
  )
  process.exit(0)
}

const endpoint = (process.env.ASTROLAB_MCP_URL || DEFAULT_ENDPOINT).trim()
const apiKey = (process.env.ASTROLAB_API_KEY || '').trim()

function sendJsonRpc(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`)
}

async function handleMessage(line) {
  const trimmed = line.trim()
  if (!trimmed) return

  let msg
  try {
    msg = JSON.parse(trimmed)
  } catch {
    sendJsonRpc({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: 'Parse error: invalid JSON received on stdin.' }
    })
    return
  }

  const hasId = Object.prototype.hasOwnProperty.call(msg, 'id') && msg.id !== undefined

  // Handle local ping without network round-trip
  if (msg.method === 'ping') {
    if (hasId) {
      sendJsonRpc({ jsonrpc: '2.0', id: msg.id, result: {} })
    }
    return
  }

  // Notifications (no id) do not expect a JSON-RPC response on stdout
  if (!hasId && typeof msg.method === 'string' && msg.method.startsWith('notifications/')) {
    return
  }

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': `astrolab-mcp/${VERSION}`
  }
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(msg)
    })

    const rawText = await res.text()
    let parsed
    try {
      parsed = JSON.parse(rawText)
    } catch {
      parsed = null
    }

    if (parsed && parsed.jsonrpc === '2.0') {
      if (hasId) {
        sendJsonRpc(parsed)
      }
      return
    }

    if (!res.ok) {
      if (hasId) {
        sendJsonRpc({
          jsonrpc: '2.0',
          id: msg.id,
          error: {
            code: res.status === 401 ? -32001 : -32000,
            message:
              res.status === 401
                ? 'Unauthorized: set ASTROLAB_API_KEY with a valid ast_live_ key from https://astrolableads.com'
                : `Upstream Astrolab MCP error (HTTP ${res.status})`,
            data: rawText.slice(0, 500)
          }
        })
      }
      return
    }

    if (hasId) {
      sendJsonRpc({
        jsonrpc: '2.0',
        id: msg.id,
        result: parsed ?? {}
      })
    }
  } catch (err) {
    if (hasId) {
      sendJsonRpc({
        jsonrpc: '2.0',
        id: msg.id,
        error: {
          code: -32603,
          message: `Failed to reach Astrolab MCP endpoint (${endpoint}): ${err?.message || String(err)}`
        }
      })
    }
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity
})

rl.on('line', (line) => {
  handleMessage(line).catch((err) => {
    process.stderr.write(`[astrolab-mcp] Unhandled error: ${err?.message || String(err)}\n`)
  })
})
