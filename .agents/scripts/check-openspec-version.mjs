// Reports whether a newer OpenSpec version is available, throttled by a state file.

import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

/**
 * Recorded result of the last successful OpenSpec version check.
 *
 * @typedef {object} OpenspecVersionState
 * @property {string} lastCheck ISO 8601 date-time of the last successful check.
 * @property {string} currentVersion OpenSpec version installed at check time.
 * @property {string} latestVersion Latest OpenSpec version published at check time.
 */

/**
 * Configuration for the version check and its throttle state file.
 */
const CONFIG = {
	stateFile: fileURLToPath(
		new URL('../openspec-version-state.json', import.meta.url)
	),
	intervalMs: 7 * 24 * 60 * 60 * 1000
};

/**
 * Resolves how to spawn the OpenSpec version check on this platform.
 *
 * @returns {{command: string, args: string[]}} Executable and arguments for the check.
 */
function getVersionCheckCommand() {
	if (process.platform === 'win32') {
		return {
			command: 'cmd.exe',
			args: ['/d', '/s', '/c', 'openspec', 'version', '--check', '--json']
		};
	}
	return { command: 'openspec', args: ['version', '--check', '--json'] };
}

/**
 * Reads and validates the recorded state, treating any problem as "no state".
 *
 * @returns {Promise<OpenspecVersionState|null>} The recorded state, or null when missing or invalid.
 */
async function readState() {
	try {
		const state = JSON.parse(await readFile(CONFIG.stateFile, 'utf8'));
		if (
			typeof state?.lastCheck !== 'string' ||
			Number.isNaN(Date.parse(state.lastCheck)) ||
			typeof state.currentVersion !== 'string' ||
			typeof state.latestVersion !== 'string'
		) {
			return null;
		}
		return state;
	} catch {
		return null;
	}
}

/**
 * Decides whether the recorded check is old enough to run a new one.
 *
 * @param {OpenspecVersionState|null} state Recorded state, if any.
 * @param {number} nowMs Current time in milliseconds since the epoch.
 * @returns {boolean} True when a fresh registry check is due.
 */
function isCheckDue(state, nowMs) {
	return !state || nowMs - Date.parse(state.lastCheck) >= CONFIG.intervalMs;
}

/**
 * Runs `openspec version --check --json` and validates its output.
 *
 * @returns {Promise<{currentVersion: string, latestVersion: string, updateCommand: string|null}>}
 *   The parsed check result.
 * @throws {Error} If the command fails or its output cannot be understood.
 */
async function runVersionCheck() {
	const { command, args } = getVersionCheckCommand();
	const { stdout } = await execFileAsync(command, args);
	const result = JSON.parse(stdout);
	const currentVersion = result?.version;
	const latestVersion = result?.update?.latest;
	if (
		typeof currentVersion !== 'string' ||
		typeof latestVersion !== 'string'
	) {
		throw new Error(
			'Could not understand the OpenSpec version check output.'
		);
	}
	return {
		currentVersion,
		latestVersion,
		updateCommand:
			typeof result.update.command === 'string'
				? result.update.command
				: null
	};
}

/**
 * Persists the result of a successful check as the new state.
 *
 * @param {OpenspecVersionState} state State to record.
 * @returns {Promise<void>} Resolves when the state file has been written.
 */
async function writeState(state) {
	await writeFile(
		CONFIG.stateFile,
		`${JSON.stringify(state, null, '\t')}\n`,
		'utf8'
	);
}

/**
 * Builds the JSON report printed for the calling agent or user.
 *
 * @param {OpenspecVersionState|null} state Latest known version state, if any.
 * @param {boolean} checkedNow Whether a fresh registry check just ran.
 * @param {string|null} updateCommand Manual upgrade command reported by OpenSpec, if any.
 * @returns {object} Report with a `status` of "current", "outdated", "unknown", or "error".
 */
function buildReport(state, checkedNow, updateCommand = null) {
	const status = !state
		? 'unknown'
		: state.currentVersion === state.latestVersion
			? 'current'
			: 'outdated';
	return {
		status,
		checkedNow,
		currentVersion: state?.currentVersion ?? null,
		latestVersion: state?.latestVersion ?? null,
		lastCheck: state?.lastCheck ?? null,
		updateCommand
	};
}

const forceCheck = process.argv.includes('--force');
const state = await readState();

if (!forceCheck && !isCheckDue(state, Date.now())) {
	console.log(JSON.stringify(buildReport(state, false), null, '\t'));
} else {
	try {
		const result = await runVersionCheck();
		const nextState = {
			lastCheck: new Date().toISOString(),
			currentVersion: result.currentVersion,
			latestVersion: result.latestVersion
		};
		await writeState(nextState);
		console.log(
			JSON.stringify(
				buildReport(nextState, true, result.updateCommand),
				null,
				'\t'
			)
		);
	} catch (error) {
		console.log(
			JSON.stringify(
				{
					...buildReport(state, true),
					status: 'error',
					error: String(error?.message ?? error)
				},
				null,
				'\t'
			)
		);
	}
}
