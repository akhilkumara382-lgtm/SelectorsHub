import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { HomePageLocators } from '../../locators/homepage.locators';

/**
 * TC05 — Products menu lists tools
 * Requirement: FR-03 | Type: Functional | Folder: Navigation
 * Preconditions: Homepage is open
 */
test.describe('Navigation', () => {
  test(
    'TC05 - Products menu lists tools',
    { tag: ['@smoke', '@navigation', '@FR-03'] },
    async ({ page }) => {
      const homePage = new HomePage(page);

      await test.step('Precondition: Homepage is open', async () => {
        await homePage.goto();
        await expect(homePage.heroHeading).toBeVisible();
      });

      await test.step('Open the Products menu', async () => {
        await expect(homePage.productsMenu).toBeVisible();
        await homePage.openProductsMenu();

        // Dropdown is shown
        await expect(homePage.productsMenuItems.first()).toBeVisible();

        // ...with about 20 tools
        await expect
          .poll(async () => (await homePage.readProductsMenuItems()).length, {
            message: 'Number of tools listed in the Products dropdown',
          })
          .toBeGreaterThanOrEqual(HomePageLocators.productsMenuMinItems);
        const tools = await homePage.readProductsMenuItems();
        test.info().annotations.push({
          type: 'products-menu-tools',
          description: `${tools.length}: ${tools.join(' | ')}`,
        });
        expect(
          tools.length,
          `Products dropdown lists ${tools.length} tools: ${tools.join(', ')}`,
        ).toBeLessThanOrEqual(HomePageLocators.productsMenuMaxItems);

        // ...including SelectorsHub and TestCase Studio
        for (const tool of HomePageLocators.productsMenuExpectedTools) {
          expect(
            tools.some((t) => tool.test(t)),
            `Products dropdown should list a tool matching ${tool}; found: ${tools.join(', ')}`,
          ).toBe(true);
        }
      });
    },
  );
});
