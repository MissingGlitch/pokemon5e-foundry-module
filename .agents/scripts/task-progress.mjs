// Computes the commit message for OpenSpec "task progress" bookkeeping commits.

import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

/**
 * Repository root, resolved relative to this script (`.agents/scripts/`).
 */
const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));

/**
 * A single checkbox task parsed from `tasks.md`.
 *
 * @typedef {object} TaskEntry
 * @property {string} id Leading numbering such as `1.1` or `2.3.1`.
 * @property {boolean} checked Whether the checkbox is `[x]`.
 */

/**
 * Parsed checkbox tasks plus the change name.
 *
 * @typedef {object} TaskDiff
 * @property {string} changeName OpenSpec change name.
 * @property {TaskEntry[]} marked Tasks flipped from `[ ]` to `[x]` vs HEAD.
 * @property {TaskEntry[]} unmarked Tasks flipped from `[x]` to `[ ]` vs HEAD.
 * @property {TaskEntry[]} completed Currently checked (`[x]`) tasks.
 * @property {TaskEntry[]} remaining Currently pending (`[ ]`) tasks.
 * @property {number} total Total checkbox tasks in the current file.
 */

/**
 * Extracts checkbox tasks with a leading numeric id from markdown text.
 *
 * @param {string} content Raw `tasks.md` content.
 * @returns {TaskEntry[]} Tasks in file order.
 */
function parseTasks(content) {
	const tasks = [];
	for (const line of content.split(/\r?\n/)) {
		const match = line.match(/^\s*-\s*\[([ xX])\]\s+(\d+(?:\.\d+)*)\b/);
		if (match) {
			tasks.push({
				id: match[2],
				checked: match[1].toLowerCase() === 'x'
			});
		}
	}
	return tasks;
}

/**
 * Reads the working-tree `tasks.md` for a change.
 *
 * @param {string} changeName OpenSpec change name.
 * @returns {Promise<string>} File content.
 * @throws {Error} If the change directory or file does not exist.
 */
async function readCurrentTasks(changeName) {
	const tasksPath = `${REPO_ROOT}openspec/changes/${changeName}/tasks.md`;
	try {
		return await readFile(tasksPath, 'utf8');
	} catch {
		throw new Error(
			`Change "${changeName}" not found: expected ${tasksPath}`
		);
	}
}

/**
 * Reads the `tasks.md` committed at HEAD for a change, or an empty string
 * when the file does not exist there yet.
 *
 * @param {string} changeName OpenSpec change name.
 * @returns {Promise<string>} HEAD file content, or `''`.
 */
async function readHeadTasks(changeName) {
	try {
		const { stdout } = await execFileAsync(
			'git',
			['show', `HEAD:openspec/changes/${changeName}/tasks.md`],
			{ cwd: REPO_ROOT }
		);
		return stdout;
	} catch {
		return '';
	}
}

/**
 * Compares current and HEAD tasks, producing marked/unmarked flips and the
 * current completed/remaining sets. Tasks present only in HEAD are ignored.
 *
 * @param {string} changeName OpenSpec change name.
 * @param {string} currentContent Working-tree `tasks.md` content.
 * @param {string} headContent HEAD `tasks.md` content.
 * @returns {TaskDiff} Computed diff.
 */
function buildDiff(changeName, currentContent, headContent) {
	const current = parseTasks(currentContent);
	const head = new Map(parseTasks(headContent).map((t) => [t.id, t.checked]));

	const marked = [];
	const unmarked = [];
	const completed = [];
	const remaining = [];
	const seen = new Set();
	for (const task of current) {
		if (seen.has(task.id)) continue;
		seen.add(task.id);
		const was = head.get(task.id);
		if (was === false && task.checked) marked.push(task);
		if (was === true && !task.checked) unmarked.push(task);
		if (task.checked) completed.push(task);
		else remaining.push(task);
	}
	return {
		changeName,
		marked,
		unmarked,
		completed,
		remaining,
		total: current.length
	};
}

/**
 * Formats a task list as a comma-separated id string, or `none` when empty.
 *
 * @param {TaskEntry[]} tasks Tasks to format.
 * @returns {string} CSV of ids or `none`.
 */
function formatIds(tasks) {
	return tasks.length ? tasks.map((t) => t.id).join(', ') : 'none';
}

