import assert from 'node:assert/strict';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { verifyRepoContext } from '../../scripts/lib/verify-repo-context';

const ROOT = path.resolve(import.meta.dirname, '../..');
const TSX = path.join(ROOT, 'node_modules/.bin/tsx');
const SOURCE_ID = 'LynneLan3/game-wiki-starter';

type Fixture = { root: string; source: string; parent: string; bin: string; ghLog: string };

function run(command: string, args: string[], cwd: string, env: NodeJS.ProcessEnv = {}) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, ...env, GIT_TERMINAL_PROMPT: '0' },
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout.trim();
}

function executable(file: string, body: string): void {
  writeFileSync(file, body, 'utf8');
  chmodSync(file, 0o755);
}

function fixture(): Fixture {
  const root = mkdtempSync(path.join(os.tmpdir(), 'game-wiki-bootstrap-'));
  const source = path.join(root, 'starter');
  const parent = path.join(root, 'targets');
  const bin = path.join(root, 'bin');
  const ghLog = path.join(root, 'gh.log');
  mkdirSync(source, { recursive: true });
  mkdirSync(parent, { recursive: true });
  mkdirSync(bin, { recursive: true });

  const archive = spawnSync('git', ['archive', '--format=tar', 'HEAD'], { cwd: ROOT, encoding: 'buffer', maxBuffer: 128 * 1024 * 1024 });
  assert.equal(archive.status, 0, archive.stderr?.toString());
	const extracted = spawnSync('tar', ['-xf', '-', '-C', source], { encoding: 'utf8', input: archive.stdout });
	assert.equal(extracted.status, 0, extracted.stderr);
	copyFileSync(path.join(ROOT, 'AI_PROJECT_RULES.md'), path.join(source, 'AI_PROJECT_RULES.md'));
	const bootstrapScript = path.join(source, 'scripts/bootstrap-site.ts');
  copyFileSync(path.join(ROOT, 'scripts/bootstrap-site.ts'), bootstrapScript);
  writeFileSync(bootstrapScript, `${readFileSync(bootstrapScript, 'utf8')}\nmain();\n`);
  copyFileSync(path.join(ROOT, 'scripts/lib/verify-repo-context.ts'), path.join(source, 'scripts/lib/verify-repo-context.ts'));

  run('git', ['init', '-b', 'main'], source);
  run('git', ['config', 'user.email', 'bootstrap-test@example.com'], source);
  run('git', ['config', 'user.name', 'Bootstrap Test'], source);
  run('git', ['add', '-A'], source);
  run('git', ['commit', '-m', 'test starter baseline'], source);
  run('git', ['remote', 'add', 'origin', 'git@github.com:LynneLan3/game-wiki-starter.git'], source);

  mkdirSync(path.join(source, 'node_modules'), { recursive: true });
  mkdirSync(path.join(source, 'dist'), { recursive: true });
  writeFileSync(path.join(source, 'node_modules/ignored'), 'ignored\n');
  writeFileSync(path.join(source, 'dist/ignored'), 'ignored\n');
  writeFileSync(path.join(source, '.env'), 'SECRET=ignored\n');

  const realGit = execFileSync('which', ['git'], { encoding: 'utf8' }).trim();
  executable(path.join(bin, 'git'), '#!/bin/sh\n[ "$1" = "push" ] && exit 0\nexec "' + realGit + '" "$@"\n');
  executable(path.join(bin, 'npm'), '#!/bin/sh\nprintf "%s\\n" "npm $*" >> "$BOOTSTRAP_GH_LOG"\nexit 0\n');
  executable(path.join(bin, 'gh'), [
    '#!/bin/sh',
    'set -eu',
    'printf "%s\\n" "$*" >> "$BOOTSTRAP_GH_LOG"',
    '[ "${1-}" = "--version" ] && { echo "gh test stub"; exit 0; }',
    '[ "${1-}" = "auth" ] && [ "${2-}" = "status" ] && exit 0',
    'if [ "${1-}" = "repo" ] && [ "${2-}" = "view" ]; then',
    '  [ "${BOOTSTRAP_GH_EXISTING:-0}" = "1" ] && { echo "{\\"nameWithOwner\\":\\"Owner/existing\\"}"; exit 0; }',
    '  echo "GraphQL: Could not resolve to a Repository with the name" >&2; exit 1',
    'fi',
    '[ "${1-}" = "repo" ] && [ "${2-}" = "create" ] && exit 0',
    'echo "unexpected gh command: $*" >&2; exit 1',
    '',
  ].join('\n'));
  return { root, source, parent, bin, ghLog };
}

function bootstrap(f: Fixture, args: string[], extraEnv: NodeJS.ProcessEnv = {}) {
  return spawnSync(TSX, [path.join(f.source, 'scripts/bootstrap-site.ts'), ...args], {
    cwd: f.source,
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `${f.bin}:${process.env.PATH ?? ''}`,
      BOOTSTRAP_GH_LOG: f.ghLog,
      GIT_AUTHOR_NAME: 'Bootstrap Test',
      GIT_AUTHOR_EMAIL: 'bootstrap-test@example.com',
      GIT_COMMITTER_NAME: 'Bootstrap Test',
      GIT_COMMITTER_EMAIL: 'bootstrap-test@example.com',
      ...extraEnv,
    },
  });
}

