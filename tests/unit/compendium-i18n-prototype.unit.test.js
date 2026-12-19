// Tests the observable compendium i18n prototype integration.
/* global structuredClone */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
	registerCompendiumI18nPrototype,
	resolveCompendiumTranslation,
	transformTestActorDocuments
} from '../../src/features/compendium-i18n-prototype/index.js';

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

function registerPrototypeHooks() {
	const callbacks = new Map();
	class FakeCompendiumCollection {
		getIndex() {
			return Promise.resolve(this.index);
		}
	}

	vi.stubGlobal('Hooks', {
		once: vi.fn((hook, callback) => callbacks.set(hook, callback))
	});
	vi.stubGlobal('foundry', {
		Game: StubGame,
		documents: {
			collections: { CompendiumCollection: FakeCompendiumCollection }
		}
	});

	registerCompendiumI18nPrototype();

	return callbacks;
}

class StubGame {
	constructor() {
		this.data = { packs: [] };
	}

	async setupGame() {
		return undefined;
	}
}

function readDictionary(language) {
	const path = new URL(`../../lang/${language}.json`, import.meta.url);
	return JSON.parse(readFileSync(fileURLToPath(path), 'utf8'));
}

async function prepareEnglishPrototype(callbacks) {
	vi.stubGlobal('game', {
		settings: {
			get: vi.fn((moduleId, key) =>
				key === 'compendiumKeys' ? false : 'en'
			)
		},
		i18n: { lang: 'es' }
	});
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({
				'POKEMON5E.Actor.Name': 'Translated actor',
				'POKEMON5E.Actor.Biography': 'Translated biography'
			})
		})
	);
	await callbacks.get('setup')();
}

class LocaleActorDocument {
	static documentName = 'Actor';

	static fromSource(source, context) {
		return new LocaleActorDocument(source, context);
	}

	constructor(source, context) {
		this.source = source;
		this.context = context;
	}

	toObject() {
		return structuredClone(this.source);
	}
}

