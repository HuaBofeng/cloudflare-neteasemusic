#!/usr/bin/env bash
# © 2026 HuaBofeng · https://github.com/HuaBofeng/neteasemusic-cloudflare
set -euxo pipefail

echo "=============================================="
echo " Cloudflare Workers deploy"
echo " Deploy command: npx wrangler deploy"
echo "=============================================="

npx wrangler deploy
