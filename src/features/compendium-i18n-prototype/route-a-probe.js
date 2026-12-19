// Probes Route A by pre-seeding the test pack's bootstrap index metadata before Game#setupGame.
// Historical note: This diagnostic probe was used during initial Route A validation on Foundry v14.371.
// Once Route A was selected, index.js replaced it with route-a-startup.js and no longer imports this file;
// it is kept for historical reference and opt-in localStorage diagnostics.

import { MODULE_ID } from '../../core/config/constants.js';

const ROUTE_A_PROBE_STORAGE_KEY = 'pokemon5e.routeAProbe';
const TEST_ACTOR_PACK_ID = `${MODULE_ID}.i18n-test-actors`;
const TEST_ACTOR_PACK_NAME = 'i18n-test-actors';
const probedGamePrototypes = new WeakSet();

/**
 * Returns a high-resolution timestamp in milliseconds for probe timing measurements.
 *
 * @returns {number} Current timestamp in milliseconds.
 */
function now() {
	return globalThis.performance?.now?.() ?? Date.now();
}

/**
 * Checks whether the opt-in Route A diagnostic probe flag is enabled in `localStorage`.
 *
 * @returns {boolean} Whether `pokemon5e.routeAProbe` is set to `'true'`.
 */
function isRouteAProbeEnabled() {
	try {
		return (
			globalThis.localStorage?.getItem(ROUTE_A_PROBE_STORAGE_KEY) ===
			'true'
		);
	} catch (error) {
		console.error(
			'pokemon5e | Route A probe could not read its localStorage flag.',
			error
		);
		return false;
	}
}

/**
 * Checks whether a bootstrap pack metadata entry belongs to the test Actor pack.
 *
 * @param {*} pack A pack entry from `game.data.packs`.
 * @returns {boolean} Whether the entry matches `pokemon5e.i18n-test-actors`.
 */
function isTestActorPackMetadata(pack) {
	if (!pack || typeof pack !== 'object' || Array.isArray(pack)) return false;
	if (pack.id === TEST_ACTOR_PACK_ID || pack.name === TEST_ACTOR_PACK_ID) {
		return true;
	}
	const packageId = pack.package ?? pack.module ?? null;
	if (packageId && packageId !== MODULE_ID) return false;
	return pack.name === TEST_ACTOR_PACK_NAME;
}

/**
 * Returns a shallow copy of an index entry without its `name` field for metadata comparison.
 *
 * @param {*} entry A bootstrap pack index entry.
 * @returns {*} A shallow copy without `name`, or the original value if not an object.
 */
function stripName(entry) {
	if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
		return entry;
	}
	const rest = { ...entry };
	delete rest.name;
	return rest;
}

/**
 * Translates matching test Actor bootstrap index names in memory and returns a diagnostic report.
 *
 * @param {object[]} packs The bootstrap pack metadata list.
 * @param {object|null} dictionary The prepared data-language dictionary.
 * @param {Function} resolveTranslation Resolves one translation key.
 * @returns {object} Diagnostic summary of the bootstrap metadata translation pass.
 */
function translateBootstrapPackIndex(packs, dictionary, resolveTranslation) {
	if (!Array.isArray(packs)) {
		console.error(
			'pokemon5e | Route A probe received incompatible game.data.packs data.',
			{ packsType: typeof packs }
		);
		return { packsAvailable: false };
	}

	const pack = packs.find(isTestActorPackMetadata);
	const report = {
		packsAvailable: true,
		packsCount: packs.length,
		packFound: Boolean(pack),
		packFields: pack ? Object.keys(pack) : null,
		packId: pack?.id ?? null,
		packName: pack?.name ?? null,
		packType: pack?.type ?? null,
		dictionaryPrepared: dictionary !== null
	};

	if (!pack) return report;

	if (!Array.isArray(pack.index)) {
		console.error(
			'pokemon5e | Route A probe found no index array on the test pack bootstrap metadata.',
			report
		);
		return { ...report, hasIndex: false };
	}

	const indexBefore = pack.index.map((entry) => {
		if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
			return entry;
		}
		return { ...entry };
	});
	const indexAfter = pack.index.map((entry) => {
		if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
			return entry;
		}
		const name = resolveTranslation(entry.name, dictionary);
		return name === entry.name ? entry : { ...entry, name };
	});
	pack.index = indexAfter;

	return {
		...report,
		hasIndex: true,
		indexLength: indexBefore.length,
		indexEntryFields:
			indexBefore[0] &&
			typeof indexBefore[0] === 'object' &&
			!Array.isArray(indexBefore[0])
				? Object.keys(indexBefore[0])
				: null,
		namesBefore: indexBefore.map((entry) => entry?.name ?? null),
		namesAfter: indexAfter.map((entry) => entry?.name ?? null),
		translatedEntries: indexAfter.filter(
			(entry, index) => entry?.name !== indexBefore[index]?.name
		).length,
		unchangedNonNameMetadata:
			JSON.stringify(indexBefore.map(stripName)) ===
			JSON.stringify(indexAfter.map(stripName))
	};
}