describe('compendium i18n prototype integration', () => {
	it('wraps the backend read once while preserving its target, arguments, and result', () => {
		class FakeCompendiumCollection {
			getIndex() {
				return Promise.resolve([]);
			}
		}

		const initCallbacks = [];
		const originalResult = [{ _id: 'actor-1' }];
		const backend = {
			_getDocuments(...args) {
				return { receiver: this, args, result: originalResult };
			}
		};
		const originalMethod = backend._getDocuments;
		vi.stubGlobal('Hooks', {
			once: vi.fn((hook, callback) => {
				if (hook === 'init') initCallbacks.push(callback);
			})
		});
		vi.stubGlobal('CONFIG', { DatabaseBackend: backend });
		vi.stubGlobal('foundry', {
			Game: StubGame,
			documents: {
				collections: { CompendiumCollection: FakeCompendiumCollection }
			}
		});

		registerCompendiumI18nPrototype();
		registerCompendiumI18nPrototype();
		initCallbacks.forEach((callback) => callback());
		const installedWrapper = backend._getDocuments;

		const operation = { pack: 'pokemon5e.i18n-test-actors' };
		const user = { id: 'user-1' };
		const result = backend._getDocuments('Actor', operation, user);

		expect(backend._getDocuments).toBe(installedWrapper);
		expect(installedWrapper).not.toBe(originalMethod);
		expect(result).toEqual({
			receiver: backend,
			args: ['Actor', operation, user],
			result: originalResult
		});
	});

	describe('compendium translation resolution', () => {
		it('replaces only translated POKEMON5E keys with string dictionary values', () => {
			const dictionary = {
				'POKEMON5E.Example.Name': 'Translated name',
				'POKEMON5E.Example.Invalid': 42
			};

			expect(
				resolveCompendiumTranslation(
					'POKEMON5E.Example.Name',
					dictionary
				)
			).toBe('Translated name');
			expect(
				resolveCompendiumTranslation(
					'POKEMON5E.Example.Missing',
					dictionary
				)
			).toBe('POKEMON5E.Example.Missing');
			expect(
				resolveCompendiumTranslation(
					'POKEMON5E.Example.Invalid',
					dictionary
				)
			).toBe('POKEMON5E.Example.Invalid');
			expect(resolveCompendiumTranslation('plain text', dictionary)).toBe(
				'plain text'
			);
			expect(
				resolveCompendiumTranslation('OTHER.Example.Name', dictionary)
			).toBe('OTHER.Example.Name');
			expect(resolveCompendiumTranslation(42, dictionary)).toBe(42);
		});
	});

	describe('test Actor result scope', () => {
		class FakeActorDocument {
			static documentName = 'Actor';
			static fromSource = vi.fn(
				(source, context) => new FakeActorDocument(source, context)
			);

			constructor(source, context) {
				this.source = source;
				this.context = context;
			}

			toObject() {
				return structuredClone(this.source);
			}
		}

		class FakeItemDocument {
			static documentName = 'Item';
		}

		it('translates only the approved Actor pack fields and leaves other data untouched', () => {
			const actor = new FakeActorDocument({
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name',
				system: {
					details: {
						biography: {
							public: 'POKEMON5E.Actor.Biography',
							private: 'Keep this private text'
						},
						level: 3
					},
					customField: 'Keep this system field'
				},
				flags: { pokemon5e: { i18n: { semanticId: 'actor-one' } } }
			});
			const indexRecord = {
				_id: 'actor-2',
				name: 'POKEMON5E.Actor.Name'
			};
			const dictionary = {
				'POKEMON5E.Actor.Name': 'Translated actor',
				'POKEMON5E.Actor.Biography': 'Translated biography'
			};
			const result = transformTestActorDocuments(
				[actor, indexRecord],
				FakeActorDocument,
				{ pack: 'pokemon5e.i18n-test-actors' },
				dictionary
			);

			expect(result[0].toObject()).toMatchObject({
				_id: 'actor-1',
				name: 'Translated actor',
				system: {
					details: {
						biography: {
							public: 'Translated biography',
							private: 'Keep this private text'
						},
						level: 3
					},
					customField: 'Keep this system field'
				},
				flags: { pokemon5e: { i18n: { semanticId: 'actor-one' } } }
			});
			expect(result[1]).toBe(indexRecord);
			expect(actor.source.name).toBe('POKEMON5E.Actor.Name');
		});

		it('leaves other packs and document types unchanged', () => {
			const results = [
				new FakeActorDocument({ name: 'POKEMON5E.Actor.Name' })
			];
			const dictionary = { 'POKEMON5E.Actor.Name': 'Translated actor' };

			expect(
				transformTestActorDocuments(
					results,
					FakeActorDocument,
					{ pack: 'pokemon5e.i18n-test-items' },
					dictionary
				)
			).toBe(results);
			expect(
				transformTestActorDocuments(
					results,
					FakeItemDocument,
					{ pack: 'pokemon5e.i18n-test-actors' },
					dictionary
				)
			).toBe(results);
		});

		it('reconstructs translated Actors from detached data with pack context', () => {
			const source = {
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name',
				system: {
					details: {
						biography: {
							public: 'POKEMON5E.Actor.Biography',
							private: 'Keep this private text'
						}
					}
				},
				flags: { pokemon5e: { i18n: { semanticId: 'actor-one' } } },
				_stats: {
					compendiumSource: 'pokemon5e.i18n-test-actors.actor-1'
				},
				custom: { preserved: true }
			};
			const actor = new FakeActorDocument(source);
			const dictionary = {
				'POKEMON5E.Actor.Name': 'Translated actor',
				'POKEMON5E.Actor.Biography': 'Translated biography'
			};
			FakeActorDocument.fromSource.mockClear();

			const result = transformTestActorDocuments(
				[actor],
				FakeActorDocument,
				{ pack: 'pokemon5e.i18n-test-actors' },
				dictionary
			);

			expect(result[0]).toBeInstanceOf(FakeActorDocument);
			expect(result[0]).not.toBe(actor);
			expect(FakeActorDocument.fromSource).toHaveBeenCalledWith(
				expect.objectContaining({
					_id: 'actor-1',
					name: 'Translated actor',
					flags: source.flags,
					_stats: source._stats,
					custom: source.custom
				}),
				{ pack: 'pokemon5e.i18n-test-actors' }
			);
			expect(result[0].toObject().system.details.biography).toEqual({
				public: 'Translated biography',
				private: 'Keep this private text'
			});
			expect(actor.toObject()).toEqual(source);
		});
	});

	it('registers the init hook for wrapper installation', () => {
		const once = vi.fn();
		vi.stubGlobal('Hooks', { once });

		registerCompendiumI18nPrototype();

		expect(once).toHaveBeenCalledWith('init', expect.any(Function));
	});

	it('loads the exact Foundry regional dictionary during setup', async () => {
		vi.stubGlobal('game', {
			settings: {
				get: vi.fn((moduleId, key) =>
					key === 'compendiumKeys' ? false : 'foundry'
				)
			},
			i18n: { lang: 'pt-BR' }
		});
		const fetch = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({ 'POKEMON5E.Example': 'Exemplo' })
		});
		vi.stubGlobal('fetch', fetch);

		const callbacks = registerPrototypeHooks();
		await callbacks.get('setup')();

		expect(fetch).toHaveBeenCalledWith('modules/pokemon5e/lang/pt-BR.json');
	});

	it('preserves an explicitly selected regional data language', async () => {
		vi.stubGlobal('game', {
			settings: {
				get: vi.fn((moduleId, key) =>
					key === 'compendiumKeys' ? false : 'pt-BR'
				)
			},
			i18n: { lang: 'en' }
		});
		const fetch = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({})
		});
		vi.stubGlobal('fetch', fetch);

		const callbacks = registerPrototypeHooks();
		await callbacks.get('setup')();

		expect(fetch).toHaveBeenCalledWith('modules/pokemon5e/lang/pt-BR.json');
	});

	it('reports unavailable and invalid dictionaries without throwing during setup', async () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		vi.stubGlobal('game', {
			settings: {
				get: vi.fn((moduleId, key) =>
					key === 'compendiumKeys' ? false : 'es'
				)
			},
			i18n: { lang: 'en' }
		});
		const fetch = vi
			.fn()
			.mockResolvedValueOnce({ ok: false, status: 404 })
			.mockResolvedValueOnce({ ok: true, json: async () => [] });
		vi.stubGlobal('fetch', fetch);

		const callbacks = registerPrototypeHooks();
		await callbacks.get('setup')();
		await callbacks.get('setup')();

		expect(fetch).toHaveBeenNthCalledWith(
			1,
			'modules/pokemon5e/lang/es.json'
		);
		expect(fetch).toHaveBeenNthCalledWith(
			2,
			'modules/pokemon5e/lang/es.json'
		);
		expect(error).toHaveBeenCalledTimes(2);
	});

	it('does not consult the data language or load a dictionary when keys are enabled', async () => {
		const settingsGet = vi.fn((moduleId, key) => {
			if (key === 'compendiumKeys') return true;
			throw new Error(`Unexpected setting read: ${key}`);
		});
		vi.stubGlobal('game', {
			settings: { get: settingsGet },
			i18n: { lang: 'en' }
		});
		const fetch = vi.fn();
		vi.stubGlobal('fetch', fetch);

		const callbacks = registerPrototypeHooks();
		await callbacks.get('setup')();

		expect(settingsGet).toHaveBeenCalledWith('pokemon5e', 'compendiumKeys');
		expect(fetch).not.toHaveBeenCalled();
	});

	describe('backend read wrapper behavior', () => {
		class FakeActorDocument {
			static documentName = 'Actor';
			static fromSource = vi.fn(
				(source, context) => new FakeActorDocument(source, context)
			);

			constructor(source, context) {
				this.source = source;
				this.context = context;
			}

			toObject() {
				return structuredClone(this.source);
			}
		}

		it('translates successful asynchronous reads and preserves the original call context', async () => {
			const actor = new FakeActorDocument({
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name',
				system: {
					details: {
						biography: { public: 'POKEMON5E.Actor.Biography' }
					}
				}
			});
			const indexRecord = {
				_id: 'actor-2',
				name: 'POKEMON5E.Actor.Name'
			};
			const sourcePromise = Promise.resolve([actor, indexRecord]);
			let originalCall;
			const backend = {
				_getDocuments: function (...args) {
					originalCall = { receiver: this, args };
					return sourcePromise;
				}
			};
			vi.stubGlobal('CONFIG', { DatabaseBackend: backend });
			const callbacks = registerPrototypeHooks();
			callbacks.get('init')();
			await prepareEnglishPrototype(callbacks);

			const operation = { pack: 'pokemon5e.i18n-test-actors' };
			const user = { id: 'user-1' };
			const resultPromise = backend._getDocuments(
				FakeActorDocument,
				operation,
				user
			);
			const result = await resultPromise;

			expect(resultPromise).toBeInstanceOf(Promise);
			expect(resultPromise).not.toBe(sourcePromise);
			expect(originalCall).toEqual({
				receiver: backend,
				args: [FakeActorDocument, operation, user]
			});
			expect(result[0]).toBeInstanceOf(FakeActorDocument);
			expect(result[0].toObject().name).toBe('Translated actor');
			expect(result[1]).toBe(indexRecord);
		});

		it('translates the test Actor name in plain index results without changing metadata', async () => {
			const indexRecord = {
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name',
				img: 'actors/test-actor.webp',
				type: 'test'
			};
			const backend = {
				_getDocuments: () => Promise.resolve([indexRecord])
			};
			vi.stubGlobal('CONFIG', { DatabaseBackend: backend });
			const callbacks = registerPrototypeHooks();
			callbacks.get('init')();
			await prepareEnglishPrototype(callbacks);

			const [translatedIndexRecord] = await backend._getDocuments(
				FakeActorDocument,
				{ pack: 'pokemon5e.i18n-test-actors', index: true },
				{ id: 'user-1' }
			);

			expect(translatedIndexRecord).toEqual({
				...indexRecord,
				name: 'Translated actor'
			});
			expect(translatedIndexRecord).not.toBe(indexRecord);
			expect(indexRecord.name).toBe('POKEMON5E.Actor.Name');
		});

		it('returns translated native index entries for the test Actor pack', async () => {
			class FakeIndexCollection {
				constructor(entries) {
					this.entries = new Map(entries);
				}

				get contents() {
					return [...this.entries.values()];
				}

				get(id) {
					return this.entries.get(id);
				}

				set(id, entry) {
					this.entries.set(id, entry);
					return this;
				}
			}

			const originalGetIndex = vi.fn(function () {
				return Promise.resolve(this.index);
			});
			class FakeCompendiumCollection {
				constructor(collection, index) {
					this.collection = collection;
					this.documentName = 'Actor';
					this.indexed = false;
					this.index = index;
				}

				getIndex(...args) {
					return originalGetIndex.apply(this, args);
				}
			}

			const indexRecord = {
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name',
				img: 'actors/test-actor.webp',
				type: 'test'
			};
			const index = new FakeIndexCollection([['actor-1', indexRecord]]);
			const collection = new FakeCompendiumCollection(
				'pokemon5e.i18n-test-actors',
				index
			);
			const otherPackRecord = {
				_id: 'other-actor',
				name: 'POKEMON5E.Actor.Name'
			};
			const otherPackIndex = new FakeIndexCollection([
				['other-actor', otherPackRecord]
			]);
			const otherPack = new FakeCompendiumCollection(
				'pokemon5e.other-actors',
				otherPackIndex
			);
			vi.stubGlobal('CONFIG', {
				DatabaseBackend: { _getDocuments: vi.fn(() => []) }
			});
			const callbacks = registerPrototypeHooks();
			vi.stubGlobal('foundry', {
				Game: StubGame,
				documents: {
					collections: {
						CompendiumCollection: FakeCompendiumCollection
					}
				}
			});
			callbacks.get('init')();
			await prepareEnglishPrototype(callbacks);
			const info = vi.spyOn(console, 'info').mockImplementation(() => {});
			vi.stubGlobal('game', {
				settings: {
					get: vi.fn((moduleId, key) => key === 'debugMode')
				}
			});

			const result = await collection.getIndex({ fields: ['name'] });

			expect(result).toBe(index);
			expect(originalGetIndex).toHaveBeenCalledWith({ fields: ['name'] });
			expect(originalGetIndex.mock.contexts[0]).toBe(collection);
			expect(info).toHaveBeenCalledWith(
				'pokemon5e | First test Actor getIndex call',
				{
					pack: 'pokemon5e.i18n-test-actors',
					options: { fields: ['name'] },
					indexed: false,
					dictionaryPrepared: true,
					compendiumKeysEnabled: false
				}
			);
			await otherPack.getIndex();
			expect(otherPackIndex.get('other-actor')).toBe(otherPackRecord);
			expect(index.get('actor-1')).toEqual({
				...indexRecord,
				name: 'Translated actor'
			});
			expect(indexRecord.name).toBe('POKEMON5E.Actor.Name');
		});

		it('keeps native index keys when compendium keys are enabled', async () => {
			class FakeCompendiumCollection {
				getIndex() {
					return Promise.resolve(this.index);
				}
			}

			const indexRecord = {
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name'
			};
			const index = {
				contents: [indexRecord],
				set: vi.fn()
			};
			const collection = Object.assign(new FakeCompendiumCollection(), {
				collection: 'pokemon5e.i18n-test-actors',
				documentName: 'Actor',
				index
			});
			const callbacks = registerPrototypeHooks();
			vi.stubGlobal('foundry', {
				Game: StubGame,
				documents: {
					collections: {
						CompendiumCollection: FakeCompendiumCollection
					}
				}
			});
			vi.stubGlobal('game', {
				settings: {
					get: vi.fn((moduleId, key) => {
						if (key === 'compendiumKeys') return true;
						if (key === 'debugMode') return false;
						throw new Error(`Unexpected setting read: ${key}`);
					})
				},
				i18n: { lang: 'en' }
			});
			vi.stubGlobal('fetch', vi.fn());
			vi.stubGlobal('CONFIG', {
				DatabaseBackend: { _getDocuments: vi.fn(() => []) }
			});
			callbacks.get('init')();
			await callbacks.get('setup')();

			await collection.getIndex();

			expect(indexRecord.name).toBe('POKEMON5E.Actor.Name');
			expect(index.set).not.toHaveBeenCalled();
			expect(fetch).not.toHaveBeenCalled();
		});

		it('keeps literal index keys when compendium keys are enabled', async () => {
			const indexRecord = {
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name'
			};
			const backend = {
				_getDocuments: () => Promise.resolve([indexRecord])
			};
			const settingsGet = vi.fn((moduleId, key) => {
				if (key === 'debugMode') return false;
				if (key === 'compendiumKeys') return true;
				throw new Error(`Unexpected setting read: ${key}`);
			});
			const fetch = vi.fn();
			vi.stubGlobal('CONFIG', { DatabaseBackend: backend });
			vi.stubGlobal('game', {
				settings: { get: settingsGet },
				i18n: { lang: 'en' }
			});
			vi.stubGlobal('fetch', fetch);
			const callbacks = registerPrototypeHooks();
			callbacks.get('init')();
			await callbacks.get('setup')();

			const [result] = await backend._getDocuments(
				FakeActorDocument,
				{ pack: 'pokemon5e.i18n-test-actors', index: true },
				{ id: 'user-1' }
			);

			expect(result).toBe(indexRecord);
			expect(result.name).toBe('POKEMON5E.Actor.Name');
			expect(settingsGet).toHaveBeenCalledWith(
				'pokemon5e',
				'compendiumKeys'
			);
			expect(settingsGet).not.toHaveBeenCalledWith(
				'pokemon5e',
				'dataLanguage'
			);
			expect(fetch).not.toHaveBeenCalled();
		});

		it('keeps index keys visible when the selected dictionary has no matching entry', async () => {
			const indexRecord = {
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name'
			};
			const backend = {
				_getDocuments: () => Promise.resolve([indexRecord])
			};
			vi.stubGlobal('CONFIG', { DatabaseBackend: backend });
			vi.stubGlobal('game', {
				settings: {
					get: vi.fn((moduleId, key) =>
						key === 'compendiumKeys' ? false : 'en'
					)
				},
				i18n: { lang: 'en' }
			});
			vi.stubGlobal(
				'fetch',
				vi.fn().mockResolvedValue({
					ok: true,
					json: async () => ({})
				})
			);
			const callbacks = registerPrototypeHooks();
			callbacks.get('init')();
			await callbacks.get('setup')();

			const [result] = await backend._getDocuments(
				FakeActorDocument,
				{ pack: 'pokemon5e.i18n-test-actors', index: true },
				{ id: 'user-1' }
			);

			expect(result).toBe(indexRecord);
			expect(result.name).toBe('POKEMON5E.Actor.Name');
		});

		it('leaves plain index results from other packs unchanged', async () => {
			const indexRecord = {
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name'
			};
			const backend = {
				_getDocuments: () => Promise.resolve([indexRecord])
			};
			vi.stubGlobal('CONFIG', { DatabaseBackend: backend });
			const callbacks = registerPrototypeHooks();
			callbacks.get('init')();
			await prepareEnglishPrototype(callbacks);

			const [result] = await backend._getDocuments(
				FakeActorDocument,
				{ pack: 'pokemon5e.other-actors', index: true },
				{ id: 'user-1' }
			);

			expect(result).toBe(indexRecord);
			expect(result.name).toBe('POKEMON5E.Actor.Name');
		});

		it('reports dictionary readiness on the first test Actor index request', async () => {
			const indexRecord = {
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name'
			};
			const backend = {
				_getDocuments: () => Promise.resolve([indexRecord])
			};
			const info = vi.spyOn(console, 'info').mockImplementation(() => {});
			vi.spyOn(console, 'error').mockImplementation(() => {});
			vi.stubGlobal('CONFIG', { DatabaseBackend: backend });
			vi.stubGlobal('game', {
				settings: {
					get: vi.fn((moduleId, key) =>
						key === 'debugMode'
							? true
							: key === 'compendiumKeys'
								? false
								: 'en'
					)
				},
				i18n: { lang: 'en' }
			});
			vi.stubGlobal(
				'fetch',
				vi
					.fn()
					.mockResolvedValueOnce({ ok: false, status: 404 })
					.mockResolvedValueOnce({
						ok: true,
						json: async () => ({
							'POKEMON5E.Actor.Name': 'Translated actor'
						})
					})
			);
			const callbacks = registerPrototypeHooks();
			callbacks.get('init')();
			await callbacks.get('setup')();

			await backend._getDocuments(
				FakeActorDocument,
				{
					pack: 'pokemon5e.i18n-test-actors',
					options: { index: true }
				},
				{ id: 'user-1' }
			);
			await callbacks.get('setup')();
			await backend._getDocuments(
				FakeActorDocument,
				{
					pack: 'pokemon5e.i18n-test-actors',
					options: { index: true }
				},
				{ id: 'user-1' }
			);

			expect(info).toHaveBeenCalledTimes(2);
			expect(info).toHaveBeenCalledWith(
				'pokemon5e | First test Actor backend read',
				{
					pack: 'pokemon5e.i18n-test-actors',
					documentName: 'Actor',
					index: null,
					optionsIndex: true,
					indexFields: null,
					optionsIndexFields: null,
					operationKeys: ['pack', 'options'],
					packIndexed: null,
					dictionaryPrepared: false,
					compendiumKeysEnabled: false
				}
			);
			expect(info).toHaveBeenCalledWith(
				'pokemon5e | First test Actor index request',
				{
					pack: 'pokemon5e.i18n-test-actors',
					dictionaryPrepared: false,
					compendiumKeysEnabled: false
				}
			);
		});

		it('reports whether the test pack was already indexed on its first backend read', async () => {
			const backend = {
				_getDocuments: () => Promise.resolve([])
			};
			const info = vi.spyOn(console, 'info').mockImplementation(() => {});
			const settingsGet = vi.fn((moduleId, key) =>
				key === 'debugMode'
					? true
					: key === 'compendiumKeys'
						? false
						: 'en'
			);
			vi.stubGlobal('CONFIG', { DatabaseBackend: backend });
			vi.stubGlobal('game', {
				settings: { get: settingsGet },
				i18n: { lang: 'en' },
				packs: {
					get: vi.fn(() => ({ indexed: true }))
				}
			});
			vi.stubGlobal(
				'fetch',
				vi.fn().mockResolvedValue({
					ok: true,
					json: async () => ({})
				})
			);
			const callbacks = registerPrototypeHooks();
			callbacks.get('init')();
			await callbacks.get('setup')();

			await backend._getDocuments(
				FakeActorDocument,
				{
					pack: 'pokemon5e.i18n-test-actors',
					index: false,
					indexFields: ['name']
				},
				{ id: 'user-1' }
			);

			expect(info).toHaveBeenCalledWith(
				'pokemon5e | First test Actor backend read',
				{
					pack: 'pokemon5e.i18n-test-actors',
					documentName: 'Actor',
					index: false,
					optionsIndex: null,
					indexFields: ['name'],
					optionsIndexFields: null,
					operationKeys: ['pack', 'index', 'indexFields'],
					packIndexed: true,
					dictionaryPrepared: true,
					compendiumKeysEnabled: false
				}
			);
		});

		it('propagates the original backend rejection unchanged', async () => {
			const backendError = new Error('Backend read failed');
			const backend = {
				_getDocuments: () => Promise.reject(backendError)
			};
			vi.stubGlobal('CONFIG', { DatabaseBackend: backend });
			const callbacks = registerPrototypeHooks();
			callbacks.get('init')();
			await prepareEnglishPrototype(callbacks);

			await expect(
				backend._getDocuments(
					FakeActorDocument,
					{ pack: 'pokemon5e.i18n-test-actors' },
					{ id: 'user-1' }
				)
			).rejects.toBe(backendError);
		});

		it('reports an incompatible backend target without replacing it', () => {
			const error = vi
				.spyOn(console, 'error')
				.mockImplementation(() => {});
			const originalMethod = 'not a function';
			const backend = { _getDocuments: originalMethod };
			vi.stubGlobal('CONFIG', { DatabaseBackend: backend });
			const callbacks = registerPrototypeHooks();

			expect(() => callbacks.get('init')()).not.toThrow();
			expect(backend._getDocuments).toBe(originalMethod);
			expect(error).toHaveBeenCalled();
		});
	});

	describe('selected data-language dictionaries', () => {
		it.each([
			['en', 'es', 'en', 'Voltwhisk'],
			['es', 'en', 'es', 'Chisporrostro'],
			['pt-BR', 'en', 'pt-BR', 'Faíscabigode'],
			['foundry', 'pt-BR', 'pt-BR', 'Faíscabigode']
		])(
			'uses %s data for interface locale %s',
			async (
				dataLanguage,
				interfaceLanguage,
				loadedLanguage,
				expectedName
			) => {
				const dictionary = readDictionary(loadedLanguage);
				const actor = new LocaleActorDocument({
					_id: 'i18nTestActor001',
					name: 'POKEMON5E.I18nTest.Actors.Actor01.Name',
					system: {
						details: {
							biography: {
								public: 'POKEMON5E.I18nTest.Actors.Actor01.Biography.Public'
							}
						}
					}
				});
				const backend = {
					_getDocuments: () => Promise.resolve([actor])
				};
				const i18n = { lang: interfaceLanguage };
				vi.stubGlobal('CONFIG', { DatabaseBackend: backend });
				vi.stubGlobal('game', {
					settings: {
						get: vi.fn((moduleId, key) =>
							key === 'compendiumKeys' ? false : dataLanguage
						)
					},
					i18n
				});
				const fetch = vi.fn().mockResolvedValue({
					ok: true,
					json: async () => dictionary
				});
				vi.stubGlobal('fetch', fetch);
				const callbacks = registerPrototypeHooks();
				callbacks.get('init')();
				await callbacks.get('setup')();

				const [translatedActor] = await backend._getDocuments(
					LocaleActorDocument,
					{ pack: 'pokemon5e.i18n-test-actors' },
					{ id: 'user-1' }
				);

				expect(fetch).toHaveBeenCalledWith(
					`modules/pokemon5e/lang/${loadedLanguage}.json`
				);
				expect(translatedActor.toObject().name).toBe(expectedName);
				expect(i18n.lang).toBe(interfaceLanguage);
			}
		);

		it('keeps literal keys when the selected dictionary is incomplete', async () => {
			const actor = new LocaleActorDocument({
				_id: 'i18nTestActor001',
				name: 'POKEMON5E.I18nTest.Actors.Actor01.Name',
				system: {
					details: {
						biography: {
							public: 'POKEMON5E.I18nTest.Actors.Actor01.Biography.Public'
						}
					}
				}
			});
			const backend = {
				_getDocuments: () => Promise.resolve([actor])
			};
			vi.stubGlobal('CONFIG', { DatabaseBackend: backend });
			vi.stubGlobal('game', {
				settings: {
					get: vi.fn((moduleId, key) =>
						key === 'compendiumKeys' ? false : 'en'
					)
				},
				i18n: { lang: 'es' }
			});
			vi.stubGlobal(
				'fetch',
				vi.fn().mockResolvedValue({
					ok: true,
					json: async () => ({})
				})
			);
			const callbacks = registerPrototypeHooks();
			callbacks.get('init')();
			await callbacks.get('setup')();

			const [translatedActor] = await backend._getDocuments(
				LocaleActorDocument,
				{ pack: 'pokemon5e.i18n-test-actors' },
				{ id: 'user-1' }
			);

			expect(translatedActor.toObject().name).toBe(
				'POKEMON5E.I18nTest.Actors.Actor01.Name'
			);
			expect(
				translatedActor.toObject().system.details.biography.public
			).toBe('POKEMON5E.I18nTest.Actors.Actor01.Biography.Public');
		});
	});

	describe('Route A startup integration', () => {
		function installRouteAPrototype({
			setupGame,
			packs = [],
			settingsGet,
			fetchImplementation
		} = {}) {
			const callbacks = new Map();
			class FakeGame {
				constructor() {
					this.data = { packs };
				}

				async setupGame(...args) {
					return { receiver: this, args };
				}
			}
			if (typeof setupGame === 'function') {
				FakeGame.prototype.setupGame = setupGame;
			}
			const getSetting =
				settingsGet ??
				vi.fn((moduleId, key) =>
					key === 'compendiumKeys' ? false : 'en'
				);
			vi.stubGlobal('Hooks', {
				once: vi.fn((hook, callback) => callbacks.set(hook, callback))
			});
			vi.stubGlobal('game', {
				settings: { get: getSetting },
				i18n: { lang: 'en' }
			});
			vi.stubGlobal(
				'fetch',
				fetchImplementation ??
					vi.fn().mockResolvedValue({
						ok: true,
						json: async () => ({
							'POKEMON5E.Actor.Name': 'Translated actor'
						})
					})
			);
			vi.stubGlobal('CONFIG', {
				DatabaseBackend: { _getDocuments: vi.fn(() => []) }
			});
			vi.stubGlobal('foundry', {
				Game: FakeGame,
				documents: {
					collections: {
						CompendiumCollection: class {
							getIndex() {
								return Promise.resolve(this.index);
							}
						}
					}
				}
			});

			registerCompendiumI18nPrototype();
			callbacks.get('init')();
			return { FakeGame, callbacks };
		}

		it('translates only the test Actor pack from this package', async () => {
			const otherPackageEntry = {
				_id: 'other-package-1',
				name: 'POKEMON5E.Actor.Name'
			};
			const testEntry = {
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name'
			};
			const otherPackEntry = {
				_id: 'other-pack-1',
				name: 'POKEMON5E.Actor.Name'
			};
			const { FakeGame } = installRouteAPrototype({
				packs: [
					{
						name: 'i18n-test-actors',
						packageName: 'other-module',
						type: 'Actor',
						index: [otherPackageEntry]
					},
					{
						id: 'pokemon5e.i18n-test-actors',
						name: 'i18n-test-actors',
						packageName: 'pokemon5e',
						type: 'Actor',
						index: [testEntry]
					},
					{
						id: 'pokemon5e.other-actors',
						name: 'other-actors',
						packageName: 'pokemon5e',
						type: 'Actor',
						index: [otherPackEntry]
					}
				]
			});

			const gameInstance = new FakeGame();
			await gameInstance.setupGame();

			expect(gameInstance.data.packs[0].index[0].name).toBe(
				'POKEMON5E.Actor.Name'
			);
			expect(gameInstance.data.packs[1].index[0]).toEqual({
				...testEntry,
				name: 'Translated actor'
			});
			expect(gameInstance.data.packs[2].index[0]).toBe(otherPackEntry);
		});

		it('installs the setupGame wrapper once across duplicate registrations', async () => {
			const initCallbacks = [];
			const calls = [];
			const testEntry = {
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name'
			};
			class FakeGame {
				constructor() {
					this.data = {
						packs: [
							{
								id: 'pokemon5e.i18n-test-actors',
								index: [testEntry]
							}
						]
					};
				}

				setupGame(...args) {
					calls.push({ receiver: this, args });
					return Promise.resolve({ ok: true });
				}
			}
			const originalSetupGame = FakeGame.prototype.setupGame;
			vi.stubGlobal('Hooks', {
				once: vi.fn((hook, callback) => {
					if (hook === 'init') initCallbacks.push(callback);
				})
			});
			vi.stubGlobal('game', {
				settings: {
					get: vi.fn((moduleId, key) =>
						key === 'compendiumKeys' ? false : 'en'
					)
				},
				i18n: { lang: 'en' }
			});
			vi.stubGlobal(
				'fetch',
				vi.fn().mockResolvedValue({
					ok: true,
					json: async () => ({
						'POKEMON5E.Actor.Name': 'Translated actor'
					})
				})
			);
			vi.stubGlobal('CONFIG', {
				DatabaseBackend: { _getDocuments: vi.fn(() => []) }
			});
			vi.stubGlobal('foundry', {
				Game: FakeGame,
				documents: {
					collections: {
						CompendiumCollection: class {
							getIndex() {
								return Promise.resolve(this.index);
							}
						}
					}
				}
			});

			registerCompendiumI18nPrototype();
			registerCompendiumI18nPrototype();
			initCallbacks.forEach((callback) => callback());
			const installedWrapper = FakeGame.prototype.setupGame;
			const gameInstance = new FakeGame();
			const result = await gameInstance.setupGame('arg-1', 2);

			expect(installedWrapper).not.toBe(originalSetupGame);
			expect(FakeGame.prototype.setupGame).toBe(installedWrapper);
			expect(calls).toEqual([
				{ receiver: gameInstance, args: ['arg-1', 2] }
			]);
			expect(result).toEqual({ ok: true });
		});

		it('propagates the original setupGame rejection unchanged', async () => {
			const setupError = new Error('setupGame failed');
			const originalSetupGame = vi.fn(() => Promise.reject(setupError));
			const { FakeGame } = installRouteAPrototype({
				setupGame: originalSetupGame,
				packs: [
					{
						id: 'pokemon5e.i18n-test-actors',
						index: [
							{
								_id: 'actor-1',
								name: 'POKEMON5E.Actor.Name'
							}
						]
					}
				]
			});
			const gameInstance = new FakeGame();

			await expect(gameInstance.setupGame()).rejects.toBe(setupError);
			expect(originalSetupGame).toHaveBeenCalledTimes(1);
		});

		it('reports dictionary failures and still runs the original setupGame with keys visible', async () => {
			const error = vi
				.spyOn(console, 'error')
				.mockImplementation(() => {});
			const testEntry = {
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name'
			};
			let indexObservedByOriginal = null;
			const originalSetupGame = vi.fn(function () {
				indexObservedByOriginal = this.data.packs[0].index;
				return Promise.resolve('setup-complete');
			});
			const { FakeGame } = installRouteAPrototype({
				setupGame: originalSetupGame,
				packs: [
					{
						id: 'pokemon5e.i18n-test-actors',
						index: [testEntry]
					}
				],
				fetchImplementation: vi.fn().mockResolvedValue({
					ok: false,
					status: 404
				})
			});
			const gameInstance = new FakeGame();

			await expect(gameInstance.setupGame()).resolves.toBe(
				'setup-complete'
			);
			expect(originalSetupGame).toHaveBeenCalledTimes(1);
			expect(indexObservedByOriginal[0]).toBe(testEntry);
			expect(indexObservedByOriginal[0].name).toBe(
				'POKEMON5E.Actor.Name'
			);
			expect(error).toHaveBeenCalledWith(
				'pokemon5e | Compendium i18n prototype could not load the "en" dictionary.',
				expect.anything()
			);
		});

		it('reports incompatible bootstrap metadata and still runs the original setupGame', async () => {
			const error = vi
				.spyOn(console, 'error')
				.mockImplementation(() => {});
			const originalSetupGame = vi.fn(() =>
				Promise.resolve('setup-complete')
			);
			const pack = {
				id: 'pokemon5e.i18n-test-actors',
				name: 'i18n-test-actors'
			};
			const { FakeGame } = installRouteAPrototype({
				setupGame: originalSetupGame,
				packs: [pack]
			});
			const gameInstance = new FakeGame();

			await expect(gameInstance.setupGame()).resolves.toBe(
				'setup-complete'
			);
			expect(originalSetupGame).toHaveBeenCalledTimes(1);
			expect(pack.index).toBeUndefined();
			expect(error).toHaveBeenCalledWith(
				'pokemon5e | Route A startup found no index array on the test Actor pack bootstrap metadata.'
			);
		});

		it('does not prepare the dictionary again in the setup hook after the startup wrapper', async () => {
			const fetch = vi.fn().mockResolvedValue({
				ok: true,
				json: async () => ({
					'POKEMON5E.Actor.Name': 'Translated actor'
				})
			});
			const { FakeGame, callbacks } = installRouteAPrototype({
				packs: [
					{
						id: 'pokemon5e.i18n-test-actors',
						index: [
							{
								_id: 'actor-1',
								name: 'POKEMON5E.Actor.Name'
							}
						]
					}
				],
				fetchImplementation: fetch
			});
			const gameInstance = new FakeGame();

			await gameInstance.setupGame();
			await callbacks.get('setup')();

			expect(fetch).toHaveBeenCalledTimes(1);
		});

		it('keeps bootstrap index keys visible and skips dictionary loading when keys are enabled', async () => {
			const testEntry = {
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name'
			};
			const fetch = vi.fn();
			const settingsGet = vi.fn((moduleId, key) => {
				if (key === 'compendiumKeys') return true;
				throw new Error(`Unexpected setting read: ${key}`);
			});
			const { FakeGame } = installRouteAPrototype({
				packs: [
					{
						id: 'pokemon5e.i18n-test-actors',
						index: [testEntry]
					}
				],
				settingsGet,
				fetchImplementation: fetch
			});
			const gameInstance = new FakeGame();

			await gameInstance.setupGame();

			expect(fetch).not.toHaveBeenCalled();
			expect(gameInstance.data.packs[0].index[0]).toBe(testEntry);
			expect(gameInstance.data.packs[0].index[0].name).toBe(
				'POKEMON5E.Actor.Name'
			);
		});

		it('reports an unavailable setupGame target without replacing it', () => {
			const error = vi
				.spyOn(console, 'error')
				.mockImplementation(() => {});
			class FakeGame {}
			FakeGame.prototype.setupGame = 'not a function';
			const originalSetupGame = FakeGame.prototype.setupGame;
			const callbacks = new Map();
			vi.stubGlobal('Hooks', {
				once: vi.fn((hook, callback) => callbacks.set(hook, callback))
			});
			vi.stubGlobal('CONFIG', {
				DatabaseBackend: { _getDocuments: vi.fn(() => []) }
			});
			vi.stubGlobal('foundry', {
				Game: FakeGame,
				documents: {
					collections: {
						CompendiumCollection: class {
							getIndex() {
								return Promise.resolve(this.index);
							}
						}
					}
				}
			});

			expect(() => {
				registerCompendiumI18nPrototype();
				callbacks.get('init')();
			}).not.toThrow();
			expect(FakeGame.prototype.setupGame).toBe(originalSetupGame);
			expect(error).toHaveBeenCalledWith(
				'pokemon5e | Route A startup could not find documented Game.prototype.setupGame.'
			);
		});

		it('awaits dictionary preparation and translates bootstrap index metadata before original setupGame', async () => {
			const originalEntry = {
				_id: 'actor-1',
				name: 'POKEMON5E.Actor.Name',
				type: 'test',
				img: 'actors/test-actor.webp',
				folder: null,
				sort: 1
			};
			const otherPackEntry = {
				_id: 'other-1',
				name: 'POKEMON5E.Actor.Name'
			};
			const calls = [];
			let resolveFetch;
			const fetchPromise = new Promise((resolve) => {
				resolveFetch = resolve;
			});
			const fetch = vi.fn(() => fetchPromise);
			const settingsGet = vi.fn((moduleId, key) =>
				key === 'compendiumKeys' ? false : 'en'
			);
			const setupResult = { ready: true };

			class FakeGame {
				constructor() {
					this.data = {
						packs: [
							{
								id: 'pokemon5e.i18n-test-actors',
								name: 'i18n-test-actors',
								type: 'Actor',
								index: [originalEntry]
							},
							{
								id: 'pokemon5e.other-actors',
								name: 'other-actors',
								type: 'Actor',
								index: [otherPackEntry]
							}
						]
					};
				}

				async setupGame(...args) {
					calls.push({
						receiver: this,
						args,
						indexAtCall: this.data.packs[0].index
					});
					return setupResult;
				}
			}

			const callbacks = new Map();
			const gameInstance = new FakeGame();
			vi.stubGlobal('Hooks', {
				once: vi.fn((hook, callback) => callbacks.set(hook, callback))
			});
			vi.stubGlobal('game', {
				settings: { get: settingsGet },
				i18n: { lang: 'en' }
			});
			vi.stubGlobal('fetch', fetch);
			vi.stubGlobal('CONFIG', {
				DatabaseBackend: { _getDocuments: vi.fn(() => []) }
			});
			vi.stubGlobal('foundry', {
				Game: FakeGame,
				documents: {
					collections: {
						CompendiumCollection: class {
							getIndex() {
								return Promise.resolve(this.index);
							}
						}
					}
				}
			});

			registerCompendiumI18nPrototype();
			callbacks.get('init')();
			const setupPromise = gameInstance.setupGame('arg-1', 2);

			expect(fetch).toHaveBeenCalledWith(
				'modules/pokemon5e/lang/en.json'
			);
			expect(calls).toHaveLength(0);

			resolveFetch({
				ok: true,
				json: async () => ({
					'POKEMON5E.Actor.Name': 'Translated actor'
				})
			});

			await expect(setupPromise).resolves.toBe(setupResult);
			expect(calls).toHaveLength(1);
			expect(calls[0].receiver).toBe(gameInstance);
			expect(calls[0].args).toEqual(['arg-1', 2]);
			expect(calls[0].indexAtCall[0]).toEqual({
				...originalEntry,
				name: 'Translated actor'
			});
			expect(originalEntry.name).toBe('POKEMON5E.Actor.Name');
			expect(gameInstance.data.packs[1].index[0]).toBe(otherPackEntry);
			expect(otherPackEntry.name).toBe('POKEMON5E.Actor.Name');
		});
	});
});
