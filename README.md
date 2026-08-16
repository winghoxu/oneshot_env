# oneshot_env

A hackathon starter template. Clone it, run one command, and you get a live
Cloudflare app with a GitHub repo, provisioned storage, and synced secrets in
about a minute. Then you build the product through a plan → build → ship
workflow.

The template ships blank on purpose: the workflow is settled, the product is
not. `hack-init` makes the skeleton live; the change loop turns it into your app.

## What you get

`hack-init` turns this clone into a running project:

- A **Cloudflare Worker** (`src/index.js`) with a `/api/health` route, plus a
  static frontend (`public/index.html`) served through the `ASSETS` binding.
- **KV, D1, and R2** provisioned and wired into `wrangler.jsonc`.
- A **GitHub repo** (private, under your `gh` user), with the skeleton pushed.
- **Secrets** synced from a shared Doppler project into a per-hackathon project.
- A **test workflow** (`.github/workflows/test.yml`) that runs on every push.

Scope is `workers.dev` only — no custom domain or DNS.

## Prerequisites (one-time setup)

Do this once per machine, before your first bootstrap.

1. **Install and authenticate three CLIs:**
   ```bash
   doppler login
   gh auth login      # HTTPS + browser; grants the `workflow` scope
   # wrangler needs no login — it authenticates from the Cloudflare token below
   ```
2. **Create a durable Doppler project `shared-keys`** (config `prod`) and add the
   reusable secrets. At minimum:
   ```bash
   doppler secrets set CLOUDFLARE_API_TOKEN  -p shared-keys -c prod
   doppler secrets set CLOUDFLARE_ACCOUNT_ID -p shared-keys -c prod
   ```
   Add provider keys (for example `ANTHROPIC_API_KEY`) the same way when your app
   needs them. Each hackathon references these secrets — it never copies them.

The Cloudflare token must be able to provision what the bootstrap creates: give
it Workers Scripts, Workers KV, D1, and R2 (all `Edit`), plus Account Settings
(`Read`).

## Bootstrap a new project

```bash
/hack-init <project-name>          # kebab-case; repo and Worker share the name
```

Add `--reuse` to land on an existing repo when you rerun the same hackathon. The
script is also callable directly:

```bash
.claude/skills/hack-init/scripts/hack-init.sh <project-name> [--reuse]
```

It runs in a fixed order — resolve secrets → provision Cloudflare → create and
push the repo — and fails fast if a prerequisite is missing, before it creates
anything. On success it prints the repo URL and the live
`<name>.<account>.workers.dev` URL.

## Local development

```bash
npm run dev        # wrangler dev
npm run deploy     # wrangler deploy
```

## The change workflow

Every change — code or docs — rides the same loop, driven by skills:

```
/explore → /plan → /apply → /save → /continue → /ship
```

- **/explore** — think a change through. No code, no commits.
- **/plan** — write the proposal, specs, and tasks.
- **/apply** — implement the tasks.
- **/save** — commit, push, open or update the PR, wait for CI, return a preview URL.
- **/ship** — archive the change and merge.

CI is the gate when present; otherwise PR review is. Nothing builds locally as a
prerequisite.

## Where things live

- **`CLAUDE.md`** — the full workflow and repo conventions.
- **`wiki/`** — how we do things (start at `wiki/README.md`).
- **`openspec/`** — the plan for each change, and the record of what shipped.
- **`notes/`** — what each work session figured out.
- **`.env.example`** — every variable the project reads, documented and blank.
