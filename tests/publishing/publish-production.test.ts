import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
	buildProductionUrls,
	buildVerificationUrls,
	runProductionPublish,
	validateReceiptMinimum,
	verifyProductionUrls,
} from '../../scripts/publish-production.mjs';
import {
	buildDeploymentReceipt,
	pendingReceiptPath,
	removePendingDeploymentReceipt,
	submitDeploymentReceipt,
} from '../../scripts/lib/deployment-receipt.mjs';

const HEAD = 'a'.repeat(40);

function workspace() {
	const root = mkdtempSync(path.join(os.tmpdir(), 'hotword-publish-test-'));
	writeFileSync(path.join(root, 'site-spec.yaml'), `
schemaVersion: 1
templateVersion: 2.0.0
mode: generated-site
site:
  id: fixture-site
  siteUrl: https://fixture.example
  title: Fixture Site
  shortName: Fixture Site
game:
  name: Fixture Game
deployment:
  provider: vercel
  orgId: team_fixture
  projectId: prj_fixture
  projectName: fixture-site
  productionUrl: https://fixture.example
`);
	return root;
}

function receipt(overrides: Record<string, unknown> = {}) {
	return {
		schemaVersion: 'hotword-publish-receipt-v1',
		common: {
			site: 'Fixture Site',
			siteId: 'fixture-site',
			game: 'Fixture Game',
			batchId: 'batch-1',
			commitSha: '',
			...((overrides.common as Record<string, unknown>) ?? {}),
		},
		interventions: [
			{
				action: 'UPDATE_PAGE',
				primaryUrl: '/guide/',
				affectedUrls: ['/guide/', '/other/'],
				reason: 'Fixture reason',
				triggerType: 'query',
				...(overrides.intervention as Record<string, unknown> ?? {}),
			},
		],
	};
}

function writeReceipt(root: string, value: unknown) {
	const file = path.join(root, 'receipt.json');
	writeFileSync(file, `${JSON.stringify(value)}\n`);
	return file;
}

function publishOptions(root: string, file: string, extra: Record<string, unknown> = {}) {
	return {
		rootDir: root,
		receiptPath: file,
		skipBuild: true,
		getHead: () => HEAD,
		deployFn: async () => 0,
		verify: async () => ({ ok: true, checks: [] }),
		submitIndexNow: async () => ({ ok: true }),
		writeLedger: async () => ({ ok: true, output: 'PASS ledger writeback batch=batch-1 interventions=iv-1 baseline=2026-08-23' }),
		...extra,
	};
}

test('no receipt fails before deploy', async () => {
	let deployCalls = 0;
	const result = await runProductionPublish({
		rootDir: workspace(),
		deployFn: async () => { deployCalls += 1; return 0; },
	});
	assert.equal(result.status, 'PUBLISH_FAILED');
	assert.match(result.error, /--receipt/);
	assert.equal(deployCalls, 0);
});

test('invalid receipt fails before deploy', async () => {
	const root = workspace();
	const file = writeReceipt(root, { schemaVersion: 'wrong' });
	let deployCalls = 0;
	const result = await runProductionPublish({
		rootDir: root,
		receiptPath: file,
		deployFn: async () => { deployCalls += 1; return 0; },
	});
	assert.equal(result.status, 'PUBLISH_FAILED');
	assert.match(result.error, /invalid minimum receipt schema/);
	assert.equal(deployCalls, 0);
});

test('commit mismatch fails before deploy', async () => {
	const root = workspace();
	const file = writeReceipt(root, receipt({ common: { commitSha: 'b'.repeat(40) } }));
	let deployCalls = 0;
	const result = await runProductionPublish({
		...publishOptions(root, file),
		deployFn: async () => { deployCalls += 1; return 0; },
	});
	assert.equal(result.status, 'PUBLISH_FAILED');
	assert.match(result.error, /does not match HEAD/);
	assert.equal(deployCalls, 0);
});

