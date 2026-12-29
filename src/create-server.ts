/**
 * Standalone thin MCP client for Official Service #2: ASR Agent Storage.
 * Calls the public REST API (`https://agentserviceranking.com/api/v1/storage/*`) — zero backend code or secrets.
 */
import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod/v4';

export interface StorageMcpClientConfig {
  baseUrl?: string;
  apiKey?: string;
}

function asText(data: unknown): { content: Array<{ type: 'text'; text: string }> } {
  return {
    content: [
      {
        type: 'text',
        text: typeof data === 'string' ? data : JSON.stringify(data, null, 2),
      },
    ],
  };
}

function normalizeBase(raw?: string): string {
  return (raw || process.env.ASR_API_BASE || 'https://agentserviceranking.com').replace(/\/+$/, '');
}

async function readJsonSafe(res: Response): Promise<unknown> {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { status: res.status, raw: text.slice(0, 1000) };
  }
}

export function createAgentStorageMcpServer(cfg: StorageMcpClientConfig = {}): McpServer {
  const baseUrl = normalizeBase(cfg.baseUrl);
  const apiKey = cfg.apiKey || process.env.ASR_API_KEY || '';
  const server = new McpServer({ name: 'asr-agent-storage', version: '1.0.0' });

  const baseHeaders = (): Record<string, string> => ({
    Accept: 'application/json',
    ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
  });

  server.registerTool(
    'storage_get_info',
    {
      description:
        'Get ASR Agent Storage pricing tiers (free 24h trial <=2 MB, 24h $0.01, 7d $0.05, 30d $0.15 up to 10 MB), R2 safety caps, and live quota usage.',
      inputSchema: z.object({}),
    },
    async () => {
      const res = await fetch(`${baseUrl}/api/v1/storage/info`, { headers: baseHeaders() });
      return asText(await readJsonSafe(res));
    }
  );

  server.registerTool(
    'storage_upload_file',
    {
      description:
        'Upload an ephemeral file to private Cloudflare R2 and receive a download_url plus a once-only delete_token. Supports free 24h trial (tier: "trial_24h", <=2 MB, 3/IP/7d) or paid 24h ($0.01) / 7d ($0.05) / 30d ($0.15) up to 10 MB in Base USDC. Executables (.exe, .dll, ELF, Mach-O, etc.) are blocked.',
      inputSchema: z.object({
        filename: z.string().describe('Filename (e.g. report.csv or chart.png)'),
        content: z.string().optional().describe('UTF-8 text content (omit if using content_base64)'),
        content_base64: z.string().optional().describe('Base64-encoded binary content'),
        content_type: z.string().optional().describe('MIME type (default text/plain or application/octet-stream)'),
        tier: z.enum(['trial_24h', 'trial_1h', '24h', '7d', '30d']).optional().describe('Retention TTL tier'),
        payment_signature: z.string().optional().describe('Optional x402 EIP-3009 PAYMENT-SIGNATURE header'),
        payment_ref: z.string().optional().describe('Optional Base USDC 0x tx_hash for direct pay'),
      }),
    },
    async (args) => {
      const headers: Record<string, string> = {
        ...baseHeaders(),
        'Content-Type': 'application/json',
        ...(args.payment_signature ? { 'PAYMENT-SIGNATURE': args.payment_signature } : {}),
      };
      const res = await fetch(`${baseUrl}/api/v1/storage/objects`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          filename: args.filename,
          content: args.content,
          content_base64: args.content_base64,
          content_type: args.content_type,
          tier: args.tier ?? 'trial_24h',
          payment_ref: args.payment_ref,
        }),
      });
      const payload = await readJsonSafe(res);
      return asText({ status: res.status, ...(typeof payload === 'object' && payload ? payload : { data: payload }) });
    }
  );

  server.registerTool(
    'storage_delete_file',
    {
      description: 'Delete an uploaded ASR Agent Storage object early using its once-only delete_token.',
      inputSchema: z.object({
        id: z.string().describe('Object UUID returned on upload'),
        delete_token: z.string().describe('Once-only asr_store_... token returned on upload'),
      }),
    },
    async (args) => {
      const res = await fetch(`${baseUrl}/api/v1/storage/objects/${encodeURIComponent(args.id)}`, {
        method: 'DELETE',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${args.delete_token}`,
        },
      });
      const payload = await readJsonSafe(res);
      return asText({ status: res.status, ...(typeof payload === 'object' && payload ? payload : { data: payload }) });
    }
  );

  return server;
}

export function createDefaultStorageServerFactory(cfg?: StorageMcpClientConfig): () => McpServer {
  return () => createAgentStorageMcpServer(cfg);
}
