import { expect, test } from '@playwright/test';

for (const width of [375, 1440]) {
  for (const [role, name] of [['admin', 'PharmaFlow Admin'], ['rider', 'Kiran Poojary']]) {
    test(`${role} dashboard fits at ${width}px`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(`/${role}`);
      await page.getByText('Demo accounts', { exact: true }).click();
      await page.getByRole('button', { name: `Continue as ${name}` }).click();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      if (role === 'admin') await expect(page.getByText('Available discounted batches')).toBeVisible();
      else await expect(page.getByText('Active missions', { exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await page.screenshot({ path: testInfo.outputPath(`${role}-${width}.png`), fullPage: true });
    });
  }
}
