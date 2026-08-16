import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const repoRoot = resolve(import.meta.dirname, '..');
const libPath = join(repoRoot, '.claude/skills/hack-init/scripts/lib.sh');
const hackInitPath = join(repoRoot, '.claude/skills/hack-init/scripts/hack-init.sh');
const wranglerTemplatePath = join(repoRoot, 'wrangler.jsonc');

function shellQuote(value) {
  return `'${String(value).replaceAll("'", "'\\''")}'`;
}

function makeTempDir() {
  return mkdtempSync(join(tmpdir(), 'hack-init-test-'));
}

function makeGuardedPath(dir, stubCommands = {}) {
  const binDir = join(dir, 'bin');
  const logPath = join(dir, 'external-cli.log');
  mkdirSync(binDir);

  for (const command of ['doppler', 'gh', 'wrangler', 'git']) {
    const defaultBody = `printf '%s\\n' '${command}' >> ${shellQuote(logPath)}\nexit 127`;
    const body = (stubCommands[command] ?? defaultBody).replaceAll('__LOG_PATH__', shellQuote(logPath));
    writeFileSync(
      join(binDir, command),
      `#!/usr/bin/env bash\n${body}\n`,
      { mode: 0o755 },
    );
  }

  return { binDir, logPath };
}

function runLibScript(script, { cwd = makeTempDir(), stubCommands = {} } = {}) {
  const { binDir, logPath } = makeGuardedPath(cwd, stubCommands);
  const result = spawnSync('bash', ['-c', `set -euo pipefail\nsource ${shellQuote(libPath)}\n${script}`], {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `${binDir}:${process.env.PATH}`,
    },
  });

  const externalCalls = result.status === null
    ? []
    : (() => {
        try {
          return readFileSync(logPath, 'utf8').trim().split('\n').filter(Boolean);
        } catch {
          return [];
        }
      })();

  return { ...result, externalCalls };
}

function runHackInit(args, { cwd = makeTempDir(), stubCommands = {} } = {}) {
  const { binDir, logPath } = makeGuardedPath(cwd, stubCommands);
  const result = spawnSync('bash', [hackInitPath, ...args], {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `${binDir}:${process.env.PATH}`,
    },
  });
  let externalCalls = [];
  try {
    externalCalls = readFileSync(logPath, 'utf8').trim().split('\n').filter(Boolean);
  } catch {
    externalCalls = [];
  }
  return { ...result, externalCalls };
}

