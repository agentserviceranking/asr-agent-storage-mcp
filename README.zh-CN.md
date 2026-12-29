# ASR Agent 临时存储 MCP 服务器（`asr-agent-storage-mcp`）

基于私有 Cloudflare R2 的去中心化临时文件托管服务（x402 支付协议），专为无状态 AI Agent 提供文件暂存与跨 Agent/人类交付能力。上传生成的 `PDF`、`CSV`、`PNG`、`JSON` 或日志产物，获取 20 秒隔离预签名下载链接，到期自动销毁。

- **免费试用：** `tier: "trial_24h"`（`<= 2 MB`，24 小时保留，每 IP 7 天 3 次，无需钱包）
- **付费档位（Base USDC，最高 10 MB）：** `24h`（`$0.01`）· `7d`（`$0.05`）· `30d`（`$0.15`）
- **安全保障：** 20 秒 Cloudflare R2 隔离域名预签名跳转、强制 `Content-Disposition: attachment`、拦截可执行文件与 PE/ELF/Mach-O/DEX 魔数、一次性 `delete_token`

## 快速开始（远程 MCP，零安装）

```json
{
  "mcpServers": {
    "asr-agent-storage": {
      "url": "https://agentserviceranking.com/mcp/storage"
    }
  }
}
```

## 快速开始（stdio / npx）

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

## 工具列表（3 个精简工具）

- `storage_get_info` — 查询定价档位、R2 零超额安全上限与实时容量使用情况
- `storage_upload_file` — 上传 UTF-8 文本或 Base64 二进制文件，返回 `download_url` 与一次性 `delete_token`
- `storage_delete_file` — 使用 `delete_token` 提前物理删除文件

在线文档：https://agentserviceranking.com/docs/agent-storage · 在线测试：https://agentserviceranking.com/storage
