// Installs guarded document-read and native-index wrappers for the prototype.

import {
	MODULE_ID,
	SETTINGS,
	TRANSLATION_PREFIX
} from '../../core/config/constants.js';
import { installRouteAStartup } from './route-a-startup.js';

const wrappedBackends = new WeakSet();
const wrappedCompendiumCollections = new WeakSet();
const reportedIndexBackends = new WeakSet();
const reportedPackReadBackends = new WeakSet();
const reportedIndexCollections = new WeakSet();
const TEST_ACTOR_PACK_ID = `${MODULE_ID}.i18n-test-actors`;
let activeDictionary = null;
let compendiumKeysEnabled = false;

/**
 * Loads and caches the configured data-language dictionary unless key display override is enabled.
 *
 * @returns {Promise<void>}
 */
async function prepareCompendiumI18n() {
	activeDictionary = null;
	compendiumKeysEnabled = game.settings.get(
		MODULE_ID,
		SETTINGS.COMPENDIUM_KEYS
	);

	if (compendiumKeysEnabled) return;

	const configuredLanguage = game.settings.get(
		MODULE_ID,
		SETTINGS.DATA_LANGUAGE
	);
	const language =
		configuredLanguage === 'foundry' ? game.i18n.lang : configuredLanguage;

	try {
		if (typeof language !== 'string' || language.length === 0) {
			throw new TypeError(
				'The selected data language must be a non-empty string.'
			);
		}

		const response = await fetch(
			`modules/${MODULE_ID}/lang/${language}.json`
		);
		if (!response.ok) {
			throw new Error(
				`Dictionary request failed with status ${response.status}.`
			);
		}

		const dictionary = await response.json();
		if (
			!dictionary ||
			typeof dictionary !== 'object' ||
			Array.isArray(dictionary)
		) {
			throw new TypeError(
				'The selected data dictionary must be a JSON object.'
			);
		}

		activeDictionary = dictionary;
	} catch (error) {
		console.error(
			`pokemon5e | Compendium i18n prototype could not load the "${language}" dictionary.`,
			error
		);
	}
}

/**
 * Registers the prototype's Foundry lifecycle integration.
 *
 * @returns {void}
 */
