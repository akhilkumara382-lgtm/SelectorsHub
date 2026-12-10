import { type Locator, type Page } from '@playwright/test';
import { HomePageLocators } from '../locators/homepage.locators';

export class HomePage {
  readonly page: Page;
  readonly heroHeading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heroHeading = page
      .getByRole('heading', { name: HomePageLocators.heroHeadingText })
      .first();
  }

  async goto(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
  }
}
