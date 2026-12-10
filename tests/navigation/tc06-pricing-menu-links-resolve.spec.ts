import {
  test,
  expect,
  type BrowserContext,
  type Locator,
  type Page,
  type Response,
} from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { HomePageLocators } from '../../locators/homepage.locators';

/**
 * TC06 — Pricing menu links resolve
 * Requirement: FR-04 | Type: Regression | Folder: Navigation
 * Preconditions: Homepage is open
 */

/**
 * Clicks a menu link and verifies the destination page opened without a 404/error.
 * Returns the page that shows the destination (the same page or a new tab).
 */
async function clickAndVerifyDestination(
  page: Page,
  context: BrowserContext,
  navResponses: Response[],
  link: Locator,
  label: string,
): Promise<Page> {
  const startUrl = page.url();
  const opensNewTab = (await link.getAttribute('target')) === '_blank';
  const newPagePromise = opensNewTab ? context.waitForEvent('page') : null;
  await link.click();

  let destination: Page;
  if (newPagePromise) {
    destination = await newPagePromise;
  } else {
    await page.waitForURL((url) => url.href !== startUrl);
    destination = page;
  }
  await destination.waitForLoadState('domcontentloaded');

  // Page opened
  await expect(destination).not.toHaveURL(startUrl);
  await expect(destination.locator('body')).toBeVisible();
  test.info().annotations.push({ type: `${label}-url`, description: destination.url() });

  // ...with no 404
  const finalResponse = [...navResponses]
    .reverse()
    .find((r) => r.frame().page() === destination && r.url() === destination.url());
  if (finalResponse) {
    expect(
      finalResponse.status(),
      `${label} page responded with HTTP ${finalResponse.status()}`,
    ).toBeLessThan(400);
  }
  await expect(destination).not.toHaveTitle(HomePageLocators.errorPageTitle);
  await expect(destination.locator('body')).not.toContainText(HomePageLocators.errorPageText);
  return destination;
}

test.describe('Navigation', () => {
  test(
    'TC06 - Pricing menu links resolve',
    { tag: ['@regression', '@navigation', '@FR-04'] },
    async ({ page, context }) => {
      const homePage = new HomePage(page);

      // Track main-frame navigation responses on any page of the context
      const navResponses: Response[] = [];
      context.on('response', (response) => {
        const request = response.request();
        if (request.isNavigationRequest() && request.frame().parentFrame() === null) {
          navResponses.push(response);
        }
      });

      await test.step('Precondition: Homepage is open', async () => {
        await homePage.goto();
        await expect(homePage.heroHeading).toBeVisible();
      });

      await test.step('Open the Pricing menu', async () => {
        await expect(homePage.pricingMenu).toBeVisible();
        await homePage.openPricingMenu();

        // Pricing menu is shown
        await expect(homePage.pricingMenuItems.first()).toBeVisible();
        const items = (await homePage.pricingMenuItems.allInnerTexts())
          .map((t) => t.replace(/\s+/g, ' ').trim())
          .filter((t) => t.length > 0);
        test.info().annotations.push({
          type: 'pricing-menu-items',
          description: items.join(' | '),
        });
      });

      await test.step('Click Offers', async () => {
        const offers = homePage.pricingMenuItem(HomePageLocators.pricingMenuOffersText);
        await expect(offers).toBeVisible();
        const destination = await clickAndVerifyDestination(
          page,
          context,
          navResponses,
          offers,
          'offers',
        );
        if (destination !== page) await destination.close();
      });

      await test.step('Click PKG Plan', async () => {
        // Return to the homepage and reopen the Pricing menu
        await homePage.goto();
        await expect(homePage.heroHeading).toBeVisible();
        await homePage.openPricingMenu();

        const pkgPlan = homePage.pricingMenuItem(HomePageLocators.pricingMenuPkgPlanText);
        await expect(pkgPlan).toBeVisible();
        const destination = await clickAndVerifyDestination(
          page,
          context,
          navResponses,
          pkgPlan,
          'pkg-plan',
        );
        if (destination !== page) await destination.close();
      });
    },
  );
});
