# Astrolab MCP Server

[![MCP](https://img.shields.io/badge/MCP-2025--03--26-0f172a?logo=anthropic)](https://modelcontextprotocol.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)](./LICENSE)
[![Markets](https://img.shields.io/badge/Markets-MENA%20%26%20GCC-emerald)](https://astrolableads.com)

Official **Model Context Protocol (MCP)** server for **[Astrolab](https://astrolableads.com)** — AI-powered B2B Sales Intelligence across **Saudi Arabia (`SA`), UAE (`AE`), Jordan (`JO`), Egypt (`EG`), Qatar (`QA`), Kuwait (`KW`), Bahrain (`BH`), Oman (`OM`), Iraq (`IQ`), Lebanon (`LB`), Syria (`SY`), and Turkey (`TR`)** (with global expansion planned).

Connect **Claude Desktop**, **Cursor**, **Windsurf**, **Claude Code**, or any MCP-compatible AI agent to discover verified B2B companies in Arabic or English, check market coverage, and retrieve your delivered leads vault.

---

## Key Features

- **Bilingual Arabic & English Search** — Query industries and cities naturally in Arabic or English (e.g., `"شركات المقاولات في الرياض"` or `"cybersecurity companies in Dubai"`).
- **12 Covered MENA, GCC & Turkey Markets** — `SA`, `AE`, `JO`, `EG`, `QA`, `KW`, `BH`, `OM`, `IQ`, `LB`, `SY`, `TR`.
- **Zero-Charge Guarantee** — `NoNewMatches` or source errors deduct **0 credits**. Previously delivered companies are never billed twice.
- **Scoped API Keys & Safety Caps** — Generate revocable `ast_live_...` keys with per-call limits and daily credit caps inside your Astrolab workspace.
- **Compliance First** — Strictly public commercial B2B sources aligned with regional PDPL & GDPR frameworks, with free permanent delisting at [astrolableads.com/opt-out](https://astrolableads.com/opt-out).

---

## Available MCP Tools

| Tool | Cost | Description |
| --- | --- | --- |
| `astrolab_get_balance` | Free | Check remaining credits, available leads estimate, and daily key cap. |
| `astrolab_estimate_coverage` | Free | Estimate instant B2B company coverage for a country, city, and sector before spending credits. |
| `astrolab_search_leads` | 5 credits / new lead | Search and deliver verified B2B companies (name, phone, WhatsApp/PBX role, email, website, city, sector) with idempotency via `request_id`. |
| `astrolab_list_delivered` | Free | Retrieve previously purchased B2B leads from your private Astrolab vault without re-billing. |

---

## Quick Start

### 1. Get Your API Key
1. Sign in at **[astrolableads.com](https://astrolableads.com)** (new accounts receive **25 free credits**).
2. Open **API Keys (`مفاتيح API`)** in the top navigation bar.
3. Create a scoped key (`ast_live_...`).

---

### 2. Connect via Remote Streamable HTTP (Recommended)

Clients supporting remote MCP endpoints can connect directly with zero local installation:

- **Endpoint:** `https://astrolableads.com/mcp`
- **Discovery Manifest:** `https://astrolableads.com/.well-known/mcp.json`
- **Auth Header:** `Authorization: Bearer ast_live_YOUR_KEY`

---

### 3. Connect via Local `stdio` (Claude Desktop / Cursor / Windsurf)

Add to your MCP config (`claude_desktop_config.json`, `.cursor/mcp.json`, or Windsurf MCP settings):

```json
{
  "mcpServers": {
    "astrolab": {
      "command": "npx",
      "args": ["-y", "astrolab-mcp"],
      "env": {
        "ASTROLAB_API_KEY": "ast_live_YOUR_KEY_HERE"
      }
    }
  }
}
```

Or run directly from this repository (Node.js 18+, zero dependencies):

```bash
git clone https://github.com/QayimTech/astrolab-mcp.git
cd astrolab-mcp
ASTROLAB_API_KEY=ast_live_YOUR_KEY node bin/astrolab-mcp.js
```

---

## Example Prompts for Your AI Agent

- *"Check my Astrolab credit balance and estimate B2B coverage for logistics companies in Riyadh."*
- *"Find 10 medical clinics in Amman with verified websites and export them as a CSV table."*
- *"Show me the last 25 companies already delivered to my Astrolab vault."*

---

## Links & Support

- **Website:** [https://astrolableads.com](https://astrolableads.com)
- **LLM Reference:** [https://astrolableads.com/llms.txt](https://astrolableads.com/llms.txt) · [https://astrolableads.com/llms-full.txt](https://astrolableads.com/llms-full.txt)
- **Privacy & Opt-Out:** [https://astrolableads.com/privacy](https://astrolableads.com/privacy) · [https://astrolableads.com/opt-out](https://astrolableads.com/opt-out)
- **Support:** `support@astrolableads.com`

---

## License

MIT © 2026 Astrolab Team
