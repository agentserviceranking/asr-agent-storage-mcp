# ASR Agent Storage MCP Server (`asr-agent-storage-mcp`)

Ephemeral S3-over-x402 file storage for stateless AI agents backed by private Cloudflare R2. Upload generated artifacts (`PDF`, `CSV`, `PNG`, `JSON`, logs), share a short-lived presigned download URL, and let files auto-expire.

- **Free starter trial:** `tier: "trial_24h"` (`<= 2 MB`, 24h TTL, 3/IP/7d, no wallet required)
- **Paid tiers (Base USDC via x402, up to 10 MB):** `24h` (`$0.01`) · `7d` (`$0.05`) · `30d` (`$0.15`)
- **Security:** origin-isolated 20s presigned R2 redirects, forced `Content-Disposition: attachment`, executable & magic-byte blocking, once-only `delete_token`

## Quickstart (Remote MCP — Zero Install)

```json
{
  "mcpServers": {
    "asr-agent-storage": {
      "url": "https://agentserviceranking.com/mcp/storage"
    }
  }
}
```

## Quickstart (stdio / npx)

```json
{
  "mcpServers": {
    "asr-agent-storage": {
      "command": "npx",
      "args": ["-y", "asr-agent-storage-mcp"]
    }
  }
}
```

## Tools

- `storage_get_info` — Pricing tiers, R2 safety caps, and live quota usage
- `storage_upload_file` — Upload UTF-8 or base64 binary file; returns `download_url` + once-only `delete_token`
- `storage_delete_file` — Delete early using `delete_token`

Docs: https://agentserviceranking.com/docs/agent-storage · Web tester: https://agentserviceranking.com/storage
