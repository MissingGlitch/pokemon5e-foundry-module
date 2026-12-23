// End-to-end checks for the Docsify documentation site under docs/.
// Each test verifies one behavior documented by the official Docsify v5 docs.
/* global navigator */

import { expect, test } from '@playwright/test';

/** Base URL where the Playwright webServer exposes the docs/ directory. */
const docsBaseURL = 'http://127.0.0.1:4173';

test.use({
	baseURL: docsBaseURL,
	viewport: { width: 1440, height: 900 },
	permissions: ['clipboard-read', 'clipboard-write']
});

test.describe('Docsify documentation site', () => {
	test('renders Markdown pages with index.md as the homepage', async ({
		page
	}) => {
		await page.goto('/');

		await expect(page.locator('.markdown-section h1')).toHaveText(
			'Pokémon 5e Module Documentation'
		);
		await expect(page.locator('.markdown-section h2')).toHaveText(
			'Documentation sections'
		);
		await expect(page.locator('.markdown-section')).toContainText(
			'Welcome to the documentation for the Pokémon 5e module'
		);
		await expect(page.locator('.markdown-section')).not.toContainText(
			'## Documentation sections'
		);
		await expect(page).toHaveTitle('Home - Pokémon 5e Module');
	});

	test('loads the sidebar with audience sections and working links', async ({
		page,
		request
	}) => {
		await page.goto('/');

		const sidebar = page.locator('.sidebar-nav');
		await expect(sidebar.locator('.group-title')).toHaveText([
			'For Users',
			'For Developers'
		]);
		await expect(sidebar.locator('a.page-link')).toHaveText([
			'Home',
			'Overview',
			'Compendium i18n prototype',
			'Overview',
			'Compendium i18n prototype'
		]);
		await expect(
			sidebar.locator('a[href="#/for-users/index"]')
		).toBeVisible();
		await expect(
			sidebar.locator('a[href="#/for-users/compendium-i18n-prototype"]')
		).toBeVisible();
		await expect(
			sidebar.locator('a[href="#/for-developers/index"]')
		).toBeVisible();
		await expect(
			sidebar.locator(
				'a[href="#/for-developers/compendium-i18n-prototype"]'
			)
		).toBeVisible();

		await sidebar.locator('a[href="#/for-users/index"]').click();
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'For Users'
		);
		await expect(page).toHaveURL(/#\/for-users\/index$/);
		await expect(sidebar.locator('li.active')).toContainText('Overview');

		await sidebar
			.locator('a[href="#/for-users/compendium-i18n-prototype"]')
			.click();
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'Compendium i18n prototype'
		);
		await expect(page).toHaveURL(
			/#\/for-users\/compendium-i18n-prototype$/
		);

		const sidebarResponse = await request.get('/_sidebar.md');
		expect(sidebarResponse.ok()).toBe(true);
		const noJekyllResponse = await request.get('/.nojekyll');
		expect(noJekyllResponse.ok()).toBe(true);
	});

	test('builds a table of contents from headings via subMaxLevel', async ({
		page
	}) => {
		await page.goto('/');

		const tocLink = page.locator(
			'.sidebar-nav .app-sub-sidebar a.section-link'
		);
		await expect(tocLink).toHaveText(['Documentation sections']);
		await expect(tocLink).toHaveAttribute(
			'href',
			'#/?id=documentation-sections'
		);

		await tocLink.click();
		await expect(page).toHaveURL(/id=documentation-sections$/);

		await page.goto('/#/for-developers/index');
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'For Developers'
		);
		await expect(
			page.locator('.sidebar-nav .app-sub-sidebar a.section-link')
		).toHaveText(['Previewing the documentation', 'Topics']);
	});

	test('searches documentation content with the search plugin', async ({
		page
	}) => {
		await page.goto('/');

		const searchInput = page.locator(
			'.sidebar .search input[type="search"]'
		);
		await expect(searchInput).toBeVisible();
		await expect(searchInput).toHaveAttribute(
			'placeholder',
			'Type to search'
		);

		await searchInput.fill('game masters');
		await expect(page.locator('.results-status')).toContainText('Found');

		const firstResult = page
			.locator('.results-panel .matching-post')
			.first();
		await expect(firstResult).toContainText('For Users');
		await expect(firstResult.locator('mark').first()).toHaveText(
			'game masters'
		);

		await firstResult.locator('a').click();
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'For Users'
		);
		await expect(page).toHaveURL(/#\/for-users\/index/);
	});

	test('adds copy-to-clipboard buttons to code blocks', async ({ page }) => {
		await page.goto('/#/for-developers/index');
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'For Developers'
		);
		await expect(page.locator('.markdown-section pre code')).toContainText(
			'pnpm run docs:serve'
		);

		const copyButton = page.locator('.docsify-copy-code-button');
		await expect(copyButton).toBeVisible();
		await expect(copyButton).toContainText('Copy to clipboard');

		await copyButton.click();
		await expect(copyButton).toHaveClass(/success/);
		const clipboardText = await page.evaluate(() =>
			navigator.clipboard.readText()
		);
		expect(clipboardText).toContain('pnpm run docs:serve');
	});

	test('zooms images with the zoom-image plugin', async ({ page }) => {
		await page.goto('/');

		const image = page.locator('.markdown-section img');
		await expect(image).toBeVisible();
		await expect(image).toHaveAttribute(
			'src',
			'/_media/audience-sections.svg'
		);
		await expect(image).toHaveClass(/medium-zoom-image/);

		await image.click();
		const overlay = page.locator('.medium-zoom-overlay');
		const openedImage = page.locator('.medium-zoom-image--opened');
		await expect(overlay).toBeVisible();
		await expect(openedImage).toBeVisible();

		await openedImage.click();
		await expect(overlay).toBeHidden();
		await expect(image).toBeVisible();
	});

	test('shows previous and next pagination links across sidebar chapters', async ({
		page
	}) => {
		await page.goto('/#/for-users/index');
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'For Users'
		);

		const previousLink = page.locator('.pagination-item--previous a');
		const nextLink = page.locator('.pagination-item--next a');
		await expect(previousLink).toHaveAttribute('href', '#/');
		await expect(previousLink).toContainText('PREVIOUS');
		await expect(previousLink).toContainText('Home');
		await expect(nextLink).toHaveAttribute(
			'href',
			'#/for-users/compendium-i18n-prototype'
		);
		await expect(nextLink).toContainText('NEXT');
		await expect(nextLink).toContainText('Compendium i18n prototype');

		await nextLink.click();
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'Compendium i18n prototype'
		);
		await expect(page).toHaveURL(
			/#\/for-users\/compendium-i18n-prototype$/
		);

		const previousOnUserTopicPage = page.locator(
			'.pagination-item--previous a'
		);
		const nextOnUserTopicPage = page.locator('.pagination-item--next a');
		await expect(previousOnUserTopicPage).toHaveAttribute(
			'href',
			'#/for-users/index'
		);
		await expect(previousOnUserTopicPage).toContainText('PREVIOUS');
		await expect(previousOnUserTopicPage).toContainText('Overview');
		await expect(nextOnUserTopicPage).toHaveAttribute(
			'href',
			'#/for-developers/index'
		);
		await expect(nextOnUserTopicPage).toContainText('NEXT');
		await expect(nextOnUserTopicPage).toContainText('Overview');

		await nextOnUserTopicPage.click();
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'For Developers'
		);
		await expect(page).toHaveURL(/#\/for-developers\/index$/);

		const previousOnDeveloperPage = page.locator(
			'.pagination-item--previous a'
		);
		await expect(previousOnDeveloperPage).toHaveAttribute(
			'href',
			'#/for-users/compendium-i18n-prototype'
		);
		await expect(previousOnDeveloperPage).toContainText('PREVIOUS');
		await expect(previousOnDeveloperPage).toContainText(
			'Compendium i18n prototype'
		);
	});

	test('resolves relative Markdown links from nested pages', async ({
		page
	}) => {
		await page.goto('/');
		await expect(
			page.locator('.markdown-section a', { hasText: 'For Users' })
		).toHaveAttribute('href', '#/for-users/index');

		await page.goto('/#/for-users/index');
		const developersLink = page.locator('.markdown-section a', {
			hasText: 'For Developers'
		});
		await expect(developersLink).toHaveAttribute(
			'href',
			'#/for-developers/index'
		);

		await developersLink.click();
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'For Developers'
		);
		await expect(page).toHaveURL(/#\/for-developers\/index$/);

		const usersLink = page.locator('.markdown-section a', {
			hasText: 'For Users'
		});
		await expect(usersLink).toHaveAttribute('href', '#/for-users/index');
		await usersLink.click();
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'For Users'
		);
		await expect(page).toHaveURL(/#\/for-users\/index$/);

		const userTopicLink = page.locator('.markdown-section ul a', {
			hasText: 'Compendium i18n prototype'
		});
		await expect(userTopicLink).toHaveAttribute(
			'href',
			'#/for-users/compendium-i18n-prototype'
		);
		await userTopicLink.click();
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'Compendium i18n prototype'
		);
		await expect(page).toHaveURL(
			/#\/for-users\/compendium-i18n-prototype$/
		);

		const counterpartLink = page.locator('.markdown-section a', {
			hasText: 'For developers'
		});
		await expect(counterpartLink).toHaveAttribute(
			'href',
			'#/for-developers/compendium-i18n-prototype'
		);
		await counterpartLink.click();
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'Compendium i18n prototype'
		);
		await expect(page).toHaveURL(
			/#\/for-developers\/compendium-i18n-prototype$/
		);
		await expect(
			page.locator('.markdown-section a', { hasText: 'For users' })
		).toHaveAttribute('href', '#/for-users/compendium-i18n-prototype');
	});
});
