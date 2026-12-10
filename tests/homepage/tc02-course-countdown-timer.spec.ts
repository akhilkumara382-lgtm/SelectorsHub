import { test, expect } from '@playwright/test';
import { HomePage, type CountdownValue } from '../../pages/HomePage';

/**
 * TC02 — Course countdown timer runs
 * Requirement: FR-02 | Type: Functional | Folder: Homepage
 * Preconditions: Homepage is open
 */
test.describe('Homepage', () => {
  test(
    'TC02 - Course countdown timer runs',
    { tag: ['@homepage', '@FR-02'] },
    async ({ page }) => {
      const homePage = new HomePage(page);

      await test.step('Precondition: Homepage is open', async () => {
        await homePage.goto();
        await expect(homePage.heroHeading).toBeVisible();
        await expect(homePage.countdownTimer).toBeVisible();
        await homePage.countdownTimer.scrollIntoViewIfNeeded();
        await expect
          .poll(() => homePage.readCountdown(), {
            message: 'Hrs/Min/Sec countdown should be rendered on the homepage',
          })
          .not.toBeNull();
      });

      await test.step('Observe the Hrs/Min/Sec timer for 5 seconds', async () => {
        const samples: { at: number; value: CountdownValue }[] = [];
        const record = async () => {
          const value = await homePage.readCountdown();
          expect(value, 'Countdown should stay visible while observed').not.toBeNull();
          samples.push({ at: Date.now(), value: value! });
        };

        await record();
        for (let i = 0; i < 5; i++) {
          await page.waitForTimeout(1_000);
          await record();
        }

        const trace = samples.map((s) => s.value.raw).join(' -> ');
        test.info().annotations.push({ type: 'countdown-samples', description: trace });

        const first = samples[0];
        const last = samples[samples.length - 1];
        expect(
          first.value.totalSeconds,
          `Countdown must not already be at zero (samples: ${trace})`,
        ).toBeGreaterThan(0);

        // Values never go up between consecutive readings
        for (let i = 1; i < samples.length; i++) {
          expect(
            samples[i].value.totalSeconds,
            `Countdown must not increase between readings (samples: ${trace})`,
          ).toBeLessThanOrEqual(samples[i - 1].value.totalSeconds);
        }

        // Almost every one-second reading shows a new (lower) value
        const distinct = new Set(samples.map((s) => s.value.totalSeconds)).size;
        expect(
          distinct,
          `Timer should change roughly every second (samples: ${trace})`,
        ).toBeGreaterThanOrEqual(samples.length - 1);

        // Total decrease matches the elapsed wall-clock time (1 tick per second)
        const elapsedSeconds = (last.at - first.at) / 1_000;
        const decrease = first.value.totalSeconds - last.value.totalSeconds;
        expect(
          decrease,
          `Timer should decrease by ~${elapsedSeconds.toFixed(1)}s (samples: ${trace})`,
        ).toBeGreaterThanOrEqual(Math.floor(elapsedSeconds) - 1);
        expect(
          decrease,
          `Timer should decrease by ~${elapsedSeconds.toFixed(1)}s (samples: ${trace})`,
        ).toBeLessThanOrEqual(Math.ceil(elapsedSeconds) + 1);
      });
    },
  );
});