function dispose(f: Fixture): void {
  rmSync(f.root, { recursive: true, force: true });
}

test('default plan, dry-run safety, invalid slug, and collision guards', () => {
  const f = fixture();
  try {
    let result = bootstrap(f, ['--game', 'Example Game', '--slug', 'example-game', '--parent', f.parent, '--dry-run']);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /targetRepository: LynneLan3\/example-game/);
    assert.match(result.stdout, /workBranch: feat\/example-game-site-v1/);
    assert.equal(existsSync(path.join(f.parent, 'example-game')), false);
    assert.doesNotMatch(readFileSync(f.ghLog, 'utf8'), /repo create/);

    result = bootstrap(f, ['--game', 'Invalid', '--slug', 'Invalid_Slug', '--parent', f.parent, '--dry-run']);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /lowercase kebab-case/);

    const existing = path.join(f.parent, 'existing-site');
    mkdirSync(existing);
    writeFileSync(path.join(existing, 'keep.txt'), 'keep\n');
    result = bootstrap(f, ['--game', 'Existing', '--slug', 'existing-site', '--parent', f.parent, '--dry-run']);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Target path already exists/);
    assert.equal(readFileSync(path.join(existing, 'keep.txt'), 'utf8'), 'keep\n');
  } finally {
    dispose(f);
  }
});

test('existing GitHub rejection and clean export preserve source identity', () => {
  const f = fixture();
  const target = path.join(f.parent, 'clean-export');
  try {
    let result = bootstrap(f, ['--game', 'Existing GitHub', '--slug', 'existing-github', '--parent', f.parent, '--dry-run'], { BOOTSTRAP_GH_EXISTING: '1' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /GitHub repository already exists/);
    assert.equal(existsSync(path.join(f.parent, 'existing-github')), false);

    result = bootstrap(f, ['--game', 'Clean Export', '--slug', 'clean-export', '--repo', 'Owner/clean-export', '--parent', f.parent]);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(existsSync(path.join(target, 'node_modules')), false);
    assert.equal(existsSync(path.join(target, 'dist')), false);
    assert.equal(existsSync(path.join(target, '.env')), false);
    assert.equal(existsSync(path.join(target, '.git')), true);
    assert.equal(readFileSync(path.join(target, 'REPOSITORY_ID'), 'utf8'), 'Owner/clean-export\n');
    const projectRules = readFileSync(path.join(target, 'AI_PROJECT_RULES.md'), 'utf8');
    assert.match(projectRules, /hotword-game-site/);
    assert.match(projectRules, /generated-hotword-site/);
    assert.match(projectRules, /Owner\/clean-export/);
    assert.match(projectRules, /projects\/hotword-sites\.md/);
    assert.match(projectRules, /projects\/generated-hotword-sites\.md/);
    assert.doesNotMatch(projectRules, /LynneLan3\/game-wiki-starter/);
    const agents = readFileSync(path.join(target, 'AGENTS.md'), 'utf8');
    assert.match(agents, /AI_RULES\.md/);
    assert.match(agents, /AI_PROJECT_RULES\.md/);
    assert.match(agents, /shared overlays referenced there/);
    assert.ok(agents.split('\n').length <= 25);
    assert.doesNotMatch(agents, /LynneLan3\/game-wiki-starter/);
    assert.doesNotMatch(agents, /This repository is always/);
    assert.doesNotMatch(agents, /## Site generation/);
    assert.equal(existsSync(path.join(target, 'CLAUDE.md')), true);
    const claude = readFileSync(path.join(target, 'CLAUDE.md'), 'utf8');
    assert.equal(
      claude,
      [
        '# AI Work Rules Adapter — Claude Code',
        '',
        '@./AI_PROJECT_RULES.md',
        '@/Users/lanling/Code/ai-work-rules/projects/hotword-sites.md',
        '@/Users/lanling/Code/ai-work-rules/projects/generated-hotword-sites.md',
        '',
      ].join('\n'),
    );
    assert.match(claude, /AI_PROJECT_RULES\.md/);
    assert.match(claude, /projects\/hotword-sites\.md/);
    assert.match(claude, /projects\/generated-hotword-sites\.md/);
    assert.doesNotMatch(claude, /LynneLan3\/game-wiki-starter/);
    assert.equal(readFileSync(path.join(f.source, 'REPOSITORY_ID'), 'utf8'), `${SOURCE_ID}\n`);

    const matching = verifyRepoContext(target);
    assert.equal(matching.ok, true);
    assert.equal(matching.identityMode, 'remote-verified');
    writeFileSync(path.join(target, 'REPOSITORY_ID'), 'Owner/other-repository\n');
    const mismatch = verifyRepoContext(target);
    assert.equal(mismatch.ok, false);
    assert.ok(mismatch.errors.some((error) => /different repository/i.test(error)));
  } finally {
    dispose(f);
  }
});
