import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

export const DEPLOYMENT_RECEIPT_SCHEMA_VERSION = 'deployment-receipt-v1';
export const PENDING_RECEIPT_RELATIVE_PATH = path.join('.hotword', 'pending', 'deployment-receipt.json');
export const DEPLOYMENT_RECEIPT_SCRIPT = '/Users/lanling/Code/hot_words_websites/gsc_hotword_monitor/scripts/record-deployment-receipt.mjs';

function stringValue(value) {
	return value === undefined || value === null ? '' : String(value).trim();
}

function pathFromUrl(value) {
	const raw = stringValue(value);
	try {
		const parsed = new URL(raw);
		return parsed.pathname || '/';
	} catch {
		const withoutQuery = raw.split(/[?#]/, 1)[0] || '/';
		return withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
	}
}

function pageFromIntervention(intervention, common) {
	const primaryURL = stringValue(intervention.primaryUrl || intervention.primaryURL);
	return {
		path: pathFromUrl(primaryURL),
		action: stringValue(intervention.action || common.action).toUpperCase(),
		primaryURL,
		triggerType: stringValue(intervention.triggerType || common.triggerType),
		triggerQueries: Array.isArray(intervention.triggerQueries) ? intervention.triggerQueries : [],
		triggerSummary: stringValue(intervention.triggerSummary || common.triggerSummary),
		sourceRefs: Array.isArray(intervention.sourceRefs) ? intervention.sourceRefs : (Array.isArray(common.sourceRefs) ? common.sourceRefs : []),
		reason: stringValue(intervention.reason || common.reason),
	};
}

export function buildDeploymentReceipt(normalizedReceipt) {
	const common = normalizedReceipt?.common ?? {};
	const interventions = Array.isArray(normalizedReceipt?.interventions) ? normalizedReceipt.interventions : [];
	const commit = stringValue(common.commitSha);
	const batchId = stringValue(common.batchId);
	const siteId = stringValue(common.siteId);
	const first = interventions[0] ?? {};
	const action = stringValue(first.action || common.action).toUpperCase();
	const interventionId = stringValue(first.interventionId || common.interventionId) || `receipt-${batchId}-${commit.slice(0, 12)}`;
	return {
		schemaVersion: DEPLOYMENT_RECEIPT_SCHEMA_VERSION,
		receiptKey: stringValue(common.receiptKey) || `${siteId}|${batchId}|${commit}`,
		interventionId,
		developmentTaskId: stringValue(first.developmentTaskId || common.developmentTaskId),
		opportunityId: stringValue(first.opportunityId || common.opportunityId),
		goalId: stringValue(first.goalId || common.goalId),
		siteId,
		siteName: stringValue(common.site),
		batchId,
		decisionId: stringValue(first.decisionId || common.decisionId),
		productionDeployedAt: stringValue(common.deployedAt),
		commitSHA: commit,
		deploymentURL: stringValue(common.deploymentUrl),
		productionURL: stringValue(common.productionUrl),
		releaseDate: stringValue(common.releaseDate),
		releaseOffsetDay: common.releaseOffsetDay ?? '',
		lifecyclePhase: stringValue(common.lifecyclePhase),
		action,
		affectedPages: interventions.map((item) => pageFromIntervention(item, common)),
		contentProvider: stringValue(common.contentProvider),
		contentModel: stringValue(common.contentModel),
		generationCalls: common.generationCalls ?? '',
		generationCost: common.generationCost ?? '',
	};
}

export function pendingReceiptPath(rootDir) {
	return path.join(rootDir, PENDING_RECEIPT_RELATIVE_PATH);
}

export function savePendingDeploymentReceipt(rootDir, receipt) {
	const file = pendingReceiptPath(rootDir);
	mkdirSync(path.dirname(file), { recursive: true });
	writeFileSync(file, `${JSON.stringify(receipt, null, 2)}\n`, 'utf8');
	return file;
}

export function removePendingDeploymentReceipt(rootDir) {
	const file = pendingReceiptPath(rootDir);
	rmSync(file, { force: true });
	return file;
}

export function readDeploymentReceipt(file) {
	return JSON.parse(readFileSync(path.resolve(file), 'utf8'));
}

export function submitDeploymentReceipt(receiptPath, options = {}) {
	const submit = options.submit ?? ((file) => {
		const result = spawnSync(process.execPath, [DEPLOYMENT_RECEIPT_SCRIPT, file], {
			cwd: path.dirname(DEPLOYMENT_RECEIPT_SCRIPT),
			encoding: 'utf8',
			env: { ...process.env, HOTWORD_CLASP_USER: process.env.HOTWORD_CLASP_USER?.trim() || 'hotword-ledger' },
		});
		return {
			ok: (result.status ?? 1) === 0,
			code: result.status ?? 1,
			output: `${result.stdout || ''}\n${result.stderr || ''}`.trim(),
		};
	});
	return submit(receiptPath);
}
