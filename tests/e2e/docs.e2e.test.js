// End-to-end checks for the Docsify documentation site under docs/.
// Each test verifies one behavior documented by the official Docsify v5 docs.
/* global getComputedStyle, navigator */

import { expect, test } from '@playwright/test';

/** Base URL where the Playwright webServer exposes the docs/ directory. */
const docsBaseURL = 'http://127.0.0.1:4173';

/**
 * Reads computed category placement and corresponding label styles from a
 * pagination link.
 *
 * @param {import('@playwright/test').Locator} link - Pagination link to inspect.
 * @returns {Promise<{beforeContent: string, content: string, display: string, fontSize: number, color: string, opacity: string, labelFontSize: number | null, labelColor: string | null, labelOpacity: string | null}>} Computed pagination category details.
 */
async function paginationCategory(link) {
	return link.evaluate((element) => {
		const before = getComputedStyle(element, '::before');
		const after = getComputedStyle(element, '::after');
		const label = Array.from(element.querySelectorAll('*')).find((child) =>
			/^(PREVIOUS|NEXT)$/.test(child.textContent.trim())
		);
		const labelStyle = label ? getComputedStyle(label) : null;

		return {
			beforeContent: before.content,
			content: after.content,
			display: after.display,
			fontSize: Number.parseFloat(after.fontSize),
			color: after.color,
			opacity: after.opacity,
			labelFontSize: labelStyle
				? Number.parseFloat(labelStyle.fontSize)
				: null,
			labelColor: labelStyle ? labelStyle.color : null,
			labelOpacity: labelStyle ? labelStyle.opacity : null
		};
	});
}

/**
 * Asserts that a pagination link displays the expected audience category below
 * its title, one point smaller than the label and in the label's gray tone.
 *
 * @param {import('@playwright/test').Locator} link - Pagination link to inspect.
 * @param {string} expectedCategory - Expected destination audience label.
 * @returns {Promise<void>} Resolves when all category checks pass.
 */
async function expectPaginationCategory(link, expectedCategory) {
	const category = await paginationCategory(link);
	expect(category.beforeContent).toBe('none');
	expect(category.content).toBe(`"${expectedCategory}"`);
	expect(category.display).toBe('block');
	expect(category.labelFontSize).not.toBeNull();
	expect(category.labelColor).not.toBeNull();
	expect(category.labelOpacity).not.toBeNull();
	expect(
		Math.abs(category.fontSize - (category.labelFontSize - 4 / 3))
	).toBeLessThan(0.05);
	expect(category.color).toBe(category.labelColor);
	expect(category.opacity).toBe(category.labelOpacity);
}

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
		await expect(page).toHaveTitle('Pokémon 5e Module');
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

	test('applies chevron sidebar controls, underlined groups, and collapsible groups', async ({
		page
	}) => {
		await page.goto('/');
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'Pokémon 5e Module Documentation'
		);

		const body = page.locator('body');
		await expect(body).toHaveClass(/sidebar-toggle-chevron/);
		await expect(body).toHaveClass(/sidebar-chevron-left/);
		await expect(body).toHaveClass(/sidebar-group-underline/);

		const toggleSpanBorders = await page
			.locator('.sidebar-toggle-button span')
			.evaluateAll((spans) =>
				spans.map((span) => getComputedStyle(span).borderTopWidth)
			);
		expect(
			toggleSpanBorders.filter((width) => width === '3px')
		).toHaveLength(2);

		const pageLinkChevron = await page
			.locator('.sidebar-nav a.page-link')
			.first()
			.evaluate((element) => getComputedStyle(element).backgroundImage);
		expect(pageLinkChevron).toContain('linear-gradient');

		const usersGroup = page
			.locator('.sidebar-nav .group-title')
			.filter({ hasText: 'For Users' });
		const groupChrome = await usersGroup.evaluate((element) => {
			const style = getComputedStyle(element);
			return {
				backgroundImage: style.backgroundImage,
				borderBottomWidth: style.borderBottomWidth
			};
		});
		expect(groupChrome.backgroundImage).toContain('linear-gradient');
		expect(groupChrome.borderBottomWidth).not.toBe('0px');

		const usersTopic = page.locator(
			'.sidebar-nav a[href="#/for-users/compendium-i18n-prototype"]'
		);
		await expect(usersTopic).toBeVisible();

		await usersGroup.click();
		await expect(usersTopic).toBeHidden();

		await usersGroup.click();
		await expect(usersTopic).toBeVisible();
	});

	test('shows logo and GitHub corner while the sidebar title links home without a Home entry', async ({
		page
	}) => {
		await page.goto('/');
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'Pokémon 5e Module Documentation'
		);

		const logo = page.locator(
			'.sidebar img[src="https://github.com/user-attachments/assets/a0396fd5-6e85-4083-82c9-a127b16dfbba"]'
		);
		await expect(logo).toBeVisible();

		const corner = page.locator('a.github-corner');
		await expect(corner).toBeVisible();
		await expect(corner).toHaveAttribute(
			'href',
			/^https:\/\/github\.com\/MissingGlitch\/pokemon5e-foundry-module\/?$/
		);

		const sidebar = page.locator('.sidebar-nav');
		await expect(
			sidebar.locator('a.page-link', { hasText: /^Home$/ })
		).toHaveCount(0);

		await page.goto('/#/for-developers/index');
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'For Developers'
		);
		await page
			.getByRole('link', { name: 'Pokémon 5e Module', exact: true })
			.click();
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'Pokémon 5e Module Documentation'
		);
		await expect(page).toHaveURL(`${docsBaseURL}/#/`);
	});

	test('builds a table of contents from headings via subMaxLevel', async ({
		page
	}) => {
		await page.goto('/#/for-developers/index');
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'For Developers'
		);

		const tocLinks = page.locator(
			'.sidebar-nav .app-sub-sidebar a.section-link'
		);
		await expect(tocLinks).toHaveText([
			'Previewing the documentation',
			'Topics'
		]);
		await expect(tocLinks.first()).toHaveAttribute(
			'href',
			/#\/for-developers\/index\?id=previewing-the-documentation$/
		);

		await tocLinks.first().click();
		await expect(page).toHaveURL(/id=previewing-the-documentation$/);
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

	test('labels cross-chapter pagination with the destination audience', async ({
		page
	}) => {
		await page.goto('/#/for-users/index');
		await expect(page.locator('.markdown-section h1')).toHaveText(
			'For Users'
		);

		const firstNext = page.locator('.pagination-item--next a');
		await expect(page.locator('.pagination-item--previous a')).toHaveCount(
			0
		);
		await expect(firstNext).toHaveAttribute(
			'href',
			'#/for-users/compendium-i18n-prototype'
		);
		await expect(firstNext).toContainText('NEXT');
		await expect(firstNext).toContainText('Compendium i18n prototype');
		await expectPaginationCategory(firstNext, 'For Users');

		await firstNext.click();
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
		await expectPaginationCategory(previousOnUserTopicPage, 'For Users');
		await expect(nextOnUserTopicPage).toHaveAttribute(
			'href',
			'#/for-developers/index'
		);
		await expect(nextOnUserTopicPage).toContainText('NEXT');
		await expect(nextOnUserTopicPage).toContainText('Overview');
		await expectPaginationCategory(nextOnUserTopicPage, 'For Developers');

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
		await expectPaginationCategory(previousOnDeveloperPage, 'For Users');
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
