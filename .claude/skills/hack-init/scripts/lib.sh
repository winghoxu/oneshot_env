# Shared helpers for hack-init, sourced by the other scripts.
#
# Parsing note: these helpers scrape wrangler/doppler CLI output, which drifts
# between versions. They target current wrangler v4 / doppler CLI shapes and fall
# back to lookups for idempotency. If a parse comes back empty on your installed
# version, adjust the grep here — the SKILL.md calls this out.

SHARED_PROJECT="${SHARED_PROJECT:-shared-keys}"
SHARED_CONFIG="${SHARED_CONFIG:-prod}"

# Print the variable names documented in .env.example, one per line.
# Matches both `NAME=` and commented `# NAME=` forms; dedupes.
env_example_vars() {
  local file="${1:-.env.example}"
  grep -oE '^[[:space:]]*#?[[:space:]]*[A-Z][A-Z0-9_]*=' "$file" 2>/dev/null \
    | sed -E 's/^[[:space:]]*#?[[:space:]]*//; s/=$//' \
    | awk '!seen[$0]++'
}

validate_project_name() {
  local name="${1:-}"
  [[ "$name" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]
}

# The authenticated GitHub login.
gh_owner() { gh api user -q .login; }

# Does a repo of this name already exist under the current user?
repo_exists() { gh repo view "$(gh_owner)/$1" >/dev/null 2>&1; }

worker_exists() { wrangler deployments list --name "$1" --json >/dev/null 2>&1; }

# Resolve a collision-free name. Repo and Worker share it so they stay aligned.
# Modes: "suffix" (default) numeric-suffixes on collision; "reuse" returns the
# base name untouched so a rerun of the same hack lands on its existing repo.
resolve_name() {
  local base="$1" mode="${2:-suffix}" candidate="$1" n=1
  if [ "$mode" = "reuse" ]; then
    local repo_state="missing" worker_state="missing"
    repo_exists "$base" && repo_state="exists"
    worker_exists "$base" && worker_state="exists"
    if [ "$repo_state" != "$worker_state" ]; then
      printf "Cannot reuse '%s': GitHub repo %s, Cloudflare Worker %s. Run without --reuse to choose a suffixed name, or reconcile the missing resource before rerunning.\n" "$base" "$repo_state" "$worker_state" >&2
      return 1
    fi
    if [ "$repo_state" = "exists" ]; then
      printf "→ --reuse found existing GitHub repo and Cloudflare Worker for '%s'\n" "$base" >&2
    fi
    printf '%s' "$base"
    return
  fi
  while repo_exists "$candidate" || worker_exists "$candidate"; do
    n=$((n + 1))
    candidate="${base}-${n}"
  done
  printf '%s' "$candidate"
}

# True if NAME exists in the shared-keys/prod project.
shared_has() { doppler secrets get "$1" --plain -p "$SHARED_PROJECT" -c "$SHARED_CONFIG" >/dev/null 2>&1; }

# Create the per-hackathon Doppler project + dev config and seed it: names that
# exist in shared-keys become cross-references; the rest become empty local slots.
seed_doppler_project() {
  local project="hack-$1" var
  doppler projects get "$project" >/dev/null 2>&1 || doppler projects create "$project" >/dev/null
  # A fresh Doppler project already has a `dev` environment/config; create only if absent.
  doppler configs get --project "$project" --config dev >/dev/null 2>&1 \
    || doppler configs create dev --project "$project" --environment dev >/dev/null 2>&1 || true

  while IFS= read -r var; do
    [ -z "$var" ] && continue
    if shared_has "$var"; then
      doppler secrets set "$var=\${$SHARED_PROJECT.$SHARED_CONFIG.$var}" \
        -p "$project" -c dev --no-interactive >/dev/null
      echo "  ↳ $var → referenced from $SHARED_PROJECT"
    elif ! doppler secrets get "$var" -p "$project" -c dev >/dev/null 2>&1; then
      # local slot — only create if absent so a rerun never wipes a filled value.
      doppler secrets set "$var=" -p "$project" -c dev --no-interactive >/dev/null
      echo "  ↳ $var → local slot (fill in later)"
    fi
  done < <(env_example_vars)
}

# Rewrite the committed doppler.yaml to bind this repo to the hackathon project.
write_doppler_yaml() {
  cat > doppler.yaml <<EOF
# Doppler binding for this repo — committed on purpose (project/config only, no secrets).
# Bound to the per-hackathon project created by hack-init; common secrets are
# cross-references into $SHARED_PROJECT/$SHARED_CONFIG. Pull values with:
#   doppler secrets download --no-file --format env > .env
setup:
  project: hack-$1
  config: dev
EOF
}

# --- Cloudflare resource create-or-get (idempotent) ---

create_or_get_kv() {
  local title="$1" id
  id="$(wrangler kv namespace list 2>/dev/null \
    | grep -B1 "\"title\": \"$title\"" | grep -oE '[0-9a-f]{32}' | head -1)"
  [ -z "$id" ] && id="$(wrangler kv namespace create "$title" 2>&1 | grep -oE '[0-9a-f]{32}' | head -1)"
  printf '%s' "$id"
}