test('IndexNow and verification URL generation normalizes, dedupes, and filters origin', () => {
	const value = receipt({
		intervention: {
			primaryUrl: 'https://fixture.example/guide/',
			affectedUrls: ['/guide', '/other?utm_source=test', 'https://other.example/nope'],
		},
	});
	assert.deepEqual(buildProductionUrls(value, 'https://fixture.example'), [
		'https://fixture.example',
		'https://fixture.example/guide',
		'https://fixture.example/other',
	]);
	assert.deepEqual(buildVerificationUrls(value, 'https://fixture.example'), buildProductionUrls(value, 'https://fixture.example'));
});

test('verification requires HTTP 200 and matching canonical when present', async () => {
	const result = await verifyProductionUrls([
		'https://fixture.example/guide',
		'https://fixture.example/bad',
	], {
		fetchImpl: async (url: string) => ({
			status: url.endsWith('/guide') ? 200 : 404,
			text: async () => `<link rel="canonical" href="${url.endsWith('/guide') ? url : 'https://fixture.example/other'}">`,
		}),
	});
	assert.equal(result.ok, false);
	assert.equal(result.checks[0].ok, true);
	assert.equal(result.checks[1].ok, false);
});

test('Ledger is invoked after production verification', async () => {
	const root = workspace();
	const file = writeReceipt(root, receipt());
	const events: string[] = [];
	const result = await runProductionPublish(publishOptions(root, file, {
		deployFn: async () => { events.push('deploy'); return 0; },
		verify: async () => { events.push('verify'); return { ok: true, checks: [] }; },
		submitIndexNow: async () => { events.push('indexnow'); return { ok: true }; },
		writeLedger: async (_path: string, normalized: any) => {
			events.push('ledger');
			assert.equal(normalized.common.commitSha, HEAD);
			return { ok: true, output: 'PASS ledger writeback batch=batch-1 interventions=iv-1 baseline=2026-08-23' };
		},
	}));
	assert.deepEqual(events, ['deploy', 'verify', 'indexnow', 'ledger']);
	assert.equal(result.status, 'PUBLISH_COMPLETE');
	assert.equal(result.ledger, 'PASS');
});

test('Ledger failure does not deploy twice and reports live/incomplete', async () => {
	const root = workspace();
	const file = writeReceipt(root, receipt());
	let deployCalls = 0;
	const result = await runProductionPublish(publishOptions(root, file, {
		deployFn: async () => { deployCalls += 1; return 0; },
		writeLedger: async () => ({ ok: false, output: 'FAIL ledger writeback: unavailable' }),
	}));
	assert.equal(deployCalls, 1);
	assert.equal(result.production, 'PASS');
	assert.equal(result.ledger, 'FAIL');
	assert.equal(result.status, 'PRODUCTION_LIVE_LEDGER_INCOMPLETE');
});

test('verified production facts survive receipt failure as a durable canonical receipt', async () => {
	const root = workspace();
	const file = writeReceipt(root, receipt({ common: {
		developmentTaskId: 'dev-1', opportunityId: 'opp-1', decisionId: 'decision-1', goalId: 'goal-1'
	} }));
	const result = await runProductionPublish(publishOptions(root, file, {
		writeLedger: undefined,
		writeCanonicalLedger: async () => ({ ok: false, output: 'FAIL receipt transport unavailable' }),
	}));
	assert.equal(result.status, 'PRODUCTION_LIVE_LEDGER_INCOMPLETE');
	assert.ok(result.pendingReceiptPath);
	assert.equal(existsSync(pendingReceiptPath(root)), true);
	const durable = JSON.parse(readFileSync(pendingReceiptPath(root), 'utf8'));
	assert.equal(durable.schemaVersion, 'deployment-receipt-v1');
	assert.equal(durable.developmentTaskId, 'dev-1');
	assert.equal(durable.opportunityId, 'opp-1');
	assert.equal(durable.decisionId, 'decision-1');
	assert.equal(durable.goalId, 'goal-1');
	removePendingDeploymentReceipt(root);
});