function registerCompendiumI18nPrototype() {
	let routeAStartupInstalled = false;
	let startupDictionaryPrepared = false;

	Hooks.once('init', () => {
		routeAStartupInstalled = installRouteAStartup({
			prepareDictionary: async () => {
				startupDictionaryPrepared = true;
				await prepareCompendiumI18n();
			},
			getDictionary: () => activeDictionary,
			resolveTranslation: resolveCompendiumTranslation
		});

		const compendiumCollectionClass =
			globalThis.foundry?.documents?.collections?.CompendiumCollection;
		const compendiumCollectionPrototype =
			compendiumCollectionClass?.prototype;
		const originalGetIndex = compendiumCollectionPrototype?.getIndex;

		if (
			!compendiumCollectionPrototype ||
			typeof originalGetIndex !== 'function'
		) {
			console.error(
				'pokemon5e | Compendium i18n prototype could not find CompendiumCollection.prototype.getIndex.'
			);
		} else if (
			!wrappedCompendiumCollections.has(compendiumCollectionPrototype)
		) {
			const wrappedGetIndex = function (...args) {
				if (
					!reportedIndexCollections.has(this) &&
					this?.collection === TEST_ACTOR_PACK_ID &&
					this.documentName === 'Actor'
				) {
					reportedIndexCollections.add(this);
					if (
						globalThis.game?.settings?.get?.(
							MODULE_ID,
							SETTINGS.DEBUG_MODE
						) === true
					) {
						console.info(
							'pokemon5e | First test Actor getIndex call',
							{
								pack: this.collection,
								options: args[0] ?? null,
								indexed:
									typeof this.indexed === 'boolean'
										? this.indexed
										: null,
								dictionaryPrepared: activeDictionary !== null,
								compendiumKeysEnabled
							}
						);
					}
				}

				const result = originalGetIndex.apply(this, args);
				if (
					this?.collection !== TEST_ACTOR_PACK_ID ||
					this.documentName !== 'Actor' ||
					compendiumKeysEnabled ||
					!activeDictionary
				) {
					return result;
				}

				const translateIndex = (index) => {
					if (
						!index ||
						typeof index.set !== 'function' ||
						!Array.isArray(index.contents)
					) {
						console.error(
							'pokemon5e | Compendium i18n prototype received an incompatible native index.'
						);
						return index;
					}

					for (const entry of index.contents) {
						if (
							!entry ||
							typeof entry !== 'object' ||
							Array.isArray(entry)
						) {
							continue;
						}

						const name = resolveCompendiumTranslation(
							entry.name,
							activeDictionary
						);
						if (name === entry.name) continue;

						const id = entry._id ?? entry.id;
						if (typeof id !== 'string' || id.length === 0) {
							console.error(
								'pokemon5e | Compendium i18n prototype cannot identify a native index entry.'
							);
							continue;
						}

						index.set(id, { ...entry, name });
					}

					return index;
				};

				return result && typeof result.then === 'function'
					? result.then(translateIndex)
					: translateIndex(result);
			};

			if (
				!Reflect.set(
					compendiumCollectionPrototype,
					'getIndex',
					wrappedGetIndex
				) ||
				compendiumCollectionPrototype.getIndex !== wrappedGetIndex
			) {
				console.error(
					'pokemon5e | Compendium i18n prototype could not safely install its getIndex wrapper.'
				);
			} else {
				wrappedCompendiumCollections.add(compendiumCollectionPrototype);
			}
		}

		const backend = globalThis.CONFIG?.DatabaseBackend;
		const originalGetDocuments = backend?._getDocuments;

		if (!backend || typeof originalGetDocuments !== 'function') {
			console.error(
				'pokemon5e | Compendium i18n prototype could not find CONFIG.DatabaseBackend._getDocuments.'
			);
			return;
		}

		if (wrappedBackends.has(backend)) return;

		const wrappedGetDocuments = function (...args) {
			const [documentClass, operation] = args;
			if (
				!reportedPackReadBackends.has(backend) &&
				operation?.pack === TEST_ACTOR_PACK_ID
			) {
				reportedPackReadBackends.add(backend);
				if (
					globalThis.game?.settings?.get?.(
						MODULE_ID,
						SETTINGS.DEBUG_MODE
					) === true
				) {
					const pack =
						globalThis.game?.packs?.get?.(TEST_ACTOR_PACK_ID);
					console.info('pokemon5e | First test Actor backend read', {
						pack: operation.pack,
						documentName: documentClass?.documentName ?? null,
						index: operation.index ?? null,
						optionsIndex: operation.options?.index ?? null,
						indexFields: operation.indexFields ?? null,
						optionsIndexFields:
							operation.options?.indexFields ?? null,
						operationKeys: Object.keys(operation),
						packIndexed:
							typeof pack?.indexed === 'boolean'
								? pack.indexed
								: null,
						dictionaryPrepared: activeDictionary !== null,
						compendiumKeysEnabled
					});
				}
			}

			if (
				!reportedIndexBackends.has(backend) &&
				documentClass?.documentName === 'Actor' &&
				operation?.pack === TEST_ACTOR_PACK_ID &&
				(operation.index === true || operation.options?.index === true)
			) {
				reportedIndexBackends.add(backend);
				if (
					globalThis.game?.settings?.get?.(
						MODULE_ID,
						SETTINGS.DEBUG_MODE
					) === true
				) {
					console.info('pokemon5e | First test Actor index request', {
						pack: operation.pack,
						dictionaryPrepared: activeDictionary !== null,
						compendiumKeysEnabled
					});
				}
			}

			const result = originalGetDocuments.apply(this, args);
			if (compendiumKeysEnabled || !activeDictionary) return result;

			const translateResult = (documents) => {
				if (!Array.isArray(documents)) {
					console.error(
						'pokemon5e | Compendium i18n prototype received an incompatible backend result.'
					);
					return documents;
				}

				try {
					return transformTestActorDocuments(
						documents,
						args[0],
						args[1],
						activeDictionary
					);
				} catch (error) {
					console.error(
						'pokemon5e | Compendium i18n prototype could not transform the backend result.',
						error
					);
					return documents;
				}
			};

			return result && typeof result.then === 'function'
				? result.then(translateResult)
				: translateResult(result);
		};

		if (
			!Reflect.set(backend, '_getDocuments', wrappedGetDocuments) ||
			backend._getDocuments !== wrappedGetDocuments
		) {
			console.error(
				'pokemon5e | Compendium i18n prototype could not safely install its backend wrapper.'
			);
			return;
		}

		wrappedBackends.add(backend);
	});

	Hooks.once('setup', () => {
		if (routeAStartupInstalled && startupDictionaryPrepared) return;
		return prepareCompendiumI18n();
	});
}

