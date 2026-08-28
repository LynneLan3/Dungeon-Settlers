#!/usr/bin/env node
/**
 * Create a clean derived game-wiki repository from the current starter HEAD.
 *
 * This command intentionally owns only repository bootstrap. Site generation,
 * content, deployment, and publishing remain separate workflows.
 */
import {
	readFileSync,
	existsSync,
	mkdirSync,
	writeFileSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	EXPECTED_REPOSITORY_ID,
	verifyRepoContext,
} from './lib/verify-repo-context';

const SOURCE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE_BRANCH = 'main';
const DEFAULT_VISIBILITY = 'private' as const;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const GITHUB_COMPONENT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const GENERATED_AGENTS = [
	'# AI Work Rules Adapter — Codex',
	'',
	'Canonical rules live in:',
	'',
	'`/Users/lanling/Code/ai-work-rules/`',
	'',
	'Before executing a task, read:',
	'',
	'1. `/Users/lanling/Code/ai-work-rules/AI_RULES.md`',
	'2. applicable files under `core/`',
	'3. local `AI_PROJECT_RULES.md`',
	'4. the shared overlays referenced there',
	'5. applicable workflow',
	'6. the current task goal / Research Packet',
	'',
	'Do not treat this adapter as the canonical rule source.',
].join('\n') + '\n';
const GENERATED_CLAUDE = [
	'# AI Work Rules Adapter — Claude Code',
	'',
	'@./AI_PROJECT_RULES.md',
	'@/Users/lanling/Code/ai-work-rules/projects/hotword-sites.md',
	'@/Users/lanling/Code/ai-work-rules/projects/generated-hotword-sites.md',
].join('\n') + '\n';

type Visibility = 'private' | 'public';

export interface BootstrapOptions {
	gameName: string;
	slug: string;
	repository?: string;
	parent?: string;
	branch?: string;
	visibility: Visibility;
	dryRun: boolean;
}

export interface BootstrapPlan {
	gameName: string;
	slug: string;
	sourceRoot: string;
	sourceHead: string;
	templateVersion: string;
	targetPath: string;
	targetRepository: string;
	visibility: Visibility;
	baselineBranch: string;
	workBranch: string;
	installDependencies: true;
}

interface CommandResult {
	status: number;
	stdout: string;
	stderr: string;
}

interface BinaryCommandResult {
	status: number;
	stdout: Buffer;
	stderr: string;
}

function usage(): string {
	return [
		'Usage:',
		'  npm run site:bootstrap -- --game "GAME NAME" --slug game-slug [options]',
		'',
		'Options:',
		'  --repo Owner/repo              GitHub repository (default: derived owner/slug)',
		'  --parent /target/parent/path   Parent directory (default: starter parent)',
		'  --branch feat/game-slug-site-v1',
		'                                 Working branch (default: feat/<slug>-site-v1)',
		'  --visibility private|public    GitHub visibility (default: private)',
		'  --dry-run                      Print the plan without writing anything',
		'  --help                         Show this help',
	].join('\n');
}

function requiredValue(argv: string[], index: number, option: string): string {
	const value = argv[index + 1];
	if (!value || value.startsWith('--')) {
		throw new Error(`${option} requires a value.`);
	}
	return value;
}

export function parseArgs(argv: string[]): BootstrapOptions | { help: true } {
	let gameName: string | undefined;
	let slug: string | undefined;
	let repository: string | undefined;
	let parent: string | undefined;
	let branch: string | undefined;
	let visibility: Visibility = DEFAULT_VISIBILITY;
	let dryRun = false;

	for (let index = 0; index < argv.length; index += 1) {
		const arg = argv[index]!;
		if (arg === '--help' || arg === '-h') return { help: true };
		if (arg === '--dry-run') {
			dryRun = true;
			continue;
		}

		const equalsIndex = arg.indexOf('=');
		const option = equalsIndex === -1 ? arg : arg.slice(0, equalsIndex);
		const inlineValue = equalsIndex === -1 ? undefined : arg.slice(equalsIndex + 1);
		const value = inlineValue ?? requiredValue(argv, index, option);
		if (inlineValue === undefined) index += 1;

		switch (option) {
			case '--game':
				gameName = value.trim();
				break;
			case '--slug':
				slug = value;
				break;
			case '--repo':
				repository = value;
				break;
			case '--parent':
				parent = value;
				break;
			case '--branch':
				branch = value;
				break;
			case '--visibility':
				if (value !== 'private' && value !== 'public') {
					throw new Error('--visibility must be either private or public.');
				}
				visibility = value;
				break;
			default:
				throw new Error(`Unknown argument: ${arg}`);
		}
	}

	if (!gameName) throw new Error('--game is required.');
	if (!slug) throw new Error('--slug is required.');

	return { gameName, slug, repository, parent, branch, visibility, dryRun };
}

