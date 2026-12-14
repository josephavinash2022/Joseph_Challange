import { test, expect } from '../fixtures/testFixtures';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility WCAG 2.1 AA Compliance @a11y', () => {
  test('banking dashboard has zero critical or serious axe violations @a11y', async ({ portalPage, page }) => {
    await portalPage.goto();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const seriousOrCritical = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    expect(seriousOrCritical).toEqual([]);
  });

  test('retail checkout tab has zero critical or serious axe violations @a11y', async ({ portalPage, page }) => {
    await portalPage.goto();
    await portalPage.retailTab.click();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const seriousOrCritical = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );
    expect(seriousOrCritical).toEqual([]);
  });
});
