// Installs the guarded Route A startup integration that translates bootstrap pack index metadata before Game#setupGame.

import { MODULE_ID } from '../../core/config/constants.js';

const TEST_ACTOR_PACK_ID = `${MODULE_ID}.i18n-test-actors`;
const TEST_ACTOR_PACK_NAME = 'i18n-test-actors';
const wrappedGamePrototypes = new WeakSet();

/**
 * Checks whether a bootstrap pack metadata entry belongs to the test Actor pack.
 *
 * @param {*} pack A pack entry from `game.data.packs`.
 * @returns {boolean} Whether the entry matches `pokemon5e.i18n-test-actors`.
 */
function isTestActorPackMetadata(pack) {
	if (!pack || typeof pack !== 'object' || Array.isArray(pack)) return false;
	const packageId = pack.package ?? pack.module ?? pack.packageName ?? null;
	if (packageId && packageId !== MODULE_ID) return false;
	return (
		pack.id === TEST_ACTOR_PACK_ID ||
		pack.name === TEST_ACTOR_PACK_ID ||
		pack.name === TEST_ACTOR_PACK_NAME
	);
}

/**
 * Translates the test Actor pack's bootstrap index names in memory before
 * Foundry constructs the pack collections.
 *
 * @param {object[]} packs The bootstrap pack metadata list.
 * @param {object} dictionary The prepared data-language dictionary.
 * @param {Function} resolveTranslation Resolves one translation key.
 * @returns {boolean} Whether the test pack index was translated.
 */
function translateBootstrapPackIndex(packs, dictionary, resolveTranslation) {
	if (!Array.isArray(packs)) {
		console.error(
			'pokemon5e | Route A startup received incompatible game.data.packs data.',
			{ packsType: typeof packs }
		);
		return false;
	}

	const pack = packs.find(isTestActorPackMetadata);
	if (!pack) {
		console.error(
			'pokemon5e | Route A startup could not find the test Actor pack in game.data.packs.'
		);
		return false;
	}

	if (!Array.isArray(pack.index)) {
		console.error(
			'pokemon5e | Route A startup found no index array on the test Actor pack bootstrap metadata.'
		);
		return false;
	}

	pack.index = pack.index.map((entry) => {
		if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
			return entry;
		}
		const name = resolveTranslation(entry.name, dictionary);
		return name === entry.name ? entry : { ...entry, name };
	});

	return true;
}

/**
 * Installs the Route A wrapper on Foundry's documented async Game#setupGame.
 *
 * @param {object} dependencies Callbacks used to prepare and read the dictionary.
 * @param {Function} dependencies.prepareDictionary Prepares the exact dictionary.
 * @param {Function} dependencies.getDictionary Returns the prepared dictionary.
 * @param {Function} dependencies.resolveTranslation Resolves one translation key.
 * @returns {boolean} Whether the startup wrapper was installed.
 */
function installRouteAStartup({
	prepareDictionary,
	getDictionary,
	resolveTranslation
}) {
	const gamePrototype = globalThis.foundry?.Game?.prototype;
	const originalSetupGame = gamePrototype?.setupGame;
	if (!gamePrototype || typeof originalSetupGame !== 'function') {
		console.error(
			'pokemon5e | Route A startup could not find documented Game.prototype.setupGame.'
		);
		return false;
	}

	if (wrappedGamePrototypes.has(gamePrototype)) return true;

	const wrappedSetupGame = async function (...args) {
		try {
			await prepareDictionary();
		} catch (error) {
			console.error(
				'pokemon5e | Route A startup could not prepare the dictionary before setupGame.',
				error
			);
		}

		try {
			const dictionary = getDictionary();
			if (dictionary) {
				translateBootstrapPackIndex(
					this?.data?.packs,
					dictionary,
					resolveTranslation
				);
			}
		} catch (error) {
			console.error(
				'pokemon5e | Route A startup could not translate bootstrap pack index metadata.',
				error
			);
		}

		return await originalSetupGame.apply(this, args);
	};

	if (
		!Reflect.set(gamePrototype, 'setupGame', wrappedSetupGame) ||
		gamePrototype.setupGame !== wrappedSetupGame
	) {
		console.error(
			'pokemon5e | Route A startup could not safely install its Game#setupGame wrapper.'
		);
		return false;
	}

	wrappedGamePrototypes.add(gamePrototype);
	return true;
}

export { installRouteAStartup, translateBootstrapPackIndex };