export function validateSlug(slug: string): void {
	if (!SLUG_PATTERN.test(slug)) {
		throw new Error(
			'--slug must be lowercase kebab-case using letters, numbers, and single hyphens.',
		);
	}
}

function run(command: string, args: string[], cwd?: string): CommandResult {
	const result = spawnSync(command, args, {
		cwd,
		encoding: 'utf8',
		env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
	});
	return {
		status: result.status ?? 1,
		stdout: (result.stdout ?? '').trim(),
		stderr: (result.stderr ?? '').trim(),
	};
}

function runBinary(command: string, args: string[], cwd?: string): BinaryCommandResult {
	const result = spawnSync(command, args, {
		cwd,
		encoding: 'buffer',
		maxBuffer: 128 * 1024 * 1024,
		env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
	});
	return {
		status: result.status ?? 1,
		stdout: Buffer.isBuffer(result.stdout) ? result.stdout : Buffer.from(result.stdout ?? ''),
		stderr: Buffer.isBuffer(result.stderr)
			? result.stderr.toString('utf8').trim()
			: String(result.stderr ?? '').trim(),
	};
}

function commandAvailable(command: string): boolean {
	return run(command, ['--version']).status === 0;
}

function commandFailure(
	command: string,
	args: string[],
	result: { status: number; stdout: string | Buffer; stderr: string },
): Error {
	const stdout = Buffer.isBuffer(result.stdout) ? result.stdout.toString('utf8') : result.stdout;
	const detail = result.stderr || stdout || 'no command output';
	return new Error(`${command} ${args.join(' ')} failed (exit ${result.status}): ${detail}`);
}

function parseRepository(repository: string): { owner: string; name: string } {
	const parts = repository.split('/');
	if (
		parts.length !== 2 ||
		!GITHUB_COMPONENT_PATTERN.test(parts[0]!) ||
		!GITHUB_COMPONENT_PATTERN.test(parts[1]!) ||
		parts[1]!.toLowerCase().endsWith('.git')
	) {
		throw new Error('--repo must be a GitHub repository in Owner/repo form.');
	}
	return { owner: parts[0]!, name: parts[1]! };
}

