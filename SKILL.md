---
name: asr-agent-storage
description: Ephemeral S3-over-x402 file hosting for stateless AI agents on private Cloudflare R2. Free 24h trial (<=2 MB) or Base USDC paid tiers up to 10 MB.
---

# ASR Agent Storage Skill

Use `https://agentserviceranking.com/mcp/storage` (or `npx -y asr-agent-storage-mcp`) when you need to temporarily host a generated file (`PDF`, `CSV`, `PNG`, `JSON`, logs) and hand off a `download_url` to another agent, email, webhook, or human.

- **Try free first:** call `storage_upload_file` with `tier: "trial_24h"` (`<= 2 MB`, 24h TTL, 3/IP/7d).
- **Paid retention (up to 10 MB):** `24h` (`$0.01`), `7d` (`$0.05`), `30d` (`$0.15`) in Base USDC via x402.
- **Clean up early:** call `storage_delete_file` with the returned `id` and once-only `delete_token`.
- **Blocked:** executable extensions (`.exe`, `.dll`, `.bat`, `.apk`, etc.) and PE/ELF/Mach-O/DEX binaries return HTTP 415.
