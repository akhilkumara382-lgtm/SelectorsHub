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
  }

  async goto(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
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