/**
 * Resolves a translation key from the selected exact-language dictionary.
 *
 * @param {*} value The value read from a compendium document.
 * @param {object} dictionary The loaded data-language dictionary.
 * @returns {*} The translated string or original value.
 */
function resolveCompendiumTranslation(value, dictionary) {
	if (
		typeof value !== 'string' ||
		!value.startsWith(TRANSLATION_PREFIX) ||
		!dictionary ||
		typeof dictionary !== 'object' ||
		Array.isArray(dictionary)
	) {
		return value;
	}

	if (!Object.prototype.hasOwnProperty.call(dictionary, value)) return value;

	const translated = dictionary[value];
	return typeof translated === 'string' ? translated : value;
}

/**
 * Returns a shallow-copied Actor source object with only approved fields translated.
 *
 * @param {object} source The plain Actor source object from `document.toObject()`.
 * @param {object} dictionary The loaded data-language dictionary.
 * @returns {object} A shallow copy with translated `name` and `system.details.biography.public`.
 */
function translateActorFields(source, dictionary) {
	const translated = { ...source };

	if (typeof source.name === 'string') {
		translated.name = resolveCompendiumTranslation(source.name, dictionary);
	}

	const biography = source.system?.details?.biography;
	if (typeof biography?.public !== 'string') return translated;

	translated.system = {
		...source.system,
		details: {
			...source.system.details,
			biography: {
				...biography,
				public: resolveCompendiumTranslation(
					biography.public,
					dictionary
				)
			}
		}
	};

	return translated;
}

/**
 * Translates approved Actor fields or the approved name in index results from the test pack.
 *
 * @param {object[]} documents The backend read documents or index entries.
 * @param {Function} documentClass The document class requested by the backend.
 * @param {object} operation The backend read operation.
 * @param {object} dictionary The selected language dictionary.
 * @returns {object[]} Translated Actor data or the unchanged read results.
 */
function transformTestActorDocuments(
	documents,
	documentClass,
	operation,
	dictionary
) {
	if (
		!Array.isArray(documents) ||
		typeof documentClass !== 'function' ||
		documentClass.documentName !== 'Actor' ||
		operation?.pack !== TEST_ACTOR_PACK_ID
	) {
		return documents;
	}

	if (operation.index === true) {
		return documents.map((entry) => {
			if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
				return entry;
			}

			const name = resolveCompendiumTranslation(entry.name, dictionary);
			return name === entry.name ? entry : { ...entry, name };
		});
	}

	if (typeof documentClass.fromSource !== 'function') {
		console.error(
			'pokemon5e | Compendium i18n prototype cannot reconstruct Actor documents.'
		);
		return documents;
	}

	try {
		return documents.map((document) =>
			document instanceof documentClass
				? documentClass.fromSource(
						translateActorFields(document.toObject(), dictionary),
						{ pack: operation.pack }
					)
				: document
		);
	} catch (error) {
		console.error(
			'pokemon5e | Compendium i18n prototype could not reconstruct translated Actors.',
			error
		);
		return documents;
	}
}

export {
	registerCompendiumI18nPrototype,
	resolveCompendiumTranslation,
	transformTestActorDocuments
};
