import { type Locator, type Page } from '@playwright/test';
import { HomePageLocators } from '../locators/homepage.locators';

export interface CountdownValue {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  raw: string;
}

export class HomePage {
  readonly page: Page;
  readonly heroHeading: Locator;
  readonly body: Locator;
  readonly countdownTimer: Locator;
  readonly countdownEndsIn: Locator;
  readonly claimItHereLink: Locator;
  readonly productsMenu: Locator;
  readonly productsMenuItems: Locator;
  readonly pricingMenu: Locator;
  readonly pricingMenuItems: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heroHeading = page
      .getByRole('heading', { name: HomePageLocators.heroHeadingText })
      .first();
    this.body = page.locator('body');
    this.countdownTimer = page.getByText(/\bHrs\b/i).first();
    this.countdownEndsIn = page.getByText(HomePageLocators.countdownEndsInLabel).first();
    this.claimItHereLink = page
      .locator(HomePageLocators.claimItHereCandidates)
      .filter({ hasText: HomePageLocators.claimItHereText })
      .first();
    this.productsMenu = page
      .locator(HomePageLocators.productsMenuCandidates)
      .filter({ hasText: HomePageLocators.productsMenuText })
      .first();
    this.productsMenuItems = this.productsMenu
      .locator(HomePageLocators.productsMenuContainer)
      .locator(HomePageLocators.productsMenuItems);
    // Prefer a link/button trigger; fall back to a non-link title (span/div/li) whose
    // whole text is "Pricing" — the nav may render a dropdown without a URL that way.
    this.pricingMenu = page
      .locator(HomePageLocators.productsMenuCandidates)
      .filter({ hasText: HomePageLocators.pricingMenuText })
      .or(
        page
          .locator(HomePageLocators.navTextTriggerCandidates)
          .filter({ hasText: HomePageLocators.pricingMenuText }),
      )
      .first();
    this.pricingMenuItems = this.pricingMenu
      .locator(HomePageLocators.productsMenuContainer)
      .locator(HomePageLocators.navDropdownLinks)
      .filter({ hasNotText: HomePageLocators.pricingMenuText });
  }

  async goto(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
  }

  /**
   * Opens the Products dropdown: hovers the trigger, and clicks it only when the
   * dropdown did not open on hover and clicking will not navigate away.
   */
  async openProductsMenu(): Promise<void> {
    await this.openDropdown(this.productsMenu, this.productsMenuItems);
  }

  /** Opens the Pricing dropdown (same hover/click strategy as Products). */
  async openPricingMenu(): Promise<void> {
    await this.openDropdown(this.pricingMenu, this.pricingMenuItems);
  }

  /** Visible entry of the opened Pricing dropdown whose text matches `text`. */
  pricingMenuItem(text: RegExp): Locator {
    return this.pricingMenuItems.filter({ hasText: text }).first();
  }

  private async openDropdown(trigger: Locator, items: Locator): Promise<void> {
    await trigger.scrollIntoViewIfNeeded();
    await trigger.hover();
    const openedOnHover = await items
      .first()
      .waitFor({ state: 'visible', timeout: 5_000 })
      .then(() => true)
      .catch(() => false);
    if (openedOnHover) return;

    // The trigger may be a span/div inside a link, so check the closest anchor's href.
    const href = (
      (await trigger.evaluate((el) => el.closest('a')?.getAttribute('href') ?? '')) ?? ''
    ).trim();
    if (href === '' || href.startsWith('#') || href.startsWith('javascript')) {
      await trigger.click();
      const openedOnClick = await items
        .first()
        .waitFor({ state: 'visible', timeout: 5_000 })
        .then(() => true)
        .catch(() => false);
      if (openedOnClick) return;
    }

    // Some navs open the dropdown via a separate expand/toggle button next to the title.
    const toggle = trigger
      .locator(HomePageLocators.productsMenuContainer)
      .locator(HomePageLocators.navDropdownToggle)
      .first();
    if (await toggle.count()) {
      await toggle.click();
    }
  }

  /** Returns the (trimmed, non-empty) texts of the visible Products dropdown entries. */
  async readProductsMenuItems(): Promise<string[]> {
    const texts = await this.productsMenuItems.allInnerTexts();
    return texts.map((t) => t.replace(/\s+/g, ' ').trim()).filter((t) => t.length > 0);
  }

  /**
   * Reads the Hrs/Min/Sec countdown from the rendered page text.
   * Returns null when the countdown is not (yet) rendered.
   */
  async readCountdown(): Promise<CountdownValue | null> {
    const text = await this.body.innerText();
    const match = text.match(HomePageLocators.countdownPattern);
    if (!match) return null;
    const days = Number(match[1] ?? 0);
    const hours = Number(match[2]);
    const minutes = Number(match[3]);
    const seconds = Number(match[4]);
    return {
      days,
      hours,
      minutes,
      seconds,
      totalSeconds: days * 86_400 + hours * 3_600 + minutes * 60 + seconds,
      raw: match[0].replace(/\s+/g, ' ').trim(),
    };
  }

  /**
   * Returns the value displayed after the "Ends in" label, or null when the label is absent.
   */
  async readCountdownEndsIn(): Promise<string | null> {
    const text = await this.body.innerText();
    const match = text.match(HomePageLocators.countdownEndsInPattern);
    return match ? match[1].trim() : null;
  }
}