test('receipt-only retry submits the same pending fact without redeploying', async () => {
	const root = workspace();
	const file = writeReceipt(root, receipt());
	let deployCalls = 0;
	let receiptSubmitCalls = 0;
	const first = await runProductionPublish(publishOptions(root, file, {
		writeLedger: undefined,
		deployFn: async () => { deployCalls += 1; return 0; },
		writeCanonicalLedger: async () => {
			receiptSubmitCalls += 1;
			return { ok: false, output: 'FAIL receipt transport unavailable' };
		},
	}));
	assert.equal(first.status, 'PRODUCTION_LIVE_LEDGER_INCOMPLETE');
	assert.equal(first.receiptStatus, 'PENDING');
	const pending = pendingReceiptPath(root);
	const retry = submitDeploymentReceipt(pending, {
		submit: (samePath: string) => {
			receiptSubmitCalls += 1;
			assert.equal(samePath, pending);
			assert.equal(JSON.parse(readFileSync(samePath, 'utf8')).schemaVersion, 'deployment-receipt-v1');
			return { ok: true, output: 'PASS deployment receipt result=ACCEPTED' };
		},
	});
	assert.equal(retry.ok, true);
	assert.equal(deployCalls, 1);
	assert.equal(receiptSubmitCalls, 2);
	removePendingDeploymentReceipt(root);
});

test('canonical receipt builder preserves blank attribution instead of fabricating IDs', () => {
	const value = buildDeploymentReceipt({
		common: {
			site: 'Fixture Site', siteId: 'fixture-site', batchId: 'batch-1', commitSha: HEAD,
			deploymentUrl: 'https://deploy.vercel.app', productionUrl: 'https://fixture.example', deployedAt: '2026-08-24T00:00:00Z',
		},
		interventions: [{ action: 'UPDATE_PAGE', primaryUrl: '/guide/' }],
	});
	assert.equal(value.developmentTaskId, '');
	assert.equal(value.opportunityId, '');
	assert.equal(value.decisionId, '');
	assert.equal(value.goalId, '');
	assert.equal(value.affectedPages[0].path, '/guide/');
});

test('initial production publish check resolves provider alias before deployment', async () => {
	const root = workspace();
	const spec = readFileSync(path.join(root, 'site-spec.yaml'), 'utf8')
		.replace('siteUrl: https://fixture.example', 'siteUrl: https://old-preview.example')
		.replace('productionUrl: https://fixture.example', 'productionUrl: ""');
	writeFileSync(path.join(root, 'site-spec.yaml'), spec);
	const file = writeReceipt(root, receipt());
	const result = await runProductionPublish({
		rootDir: root,
		receiptPath: file,
		skipBuild: true,
		checkOnly: true,
		getHead: () => HEAD,
		inspectProject: () => ({ targets: { production: { alias: ['actual-first-launch.vercel.app'] } } }),
	});
	assert.equal(result.status, 'CHECK_ONLY');
	assert.equal(result.productionUrl, 'https://actual-first-launch.vercel.app');
});

test('all completion steps pass', async () => {
	const root = workspace();
	const file = writeReceipt(root, receipt());
	const result = await runProductionPublish(publishOptions(root, file));
	assert.equal(result.status, 'PUBLISH_COMPLETE');
});

test('--check performs no production deployment', async () => {
	const root = workspace();
	const file = writeReceipt(root, receipt());
	let deployCalls = 0;
	let indexNowCalls = 0;
	let ledgerCalls = 0;
	const result = await runProductionPublish(publishOptions(root, file, {
		checkOnly: true,
		deployFn: async () => { deployCalls += 1; return 0; },
		submitIndexNow: async () => { indexNowCalls += 1; return { ok: true }; },
		writeLedger: async () => { ledgerCalls += 1; return { ok: true }; },
	}));
	assert.equal(result.status, 'CHECK_ONLY');
	assert.equal(deployCalls, 0);
	assert.equal(indexNowCalls, 0);
	assert.equal(ledgerCalls, 0);
});

test('minimum receipt validator rejects missing fields', () => {
	assert.throws(() => validateReceiptMinimum({}), /schemaVersion|common/);
});
