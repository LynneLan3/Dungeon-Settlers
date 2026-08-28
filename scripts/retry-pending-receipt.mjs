#!/usr/bin/env node

import { existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import {
	readDeploymentReceipt,
	removePendingDeploymentReceipt,
	pendingReceiptPath,
	submitDeploymentReceipt,
} from './lib/deployment-receipt.mjs';

function parseArgs(argv) {
	let root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
	let receipt = '';
	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i];
		if (arg === '--root') { root = path.resolve(argv[++i] || ''); continue; }
		if (arg.startsWith('--root=')) { root = path.resolve(arg.slice('--root='.length)); continue; }
		if (arg === '--receipt') { receipt = path.resolve(argv[++i] || ''); continue; }
		if (arg.startsWith('--receipt=')) { receipt = path.resolve(arg.slice('--receipt='.length)); continue; }
		if (arg === '--help' || arg === '-h') {
			console.log('Usage: npm run receipt:retry -- [--root <site>] [--receipt <pending-receipt.json>]');
			return null;
		}
		throw new Error(`Unknown argument: ${arg}`);
	}
	return { root, receipt: receipt || pendingReceiptPath(root) };
}

const options = parseArgs(process.argv.slice(2));
if (!options) process.exit(0);
if (!existsSync(options.receipt)) {
	console.error(`RECEIPT RETRY BLOCKED: pending receipt not found: ${options.receipt}`);
	process.exit(2);
}

try {
	const receipt = readDeploymentReceipt(options.receipt);
	const result = submitDeploymentReceipt(options.receipt);
	if (!result.ok) {
		console.error(`RECEIPT RETRY FAILED: ${result.output || `exit ${result.code}`}`);
		process.exit(result.code || 1);
	}
	if (options.receipt === pendingReceiptPath(options.root)) {
		removePendingDeploymentReceipt(options.root);
	} else {
		rmSync(options.receipt, { force: true });
	}
	console.log(`RECEIPT RETRY PASS: ${receipt.receiptKey || '(unknown receipt)'}`);
} catch (error) {
	console.error(`RECEIPT RETRY FAILED: ${error.message}`);
	process.exit(1);
}
