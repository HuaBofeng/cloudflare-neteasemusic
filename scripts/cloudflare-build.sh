#!/usr/bin/env bash
# © 2026 HuaBofeng · https://github.com/HuaBofeng/neteasemusic-cloudflare
set -euxo pipefail

echo "=============================================="
echo " Cloudflare Workers build"
echo " Build command: pnpm install --frozen-lockfile"
echo "=============================================="

node --version
pnpm --version

# 打印当前提交，便于在 Cloudflare 构建日志中定位版本
if command -v git >/dev/null 2>&1 && git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Commit: $(git rev-parse --short HEAD)"
  echo "Branch: $(git rev-parse --abbrev-ref HEAD)"
fi

pnpm install --frozen-lockfile

echo "=============================================="
echo " Build completed"
echo "=============================================="