/**
 * Checks whether two task lists contain exactly the same ids.
 *
 * @param {TaskEntry[]} a First task list.
 * @param {TaskEntry[]} b Second task list.
 * @returns {boolean} True when both are non-empty and equal as sets.
 */
function sameIdSet(a, b) {
	if (a.length === 0 || a.length !== b.length) return false;
	const ids = new Set(b.map((t) => t.id));
	return a.every((t) => ids.has(t.id));
}

/**
 * Builds the commit body lines for the given diff.
 *
 * @param {TaskDiff} diff Computed task diff.
 * @returns {string[]} Body lines in the fixed convention order.
 */
function buildBodyLines(diff) {
	const lines = [];
	if (diff.marked.length) {
		lines.push(`Marked tasks: ${formatIds(diff.marked)}`);
	}
	if (diff.unmarked.length) {
		lines.push(`Unmarked tasks: ${formatIds(diff.unmarked)}`);
	}
	if (!(diff.completed.length && sameIdSet(diff.completed, diff.marked))) {
		lines.push(`Completed tasks: ${formatIds(diff.completed)}`);
	}
	if (!(diff.remaining.length && sameIdSet(diff.remaining, diff.unmarked))) {
		lines.push(`Remaining tasks: ${formatIds(diff.remaining)}`);
	}
	lines.push(`Overall: ${diff.completed.length} of ${diff.total} tasks done`);
	return lines;
}

/**
 * Resolves how to spawn the `openspec list --json` command on this platform.
 *
 * @returns {{command: string, args: string[]}} Executable and arguments.
 */
function getOpenspecListCommand() {
	if (process.platform === 'win32') {
		return {
			command: 'cmd.exe',
			args: ['/d', '/s', '/c', 'openspec', 'list', '--json']
		};
	}
	return { command: 'openspec', args: ['list', '--json'] };
}

/**
 * Compares computed counts against `openspec list --json`, warning on
 * mismatch or when the command cannot be run.
 *
 * @param {TaskDiff} diff Computed task diff.
 * @returns {Promise<void>} Resolves after printing any warning.
 */
async function sanityCheck(diff) {
	try {
		const { command, args } = getOpenspecListCommand();
		const { stdout } = await execFileAsync(command, args, {
			cwd: REPO_ROOT
		});
		const change = JSON.parse(stdout)?.changes?.find(
			(c) => c.name === diff.changeName
		);
		if (
			change &&
			(change.completedTasks !== diff.completed.length ||
				change.totalTasks !== diff.total)
		) {
			console.error(
				`Warning: openspec list reports ${change.completedTasks}/${change.totalTasks} ` +
					`but computed ${diff.completed.length}/${diff.total}.`
			);
		}
	} catch {
		console.error(
			'Warning: could not verify counts against `openspec list`.'
		);
	}
}

const changeName = process.argv.slice(2).find((arg) => arg !== '--');
if (!changeName) {
	console.error(
		'Usage: node .agents/scripts/task-progress.mjs <change-name>'
	);
	process.exit(2);
}

let diff;
let headIds;
try {
	const [currentContent, headContent] = await Promise.all([
		readCurrentTasks(changeName),
		readHeadTasks(changeName)
	]);
	diff = buildDiff(changeName, currentContent, headContent);
	headIds = new Set(parseTasks(headContent).map((t) => t.id));
} catch (error) {
	console.error(error?.message ?? String(error));
	process.exit(2);
}

const currentIds = new Set(
	[...diff.completed, ...diff.remaining].map((t) => t.id)
);
const hasNewTasks = [...currentIds].some((id) => !headIds.has(id));
const hasChanges = diff.marked.length + diff.unmarked.length > 0 || hasNewTasks;

if (!hasChanges) {
	console.log(`No task changes for "${changeName}" vs HEAD.`);
	process.exit(1);
}

const title = `docs(openspec): record ${changeName} task progress`;
const body = buildBodyLines(diff);
console.log(`${title}\n\n${body.join('\n')}\n`);
console.log('---\n');
console.log(
	JSON.stringify(
		{
			change: diff.changeName,
			marked: diff.marked.map((t) => t.id),
			unmarked: diff.unmarked.map((t) => t.id),
			completed: diff.completed.map((t) => t.id),
			remaining: diff.remaining.map((t) => t.id),
			total: diff.total
		},
		null,
		'\t'
	)
);
await sanityCheck(diff);
