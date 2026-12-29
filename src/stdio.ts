#!/usr/bin/env node
/**
 * Local / npx MCP entry (stdio) for ASR Agent Storage.
 * Thin client — calls the public https://agentserviceranking.com/api/v1/storage/* API only.
 */
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createDefaultStorageServerFactory } from './create-server.js';

try {
  serveStdio(createDefaultStorageServerFactory());
} catch (err) {
  console.error('[asr-agent-storage-mcp]', err);
  process.exit(1);
}
