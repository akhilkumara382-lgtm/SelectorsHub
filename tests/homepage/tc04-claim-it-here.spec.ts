import { test, expect, type Page, type Response } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { HomePageLocators } from '../../locators/homepage.locators';

/**
 * TC04 — Claim It Here link opens course access page
 * Requirement: FR-01 | Type: Functional | Folder: Homepage
 * Preconditions: Homepage is open
 */
test.describe('Homepage', () => {
  test(
    'TC04 - Claim It Here link opens course access page',
    { tag: ['@smoke', '@homepage', '@FR-01'] },
    async ({ page, context }) => {
      const homePage = new HomePage(page);
      let homeUrl = '';

      await test.step('Precondition: Homepage is open', async () => {
        await homePage.goto();
        await expect(homePage.heroHeading).toBeVisible();
        homeUrl = page.url();
      });

      await test.step('Click "Claim It Here"', async () => {
        const link = homePage.claimItHereLink;
        await expect(link).toBeVisible();
        await link.scrollIntoViewIfNeeded();

        // Track main-frame navigation responses on any page of the context
        const navResponses: Response[] = [];
        context.on('response', (response) => {
          const request = response.request();
          if (request.isNavigationRequest() && request.frame().parentFrame() === null) {
            navResponses.push(response);
          }
        });

        const opensNewTab = (await link.getAttribute('target')) === '_blank';
        const newPagePromise = opensNewTab ? context.waitForEvent('page') : null;
        await link.click();

        let coursePage: Page;
        if (newPagePromise) {
          coursePage = await newPagePromise;
        } else {
          await page.waitForURL((url) => url.href !== homeUrl);
          coursePage = page;
        }
        await coursePage.waitForLoadState('domcontentloaded');

        // Course access page opened
        await expect(coursePage).not.toHaveURL(homeUrl);
        await expect(coursePage.locator('body')).toBeVisible();
        test.info().annotations.push({ type: 'course-access-url', description: coursePage.url() });

        // ...with no error
        const finalResponse = [...navResponses]
          .reverse()
          .find((r) => r.frame().page() === coursePage && r.url() === coursePage.url());
        if (finalResponse) {
          expect(
            finalResponse.status(),
            `Course access page responded with HTTP ${finalResponse.status()}`,
          ).toBeLessThan(400);
        }
        await expect(coursePage).not.toHaveTitle(HomePageLocators.errorPageTitle);
        await expect(coursePage.locator('body')).not.toContainText(HomePageLocators.errorPageText);
      });
    },
  );
});
