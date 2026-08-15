#!/usr/bin/env bash
# Preflight for hack-init: verify the three driver CLIs are installed and
# authenticated and that the shared Doppler base is reachable — before anything
# is created. Exits non-zero with actionable guidance on the first failure.
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib.sh
source "$here/lib.sh"

fail() { printf '✗ %s\n  → %s\n' "$1" "$2" >&2; exit 1; }

# 1. CLIs installed.
command -v doppler  >/dev/null 2>&1 || fail "doppler CLI not found"  "Install: https://docs.doppler.com/docs/install-cli"
command -v gh       >/dev/null 2>&1 || fail "gh CLI not found"       "Install: https://cli.github.com/"
command -v wrangler >/dev/null 2>&1 || fail "wrangler CLI not found" "Install: npm i -g wrangler"

# 2. Doppler authenticated (session or DOPPLER_TOKEN).
if [ -z "${DOPPLER_TOKEN:-}" ]; then
  doppler me >/dev/null 2>&1 || fail "Not authenticated to Doppler" "Run 'doppler login' or set DOPPLER_TOKEN"
fi

# 3. GitHub authenticated.
gh auth status >/dev/null 2>&1 || fail "Not authenticated to GitHub" "Run 'gh auth login'"

# 4. Shared Doppler base reachable and holds the Cloudflare bootstrap token.
doppler projects get "$SHARED_PROJECT" >/dev/null 2>&1 \
  || fail "Doppler project '$SHARED_PROJECT' not reachable" "Create it (config '$SHARED_CONFIG') and add CLOUDFLARE_API_TOKEN, or check your Doppler access"
shared_has CLOUDFLARE_API_TOKEN \
  || fail "CLOUDFLARE_API_TOKEN missing from $SHARED_PROJECT/$SHARED_CONFIG" "Add it: doppler secrets set CLOUDFLARE_API_TOKEN -p $SHARED_PROJECT -c $SHARED_CONFIG"

echo "✓ preflight passed — doppler, gh, wrangler installed and authenticated; $SHARED_PROJECT reachable"
