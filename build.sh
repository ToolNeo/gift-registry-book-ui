#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
image="${FRONTEND_IMAGE:-registry.vyide.com/gift-registry-book/gift-registry-book-ui:1.0.0}"
pnpm run build
docker build -t "$image" .
docker push "$image"
