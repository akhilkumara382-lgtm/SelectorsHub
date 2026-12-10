import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { HomePageLocators } from '../../locators/homepage.locators';

/**
 * TC03 — Countdown end date is displayed
 * Requirement: FR-02 | Type: Functional | Folder: Homepage
 * Preconditions: Homepage is open
 * Note: if the countdown still shows "Ends in -" this test fails and a defect must be logged.
 */
test.describe('Homepage', () => {
  test(
    'TC03 - Countdown end date is displayed',
    { tag: ['@homepage', '@defect', '@FR-02'] },
    async ({ page }) => {
      const homePage = new HomePage(page);

      await test.step('Precondition: Homepage is open', async () => {
        await homePage.goto();
        await expect(homePage.heroHeading).toBeVisible();
      });

      await test.step('Read the countdown area', async () => {
        await expect(homePage.countdownEndsIn).toBeVisible();
        await homePage.countdownEndsIn.scrollIntoViewIfNeeded();

        // Give the page script a chance to fill in the end date
        let endsIn: string | null = null;
        await expect
          .poll(
            async () => {
              endsIn = await homePage.readCountdownEndsIn();
              return endsIn !== null && !HomePageLocators.countdownEndsInPlaceholder.test(endsIn);
            },
            {
              message: 'Countdown "Ends in" should show an end date, not the "-" placeholder',
              timeout: 10_000,
            },
          )
          .toBe(true)
          .catch((error) => {
            test.info().annotations.push({
              type: 'defect',
              description: `Countdown end date missing: page shows "Ends in ${endsIn ?? ''}"`,
            });
            throw error;
          });

        test.info().annotations.push({ type: 'countdown-ends-in', description: String(endsIn) });
        expect(endsIn, `"Ends in" value should be a date, got "${endsIn}"`).toMatch(
          HomePageLocators.dateLikePattern,
        );
      });
    },
  );
});
