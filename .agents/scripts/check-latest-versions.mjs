// Reports the latest stable Foundry VTT and dnd5e versions.

const DND5E_RELEASES_URL =
	'https://api.github.com/repos/foundryvtt/dnd5e/releases?per_page=100';
const FOUNDRY_RELEASES_URL = 'https://foundryvtt.com/releases/';

/**
 * Fetches the most recently published stable dnd5e release.
 *
 * @returns {Promise<string>} Stable dnd5e version in vX.Y.Z format.
 * @throws {Error} If releases cannot be fetched or no matching release is
 * found.
 */
async function getLatestStableDnd5eVersion() {
	const response = await fetch(DND5E_RELEASES_URL, {
		headers: {
			Accept: 'application/vnd.github+json',
			'User-Agent': 'foundry-module-version-checker'
		}
	});

	if (!response.ok) {
		throw new Error(
			`Could not fetch dnd5e releases: ${response.status} ${response.statusText}`
		);
	}

	const releases = await response.json();
	const release = releases
		.filter(
			(candidate) =>
				!candidate.draft &&
				!candidate.prerelease &&
				/^release-\d+\.\d+\.\d+$/.test(candidate.tag_name)
		)
		.sort(
			(left, right) =>
				new Date(right.published_at) - new Date(left.published_at)
		)[0];

	if (!release) {
		throw new Error('Could not determine the latest stable dnd5e release.');
	}

	return release.tag_name.replace(/^release-/, 'v');
}

/**
 * Fetches the latest stable Foundry VTT release listed on the releases page.
 *
 * @returns {Promise<string>} Stable Foundry version in vX.Y format.
 * @throws {Error} If the releases page cannot be fetched or no stable release
 * is found.
 */
async function getLatestStableFoundryVersion() {
	const response = await fetch(FOUNDRY_RELEASES_URL);

	if (!response.ok) {
		throw new Error(
			`Could not fetch Foundry VTT releases: ${response.status} ${response.statusText}`
		);
	}

	const page = await response.text();
	const match = page.match(/Release\s+(\d+\.\d+)[^<]*(?:Update|Stable)/);

	if (!match) {
		throw new Error(
			'Could not determine the latest stable Foundry VTT release.'
		);
	}

	return `v${match[1]}`;
}

const [foundryVersion, dnd5eVersion] = await Promise.all([
	getLatestStableFoundryVersion(),
	getLatestStableDnd5eVersion()
]);

console.log(`Foundry VTT: ${foundryVersion}`);
console.log(`dnd5e: ${dnd5eVersion}`);