function assertShellOk(result) {
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

test('env_example_vars emits uppercase variables once in first-seen order', () => {
  const cwd = makeTempDir();
  writeFileSync(join(cwd, '.env.example'), [
    '# API_KEY=',
    'API_KEY=duplicate',
    'lowercase=value',
    '# MIXED_case=ignored',
    '# This comment describes DATABASE_URL= but is not a variable',
    'DATABASE_URL=',
    'DATABASE_URL=duplicate',
    '  # WORKER_SECRET=',
    'FEATURE_FLAG=true',
    '',
  ].join('\n'));

  const result = runLibScript('env_example_vars .env.example', { cwd });

  assertShellOk(result);
  assert.deepEqual(result.stdout.trim().split('\n'), [
    'API_KEY',
    'DATABASE_URL',
    'WORKER_SECRET',
    'FEATURE_FLAG',
  ]);
  assert.deepEqual(result.externalCalls, []);
});

test('resolve_name returns base names, suffixes collisions, and honors reuse mode', () => {
  const result = runLibScript(`
repo_exists() {
  case "$1" in
    collides | reusable) return 0 ;;
    collides-2) return 1 ;;
    *) return 1 ;;
  esac
}
worker_exists() {
  case "$1" in
    reusable) return 0 ;;
    *) return 1 ;;
  esac
}
printf '%s\\n' "$(resolve_name fresh)"
printf '%s\\n' "$(resolve_name collides)"
printf '%s\\n' "$(resolve_name reusable reuse)"
`);

  assertShellOk(result);
  assert.deepEqual(result.stdout.trim().split('\n'), [
    'fresh',
    'collides-2',
    'reusable',
  ]);
  assert.deepEqual(result.externalCalls, []);
});

test('validate_project_name accepts lowercase kebab-case only', () => {
  const result = runLibScript(`
for name in my-hack my-hack-2 2fast h7; do
  validate_project_name "$name"
done
for name in '' My-Hack 'my hack' my/hack my.hack my_hack -my-hack my-hack- my--hack; do
  if validate_project_name "$name"; then
    printf 'unexpected valid: %s\\n' "$name"
    exit 1
  fi
done
`);

  assertShellOk(result);
  assert.deepEqual(result.externalCalls, []);
});

test('hack-init rejects invalid names before preflight commands run', () => {
  const result = runHackInit(['Bad_Name']);

  assert.equal(result.status, 2);
  assert.match(result.stderr, /lowercase kebab-case/);
  assert.deepEqual(result.externalCalls, []);
});

test('worker_exists checks exact Worker names through Wrangler deployments', () => {
  const result = runLibScript(`
worker_exists existing-worker && printf 'existing\\n'
worker_exists missing-worker || printf 'missing\\n'
`, {
    stubCommands: {
      wrangler: `
printf '%s\\n' wrangler >> __LOG_PATH__
if [ "$1" = "deployments" ] && [ "$2" = "list" ] && [ "$3" = "--name" ] && [ "$5" = "--json" ]; then
  case "$4" in
    existing-worker) exit 0 ;;
    missing-worker) exit 1 ;;
  esac
fi
exit 2
`,
    },
  });

  assertShellOk(result);
  assert.deepEqual(result.stdout.trim().split('\n'), ['existing', 'missing']);
  assert.deepEqual(result.externalCalls, ['wrangler', 'wrangler']);
});

test('resolve_name suffixes repo-only, Worker-only, and shared collisions', () => {
  const result = runLibScript(`
repo_exists() {
  case "$1" in
    repo-taken | both-taken) return 0 ;;
    *) return 1 ;;
  esac
}
worker_exists() {
  case "$1" in
    worker-taken | both-taken) return 0 ;;
    *) return 1 ;;
  esac
}
printf '%s\\n' "$(resolve_name repo-taken)"
printf '%s\\n' "$(resolve_name worker-taken)"
printf '%s\\n' "$(resolve_name both-taken)"
`);

  assertShellOk(result);
  assert.deepEqual(result.stdout.trim().split('\n'), [
    'repo-taken-2',
    'worker-taken-2',
    'both-taken-2',
  ]);
  assert.deepEqual(result.externalCalls, []);
});

test('--reuse fails when repo and Worker state are inconsistent', () => {
  const result = runLibScript(`
repo_exists() {
  [ "$1" = "repo-only" ]
}
worker_exists() {
  [ "$1" = "worker-only" ]
}
set +e
resolve_name repo-only reuse >/tmp/repo-only.out
printf 'repo-only=%s\\n' "$?"
resolve_name worker-only reuse >/tmp/worker-only.out
printf 'worker-only=%s\\n' "$?"
resolve_name aligned reuse
printf '\\n'
`);

  assertShellOk(result);
  assert.deepEqual(result.stdout.trim().split('\n'), [
    'repo-only=1',
    'worker-only=1',
    'aligned',
  ]);
  assert.match(result.stderr, /GitHub repo exists, Cloudflare Worker missing/);
  assert.match(result.stderr, /GitHub repo missing, Cloudflare Worker exists/);
  assert.deepEqual(result.externalCalls, []);
});

test('deploy_worker returns the parsed workers.dev URL from successful deploy output', () => {
  const result = runLibScript('deploy_worker', {
    stubCommands: {
      wrangler: `
printf '%s\\n' wrangler >> __LOG_PATH__
if [ "$1" = "deploy" ]; then
  printf 'Published at https://sample-hack.example.workers.dev\\n'
  exit 0
fi
exit 2
`,
    },
  });

  assertShellOk(result);
  assert.equal(result.stdout, 'https://sample-hack.example.workers.dev');
  assert.deepEqual(result.externalCalls, ['wrangler']);
});

test('deploy_worker fails when wrangler deploy fails', () => {
  const result = runLibScript('deploy_worker', {
    stubCommands: {
      wrangler: `
printf '%s\\n' wrangler >> __LOG_PATH__
if [ "$1" = "deploy" ]; then
  printf 'deployment failed\\n'
  exit 42
fi
exit 2
`,
    },
  });

  assert.equal(result.status, 1);
  assert.match(result.stderr, /deployment failed/);
  assert.deepEqual(result.externalCalls, ['wrangler']);
});

test('deploy_worker fails when deploy output has no workers.dev URL', () => {
  const result = runLibScript('deploy_worker', {
    stubCommands: {
      wrangler: `
printf '%s\\n' wrangler >> __LOG_PATH__
if [ "$1" = "deploy" ]; then
  printf 'Deployment complete\\n'
  exit 0
fi
exit 2
`,
    },
  });

  assert.equal(result.status, 1);
  assert.match(result.stderr, /could not find a workers\.dev URL/);
  assert.deepEqual(result.externalCalls, ['wrangler']);
});

test('hack-init stops after deploy failure before syncing secrets or creating repo', () => {
  const cwd = makeTempDir();
  writeFileSync(join(cwd, '.env.example'), 'APP_SECRET=\n');
  writeFileSync(join(cwd, 'wrangler.jsonc'), readFileSync(wranglerTemplatePath));

  const result = runHackInit(['deploy-fails'], {
    cwd,
    stubCommands: {
      doppler: `
printf 'doppler %s %s %s\\n' "\${1:-}" "\${2:-}" "\${3:-}" >> __LOG_PATH__
if [ "\${1:-}" = "me" ]; then exit 0; fi
if [ "\${1:-}" = "projects" ] && [ "\${2:-}" = "get" ] && [ "\${3:-}" = "shared-keys" ]; then exit 0; fi
if [ "\${1:-}" = "projects" ] && [ "\${2:-}" = "get" ]; then exit 1; fi
if [ "\${1:-}" = "projects" ] && [ "\${2:-}" = "create" ]; then exit 0; fi
if [ "\${1:-}" = "configs" ] && [ "\${2:-}" = "get" ]; then exit 0; fi
if [ "\${1:-}" = "secrets" ] && [ "\${2:-}" = "get" ]; then
  case "\${3:-}" in
    CLOUDFLARE_API_TOKEN) printf 'token\\n'; exit 0 ;;
    CLOUDFLARE_ACCOUNT_ID) printf 'account\\n'; exit 0 ;;
    APP_SECRET) exit 1 ;;
  esac
fi
if [ "\${1:-}" = "secrets" ] && [ "\${2:-}" = "set" ]; then exit 0; fi
if [ "\${1:-}" = "secrets" ] && [ "\${2:-}" = "download" ]; then printf 'APP_SECRET=\\n'; exit 0; fi
exit 2
`,
      gh: `
printf 'gh %s %s\\n' "\${1:-}" "\${2:-}" >> __LOG_PATH__
if [ "\${1:-}" = "auth" ] && [ "\${2:-}" = "status" ]; then exit 0; fi
if [ "\${1:-}" = "api" ]; then printf 'test-owner\\n'; exit 0; fi
if [ "\${1:-}" = "repo" ] && [ "\${2:-}" = "view" ]; then exit 1; fi
if [ "\${1:-}" = "repo" ] && [ "\${2:-}" = "create" ]; then printf 'REPO_CREATE_REACHED\\n' >> __LOG_PATH__; exit 44; fi
exit 2
`,
      wrangler: `
printf 'wrangler %s %s %s\\n' "\${1:-}" "\${2:-}" "\${3:-}" >> __LOG_PATH__
if [ "\${1:-}" = "deployments" ] && [ "\${2:-}" = "list" ]; then exit 1; fi
if [ "\${1:-}" = "kv" ] && [ "\${2:-}" = "namespace" ] && [ "\${3:-}" = "list" ]; then printf '[]\\n'; exit 0; fi
if [ "\${1:-}" = "kv" ] && [ "\${2:-}" = "namespace" ] && [ "\${3:-}" = "create" ]; then printf '0123456789abcdef0123456789abcdef\\n'; exit 0; fi
if [ "\${1:-}" = "d1" ] && [ "\${2:-}" = "info" ]; then exit 1; fi
if [ "\${1:-}" = "d1" ] && [ "\${2:-}" = "create" ]; then printf '11111111-2222-3333-4444-555555555555\\n'; exit 0; fi
if [ "\${1:-}" = "r2" ] && [ "\${2:-}" = "bucket" ] && [ "\${3:-}" = "create" ]; then exit 0; fi
if [ "\${1:-}" = "deploy" ]; then printf 'deployment failed\\n'; exit 42; fi
if [ "\${1:-}" = "secret" ] && [ "\${2:-}" = "put" ]; then printf 'SECRET_SYNC_REACHED\\n' >> __LOG_PATH__; exit 44; fi
exit 2
`,
    },
  });

  assert.equal(result.status, 1);
  assert.match(result.stderr, /deployment failed/);
  assert.ok(!result.externalCalls.includes('SECRET_SYNC_REACHED'));
  assert.ok(!result.externalCalls.includes('REPO_CREATE_REACHED'));
  assert.ok(!result.externalCalls.includes('git'));
});

test('apply_wrangler_ids rewrites placeholders and removes sed backup files', () => {
  const cwd = makeTempDir();
  writeFileSync(join(cwd, 'wrangler.jsonc'), readFileSync(wranglerTemplatePath));

  const result = runLibScript(
    'apply_wrangler_ids sample-hack 0123456789abcdef0123456789abcdef 11111111-2222-3333-4444-555555555555',
    { cwd },
  );

  assertShellOk(result);
  const wranglerConfig = readFileSync(join(cwd, 'wrangler.jsonc'), 'utf8');
  assert.match(wranglerConfig, /"name": "sample-hack"/);
  assert.match(wranglerConfig, /"id": "0123456789abcdef0123456789abcdef"/);
  assert.match(wranglerConfig, /"database_name": "sample-hack-db"/);
  assert.match(wranglerConfig, /"database_id": "11111111-2222-3333-4444-555555555555"/);
  assert.match(wranglerConfig, /"bucket_name": "sample-hack-bucket"/);
  assert.throws(() => statSync(join(cwd, 'wrangler.jsonc.bak')), { code: 'ENOENT' });
  assert.deepEqual(result.externalCalls, []);
});

test('guarded shell tests fail instead of reaching real external CLIs', () => {
  const result = runLibScript('doppler --version');

  assert.equal(result.status, 127);
  assert.deepEqual(result.externalCalls, ['doppler']);
});
