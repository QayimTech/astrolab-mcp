/**
 * Live smoke test for astrolab-mcp stdio bridge against https://astrolableads.com/mcp
 * Verifies initialize, ping, and tools/list over real stdin/stdout JSON-RPC 2.0.
 */

import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const binPath = path.resolve(__dirname, '../bin/astrolab-mcp.js')

const child = spawn(process.execPath, [binPath], {
  stdio: ['pipe', 'pipe', 'pipe']
})

const responses = []
let buffer = ''

child.stdout.on('data', (chunk) => {
  buffer += chunk.toString('utf8')
  const lines = buffer.split('\n')
  buffer = lines.pop() || ''
  for (const line of lines) {
    if (line.trim()) {
      responses.push(JSON.parse(line))
    }
  }
})

child.stderr.on('data', (chunk) => {
  process.stderr.write(chunk)
})

const requests = [
  { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'smoke-test', version: '1.0.0' } } },
  { jsonrpc: '2.0', id: 2, method: 'ping' },
  { jsonrpc: '2.0', id: 3, method: 'tools/list' }
]

for (const req of requests) {
  child.stdin.write(`${JSON.stringify(req)}\n`)
}
child.stdin.end()

child.on('close', (code) => {
  if (code !== 0) {
    console.error(`FAIL: child exited with code ${code}`)
    process.exit(1)
  }
  const initRes = responses.find((r) => r.id === 1)
  const pingRes = responses.find((r) => r.id === 2)
  const listRes = responses.find((r) => r.id === 3)

  if (!initRes?.result?.serverInfo?.name) {
    console.error('FAIL: initialize response missing serverInfo', initRes)
    process.exit(1)
  }
  if (!pingRes || pingRes.error) {
    console.error('FAIL: ping response invalid', pingRes)
    process.exit(1)
  }
  const toolNames = (listRes?.result?.tools || []).map((t) => t.name)
  const expected = ['astrolab_get_balance', 'astrolab_estimate_coverage', 'astrolab_search_leads', 'astrolab_list_delivered']
  for (const name of expected) {
    if (!toolNames.includes(name)) {
      console.error(`FAIL: missing expected tool ${name}`, toolNames)
      process.exit(1)
    }
  }
  console.log(`PASS: server=${initRes.result.serverInfo.name} v${initRes.result.serverInfo.version}, tools=${toolNames.join(', ')}`)
})
