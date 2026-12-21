#!/bin/sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)

! grep -Fq 'cloudflare-dns.com' "$ROOT/module/config/config.toml.example" || exit 1
! grep -Fq '1.1.1.1' "$ROOT/module/config/config.toml.example" || exit 1
grep -Fxq 'resolvers = []' "$ROOT/module/config/config.toml.example"
grep -Fq 'placeholder="Empty: use system DNS"' "$ROOT/module/webroot/index.html"