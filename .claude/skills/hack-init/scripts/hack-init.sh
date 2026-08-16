#!/usr/bin/env bash
# One-command hackathon bootstrap.
#
# Fixed order (see design.md): resolve secrets → provision Cloudflare → repo/push.
# Resolving secrets first fails fast on a bad vault/auth state before any
# Cloudflare or GitHub resource exists, minimizing half-built state.
#
#   usage: hack-init.sh <project-name> [--reuse]
#     --reuse   rerun the same hack onto its existing repo instead of suffixing
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib.sh
source "$here/lib.sh"

BASE_NAME="${1:?usage: hack-init.sh <project-name> [--reuse]}"
MODE="suffix"
[ "${2:-}" = "--reuse" ] && MODE="reuse"

if ! validate_project_name "$BASE_NAME"; then
  printf "Invalid project name '%s'. Use lowercase kebab-case: start with a lowercase letter or digit, then lowercase letters/digits separated by single hyphens, e.g. my-hack-2.\n" "$BASE_NAME" >&2
  exit 2
fi

# 0. Preflight — nothing is created if this fails.
"$here/preflight.sh"

# 1. Resolve a collision-free name (repo + Worker share it).
NAME="$(resolve_name "$BASE_NAME" "$MODE")"
[ "$NAME" = "$BASE_NAME" ] || echo "→ '$BASE_NAME' was taken; using '$NAME'"
echo "→ Project name: $NAME"

# 2. Bootstrap Cloudflare auth from Doppler BEFORE any Cloudflare op.
export CLOUDFLARE_API_TOKEN="$(doppler secrets get CLOUDFLARE_API_TOKEN --plain -p "$SHARED_PROJECT" -c "$SHARED_CONFIG")"
if acct="$(doppler secrets get CLOUDFLARE_ACCOUNT_ID --plain -p "$SHARED_PROJECT" -c "$SHARED_CONFIG" 2>/dev/null)"; then
  export CLOUDFLARE_ACCOUNT_ID="$acct"
fi
echo "✓ authenticated wrangler from Doppler (CLOUDFLARE_API_TOKEN)"

# 3. Per-hackathon Doppler project + dev config, seeded from shared-keys; bind repo.
echo "→ Seeding Doppler project hack-$NAME/dev"
seed_doppler_project "$NAME"
write_doppler_yaml "$NAME"

# 4. Pull resolved values into the git-ignored .env.
doppler secrets download --no-file --format env -p "hack-$NAME" -c dev > .env
echo "✓ wrote .env (git-ignored)"

# 5. Provision Cloudflare resources and write their IDs into wrangler.jsonc.
echo "→ Provisioning Cloudflare (KV, D1, R2)"
provision_cloudflare "$NAME"

# 6. Deploy the Worker (creates the workers.dev app), capture the live URL.
echo "→ Deploying Worker"
URL="$(deploy_worker)"

# 7. Sync runtime secrets to the now-existing Worker.
echo "→ Syncing Worker runtime secrets"
sync_worker_secrets "$NAME"

# 8. GitHub repo + push.
echo "→ Creating and pushing GitHub repo"
REPO_URL="$(create_and_push_repo "$NAME")"

# 9. Summary.
cat <<EOF

==================== hack-init complete ====================
Project name : $NAME$([ "$NAME" = "$BASE_NAME" ] || echo "  (requested '$BASE_NAME')")
Repo         : ${REPO_URL:-<see gh output above>}
Live URL     : ${URL:-<check wrangler deploy output>}
Doppler      : hack-$NAME / dev  (common keys reference $SHARED_PROJECT/$SHARED_CONFIG)
============================================================
EOF
