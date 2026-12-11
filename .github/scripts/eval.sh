#!/usr/bin/env bash
# claude plugin eval reads cases only from inside the plugin folder, and the
# cases must not ship with the plugin, so they are joined in a temporary copy.
# Extra arguments go to claude plugin eval, such as --model haiku.
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

cp -R "$root/plugins/welvets" "$work/welvets"
mkdir "$work/welvets/evals"
(cd "$root/evals" && tar --exclude=./results -cf - .) | tar -xf - -C "$work/welvets/evals"

out="$root/evals/results/$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$out"
claude plugin eval "$work/welvets" --no-publish --trust-plugin --scaffold \
  --allow-tools Write Edit \
  --output-dir "$out" --report "$out/report.html" --json "$out/result.json" "$@"
