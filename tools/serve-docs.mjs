// Zero-dependency static file server for previewing the Docsify site in docs/.
// Used for local preview and by Playwright's webServer option for docs e2e tests.

import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

/** Absolute path to the repository root, derived from this script's location. */
const repositoryRoot = fileURLToPath(new URL('../', import.meta.url));

/** Absolute path to the docs directory that is served. */
const docsRoot = resolve(repositoryRoot, 'docs');

/** Default port used when neither --port nor PORT is provided. */
const defaultPort = 4173;

/** Default host interface used when neither --host nor HOST is provided. */
const defaultHost = '127.0.0.1';

/** Mapping of file extensions to HTTP Content-Type headers. */
const contentTypes = {
	'.css': 'text/css; charset=utf-8',
	'.gif': 'image/gif',
	'.html': 'text/html; charset=utf-8',
	'.ico': 'image/x-icon',
	'.jpeg': 'image/jpeg',
	'.jpg': 'image/jpeg',
	'.js': 'text/javascript; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.md': 'text/markdown; charset=utf-8',
	'.png': 'image/png',
	'.svg': 'image/svg+xml',
	'.txt': 'text/plain; charset=utf-8',
	'.webp': 'image/webp',
	'.woff': 'font/woff',
	'.woff2': 'font/woff2'
};

/**
 * Reads a CLI flag value such as `--port 4173` or `--port=4173`.
 *
 * @param {string[]} args - Command-line arguments excluding node and script path.
 * @param {string} name - Flag name without leading dashes.
 * @returns {string | undefined} The flag value, or undefined when absent.
 */
function readFlag(args, name) {
	const prefix = `--${name}=`;
	const inline = args.find((arg) => arg.startsWith(prefix));
	if (inline) {
		return inline.slice(prefix.length);
	}

	const index = args.indexOf(`--${name}`);
	if (index !== -1) {
		return args[index + 1];
	}

	return undefined;
}

/**
 * Resolves the port and host configuration from CLI flags and environment variables.
 *
 * @param {string[]} args - Command-line arguments excluding node and script path.
 * @returns {{ host: string, port: number }} The resolved server address.
 */
function resolveAddress(args) {
	const rawPort =
		readFlag(args, 'port') ?? process.env.PORT ?? `${defaultPort}`;
	const port = Number(rawPort);
	if (!Number.isInteger(port) || port < 0 || port > 65535) {
		throw new Error(`Invalid port: ${rawPort}`);
	}

	const host = readFlag(args, 'host') ?? process.env.HOST ?? defaultHost;
	return { host, port };
}

/**
 * Maps a URL pathname to a file inside docs/ while blocking path traversal.
 *
 * @param {string} pathname - Decoded URL pathname from the request.
 * @returns {string | null} Absolute file path inside docs/, or null when unsafe.
 */
function resolveRequestPath(pathname) {
	const relativePath = normalize(decodeURIComponent(pathname)).replace(
		/^([/\\])+/,
		''
	);
	const targetPath = resolve(docsRoot, relativePath);
	const rootPrefix = docsRoot.endsWith(sep) ? docsRoot : `${docsRoot}${sep}`;

	if (targetPath !== docsRoot && !targetPath.startsWith(rootPrefix)) {
		return null;
	}

	return targetPath;
}

/**
 * Finds the file to serve for a request, falling back to index.html for directories.
 *
 * @param {string} pathname - Decoded URL pathname from the request.
 * @returns {Promise<string | null>} Absolute file path to serve, or null when missing.
 */
async function findFile(pathname) {
	const targetPath = resolveRequestPath(pathname);
	if (!targetPath) {
		return null;
	}

	try {
		const targetStats = await stat(targetPath);
		if (targetStats.isDirectory()) {
			const indexPath = join(targetPath, 'index.html');
			const indexStats = await stat(indexPath);
			return indexStats.isFile() ? indexPath : null;
		}

		return targetStats.isFile() ? targetPath : null;
	} catch {
		return null;
	}
}

/**
 * Handles one HTTP request by serving a static file from docs/.
 *
 * @param {import('node:http').IncomingMessage} request - Incoming HTTP request.
 * @param {import('node:http').ServerResponse} response - HTTP response to write to.
 */
async function handleRequest(request, response) {
	const requestUrl = new URL(request.url ?? '/', 'http://localhost');
	const filePath = await findFile(requestUrl.pathname);

	if (!filePath) {
		response.writeHead(404, {
			'Content-Type': 'text/plain; charset=utf-8'
		});
		response.end('Not found');
		return;
	}

	const contentType =
		contentTypes[extname(filePath).toLowerCase()] ??
		'application/octet-stream';
	response.writeHead(200, { 'Content-Type': contentType });
	createReadStream(filePath).pipe(response);
}

/**
 * Starts the static docs preview server.
 */
async function main() {
	const { host, port } = resolveAddress(process.argv.slice(2));
	const server = createServer((request, response) => {
		handleRequest(request, response).catch((error) => {
			console.error('Failed to serve docs request:', error);
			response.writeHead(500, {
				'Content-Type': 'text/plain; charset=utf-8'
			});
			response.end('Internal server error');
		});
	});

	server.listen(port, host, () => {
		console.log(`Serving docs/ at http://${host}:${port}`);
	});
}

main().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
