import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { HomePageLocators } from '../../locators/homepage.locators';

/**
 * TC01 — Homepage loads with hero section
 * Requirement: FR-01 | Type: Functional | Folder: Homepage
 */
test.describe('Homepage', () => {
  test(
    'TC01 - Homepage loads with hero section',
    { tag: ['@smoke', '@homepage', '@FR-01'] },
    async ({ page }) => {
      const homePage = new HomePage(page);

      await test.step('Open https://selectorshub.com/', async () => {
        await homePage.goto();
        await expect(page).toHaveURL(/selectorshub\.com\/?/);
        await expect(homePage.heroHeading).toBeVisible();
        await expect(homePage.heroHeading).toContainText(HomePageLocators.heroHeadingText);
      });
    },
  );
});