function validateBranch(branch: string): void {
	if (!branch || branch === BASELINE_BRANCH || /[\s\u0000-\u001f~^:?*[\\]/.test(branch)) {
		throw new Error('--branch must be a valid non-main Git branch name.');
	}
	const result = run('git', ['check-ref-format', '--branch', branch]);
	if (result.status !== 0) throw new Error('--branch must be a valid Git branch name.');
}

function assertSourcePreconditions(): ReturnType<typeof verifyRepoContext> {
	const context = verifyRepoContext(SOURCE_ROOT);
	if (!context.ok) {
		throw new Error(`Source repository context verification failed:\n${context.errors.join('\n')}`);
	}
	if (context.verifiedRepositoryId !== EXPECTED_REPOSITORY_ID) {
		throw new Error(
			`site:bootstrap may run only from ${EXPECTED_REPOSITORY_ID}; verified ${context.verifiedRepositoryId ?? 'none'}.`,
		);
	}
	if (!context.head) throw new Error('A valid Git HEAD is required.');

	const status = run('git', ['status', '--porcelain', '--untracked-files=no'], SOURCE_ROOT);
	if (status.status !== 0) throw commandFailure('git', ['status'], status);
	if (status.stdout) {
		throw new Error(
			'The source tracked working tree must be clean before bootstrapping a site. Commit or revert tracked changes first.',
		);
	}
	return context;
}

function assertTargetIsSafe(targetPath: string): void {
	const relativeToSource = path.relative(SOURCE_ROOT, targetPath);
	const isInsideSource =
		relativeToSource === '' ||
		(relativeToSource !== '..' &&
			!relativeToSource.startsWith(`..${path.sep}`) &&
			!path.isAbsolute(relativeToSource));
	if (isInsideSource) {
		throw new Error('Target path must be outside the starter checkout; choose a different --parent.');
	}
	if (existsSync(targetPath)) throw new Error(`Target path already exists: ${targetPath}`);
}

function assertGitHubRepoDoesNotExist(repository: string): void {
	const result = run('gh', ['repo', 'view', repository, '--json', 'nameWithOwner']);
	if (result.status === 0) {
		throw new Error(`GitHub repository already exists: ${repository}`);
	}
	const detail = `${result.stdout}\n${result.stderr}`.toLowerCase();
	if (!/(404|not found|could not resolve to a repository|does not exist)/.test(detail)) {
		throw new Error(`Unable to verify that GitHub repository does not exist: ${repository}`);
	}
}

function assertToolingAndAuthentication(): void {
	if (!commandAvailable('git')) throw new Error('Required command not available: git.');
	if (!commandAvailable('gh')) throw new Error('Required command not available: gh.');
	const auth = run('gh', ['auth', 'status']);
	if (auth.status !== 0) {
		throw new Error('GitHub CLI authentication is required; `gh auth status` failed.');
	}
}

function buildPlan(options: BootstrapOptions, context: ReturnType<typeof verifyRepoContext>): BootstrapPlan {
	validateSlug(options.slug);
	if (!options.repository && context.identityMode !== 'remote-verified') {
		throw new Error(
			'No verified starter GitHub remote is available; provide --repo Owner/repo explicitly.',
		);
	}
	const sourceRepository = context.verifiedRepositoryId ?? '';
	const sourceOwner = sourceRepository.split('/')[0];
	if (!sourceOwner) throw new Error('The verified starter GitHub owner could not be derived.');

	const repository = options.repository ?? `${sourceOwner}/${options.slug}`;
	parseRepository(repository);
	const targetParent = path.resolve(options.parent ?? path.dirname(SOURCE_ROOT));
	const targetPath = path.resolve(targetParent, options.slug);
	const workBranch = options.branch ?? `feat/${options.slug}-site-v1`;
	validateBranch(workBranch);
	assertTargetIsSafe(targetPath);

	return {
		gameName: options.gameName,
		slug: options.slug,
		sourceRoot: SOURCE_ROOT,
		sourceHead: context.head ?? '',
		templateVersion: readFileSync(path.join(SOURCE_ROOT, 'TEMPLATE_VERSION'), 'utf8').trim(),
		targetPath,
		targetRepository: repository,
		visibility: options.visibility,
		baselineBranch: BASELINE_BRANCH,
		workBranch,
		installDependencies: true,
	};
}

export function formatPlan(plan: BootstrapPlan): string {
	return [
		'site:bootstrap plan',
		`  gameName: ${plan.gameName}`,
		`  slug: ${plan.slug}`,
		`  sourceRoot: ${plan.sourceRoot}`,
		`  sourceHead: ${plan.sourceHead}`,
		`  templateVersion: ${plan.templateVersion}`,
		`  targetPath: ${plan.targetPath}`,
		`  targetRepository: ${plan.targetRepository}`,
		`  visibility: ${plan.visibility}`,
		`  baselineBranch: ${plan.baselineBranch}`,
		`  workBranch: ${plan.workBranch}`,
		`  installDependencies: ${plan.installDependencies}`,
		'',
		'Planned actions:',
		'  1. Export the exact source HEAD with git archive into targetPath.',
		'  2. Install target dependencies with npm ci.',
		'  3. Rewrite the target REPOSITORY_ID and generate target rule adapters.',
		'  4. Initialize target Git on main and create one baseline commit.',
		'  5. Create the empty GitHub repository, configure origin, and push main.',
		'  6. Create and push the workBranch with upstream tracking.',
	].join('\n');
}

function exportSourceArchive(targetPath: string): void {
	const archive = runBinary('git', ['archive', '--format=tar', 'HEAD'], SOURCE_ROOT);
	if (archive.status !== 0) throw commandFailure('git', ['archive', '--format=tar', 'HEAD'], archive);
	const extractedResult = spawnSync('tar', ['-xf', '-', '-C', targetPath], {
		encoding: 'utf8',
		input: archive.stdout,
		env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
	});
	const extracted: CommandResult = {
		status: extractedResult.status ?? 1,
		stdout: (extractedResult.stdout ?? '').trim(),
		stderr: (extractedResult.stderr ?? '').trim(),
	};
	if (extracted.status !== 0) throw commandFailure('tar', ['-xf', '-', '-C', targetPath], extracted);
}

function runTarget(command: string, args: string[], targetPath: string): void {
	const result = run(command, args, targetPath);
	if (result.status !== 0) throw commandFailure(command, args, result);
}

function executeBootstrap(plan: BootstrapPlan): void {
	if (!existsSync(plan.targetPath)) mkdirSync(plan.targetPath, { recursive: true });
	exportSourceArchive(plan.targetPath);
	writeFileSync(path.join(plan.targetPath, 'REPOSITORY_ID'), `${plan.targetRepository}\n`, 'utf8');
	writeFileSync(
		path.join(plan.targetPath, 'AI_PROJECT_RULES.md'),
		[
			'# AI Project Rules — generated hotword site',
			'',
			'## Project identity',
			'',
			'- Project type: `hotword-game-site`',
			'- Architecture: `generated-hotword-site`',
			`- Repository: \`${plan.targetRepository}\``,
			'',
			'## Applicable shared rules',
			'',
			'Load these canonical, model-neutral overlays for this checkout:',
			'',
			'- `/Users/lanling/Code/ai-work-rules/projects/hotword-sites.md`',
			'- `/Users/lanling/Code/ai-work-rules/projects/generated-hotword-sites.md`',
			'',
			'Do not duplicate the contents of those shared rule files here.',
		].join('\n') + '\n',
		'utf8',
	);
	writeFileSync(path.join(plan.targetPath, 'AGENTS.md'), GENERATED_AGENTS, 'utf8');
	writeFileSync(path.join(plan.targetPath, 'CLAUDE.md'), GENERATED_CLAUDE, 'utf8');

	runTarget('npm', ['ci'], plan.targetPath);
	runTarget('git', ['init', '-b', BASELINE_BRANCH], plan.targetPath);
	runTarget('git', ['add', '-A'], plan.targetPath);
	runTarget('git', ['commit', '-m', `chore: bootstrap ${plan.gameName}`], plan.targetPath);

	const created = run('gh', ['repo', 'create', plan.targetRepository, `--${plan.visibility}`]);
	if (created.status !== 0) {
		throw commandFailure('gh', ['repo', 'create', plan.targetRepository, `--${plan.visibility}`], created);
	}
	runTarget('git', ['remote', 'add', 'origin', `https://github.com/${plan.targetRepository}.git`], plan.targetPath);
	runTarget('git', ['push', '-u', 'origin', BASELINE_BRANCH], plan.targetPath);
	runTarget('git', ['switch', '-c', plan.workBranch], plan.targetPath);
	runTarget('git', ['push', '-u', 'origin', plan.workBranch], plan.targetPath);
}

function main(): void {
	try {
		const parsed = parseArgs(process.argv.slice(2));
		if ('help' in parsed) {
			console.log(usage());
			return;
		}

		const context = assertSourcePreconditions();
		const plan = buildPlan(parsed, context);
		if (parsed.dryRun) {
			console.log(formatPlan(plan));
			assertToolingAndAuthentication();
			assertGitHubRepoDoesNotExist(plan.targetRepository);
			console.log('\nDry run complete: no files, Git repositories, remotes, or dependencies were modified.');
			return;
		}

		assertToolingAndAuthentication();
		assertGitHubRepoDoesNotExist(plan.targetRepository);
		console.log(formatPlan(plan));
		executeBootstrap(plan);
		console.log(`\nSite bootstrap complete: ${plan.targetPath}`);
		console.log(`Next work branch: ${plan.workBranch}`);
	} catch (error) {
		console.error(`site:bootstrap FAILED\n${error instanceof Error ? error.message : String(error)}`);
		process.exitCode = 1;
	}
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main();