create_or_get_d1() {
  local name="$1" id
  id="$(wrangler d1 info "$name" --json 2>/dev/null | grep -oE '[0-9a-f-]{36}' | head -1)"
  [ -z "$id" ] && id="$(wrangler d1 create "$name" 2>&1 | grep -oE '[0-9a-f-]{36}' | head -1)"
  printf '%s' "$id"
}

create_or_get_r2() {
  wrangler r2 bucket create "$1" >/dev/null 2>&1 || true  # no-op if it already exists
}

# Fill the template placeholders + rename resources from hack-app* to the project name.
apply_wrangler_ids() {
  local name="$1" kv_id="$2" d1_id="$3"
  sed -i.bak \
    -e "s/hack-app/$name/g" \
    -e "s/__KV_NAMESPACE_ID__/$kv_id/" \
    -e "s/__D1_DATABASE_ID__/$d1_id/" \
    wrangler.jsonc
  rm -f wrangler.jsonc.bak
}

provision_cloudflare() {
  local name="$1" kv_id d1_id
  kv_id="$(create_or_get_kv "${name}-kv")"
  d1_id="$(create_or_get_d1 "${name}-db")"
  create_or_get_r2 "${name}-bucket"
  apply_wrangler_ids "$name" "$kv_id" "$d1_id"
  echo "✓ provisioned KV ($kv_id), D1 ($d1_id), R2 (${name}-bucket); wrangler.jsonc updated"
}

# Push every filled secret to the Worker runtime (worker must already be deployed).
# The Cloudflare bootstrap creds are provisioning-only, never app runtime secrets.
sync_worker_secrets() {
  local name="$1" var val
  while IFS= read -r var; do
    [ -z "$var" ] && continue
    case "$var" in CLOUDFLARE_API_TOKEN | CLOUDFLARE_ACCOUNT_ID) continue ;; esac
    val="$(doppler secrets get "$var" --plain -p "hack-$name" -c dev 2>/dev/null || true)"
    [ -z "$val" ] && continue  # unfilled local slot — skip
    printf '%s' "$val" | wrangler secret put "$var" --name "$name" >/dev/null
    echo "  ↳ synced $var to Worker"
  done < <(env_example_vars)
}

# Deploy the Worker (creates the workers.dev app) and echo its live URL.
deploy_worker() {
  local out url
  out="$(wrangler deploy 2>&1)" || { printf '%s\n' "$out" >&2; return 1; }
  url="$(printf '%s\n' "$out" | grep -oE 'https://[a-zA-Z0-9.-]+\.workers\.dev' | head -1 || true)"
  if [ -z "$url" ]; then
    printf "Worker deploy completed, but hack-init could not find a workers.dev URL in Wrangler output. Check 'wrangler deployments status --name <worker>' and the Cloudflare dashboard before continuing.\n" >&2
    return 1
  fi
  printf '%s' "$url"
}

# Create the GitHub repo (or reuse it) and push the scaffolded skeleton.
create_and_push_repo() {
  local name="$1" owner
  owner="$(gh_owner)"
  git init -q >/dev/null 2>&1 || true
  git add -A
  git commit -q -m "hack-init: bootstrap $name" >/dev/null 2>&1 || true
  if repo_exists "$name"; then
    git remote remove origin >/dev/null 2>&1 || true
    git remote add origin "https://github.com/$owner/$name.git"
    git push -u origin HEAD >/dev/null 2>&1
  else
    gh repo create "$name" --source=. --private --push --remote=origin >/dev/null
  fi
  gh repo view "$owner/$name" --json url -q .url
}