/**
 * Installs the opt-in Route A probe during Foundry's init hook.
 *
 * @param {object} dependencies Callbacks used to prepare and read the dictionary.
 * @param {Function} dependencies.prepareDictionary Prepares the exact dictionary.
 * @param {Function} dependencies.getDictionary Returns the prepared dictionary.
 * @param {Function} dependencies.resolveTranslation Resolves one translation key.
 * @returns {boolean} Whether the probe wrapper was installed.
 */
function installRouteAProbe({
	prepareDictionary,
	getDictionary,
	resolveTranslation
}) {
	if (!isRouteAProbeEnabled()) return false;

	const gamePrototype = globalThis.foundry?.Game?.prototype;
	const originalSetupGame = gamePrototype?.setupGame;
	if (!gamePrototype || typeof originalSetupGame !== 'function') {
		console.error(
			'pokemon5e | Route A probe could not find documented Game.prototype.setupGame.'
		);
		return false;
	}

	if (probedGamePrototypes.has(gamePrototype)) return true;

	const wrappedSetupGame = function (...args) {
		const gameContext = this;
		return (async () => {
			let dictionaryPreparationMs = null;
			try {
				const preparationStartedAt = now();
				await prepareDictionary();
				dictionaryPreparationMs = now() - preparationStartedAt;
			} catch (error) {
				console.error(
					'pokemon5e | Route A probe could not prepare the dictionary before setupGame.',
					error
				);
			}

			const dictionary = getDictionary();
			let bootstrapTranslationMs = null;
			let bootstrapReport = null;
			try {
				const translationStartedAt = now();
				bootstrapReport = translateBootstrapPackIndex(
					gameContext?.data?.packs,
					dictionary,
					resolveTranslation
				);
				bootstrapTranslationMs = now() - translationStartedAt;
			} catch (error) {
				console.error(
					'pokemon5e | Route A probe could not translate bootstrap pack index metadata.',
					error
				);
			}

			console.info(
				'pokemon5e | Route A probe before setupGame',
				JSON.stringify(
					{
						dictionaryPreparationMs,
						bootstrapTranslationMs,
						bootstrapReport
					},
					null,
					2
				)
			);

			const originalSetupStartedAt = now();
			try {
				const result = await originalSetupGame.apply(gameContext, args);
				console.info(
					'pokemon5e | Route A probe original setupGame completed',
					JSON.stringify({
						originalSetupGameMs: now() - originalSetupStartedAt
					})
				);
				return result;
			} catch (error) {
				console.error(
					'pokemon5e | Route A probe original setupGame rejected; propagating the original error.',
					error
				);
				throw error;
			}
		})();
	};

	if (
		!Reflect.set(gamePrototype, 'setupGame', wrappedSetupGame) ||
		gamePrototype.setupGame !== wrappedSetupGame
	) {
		console.error(
			'pokemon5e | Route A probe could not safely install its Game#setupGame wrapper.'
		);
		return false;
	}

	probedGamePrototypes.add(gamePrototype);
	console.info('pokemon5e | Route A probe installed on Game#setupGame.');
	return true;
}

export { installRouteAProbe, translateBootstrapPackIndex };
