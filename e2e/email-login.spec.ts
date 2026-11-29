import { expect, test } from '@playwright/test';

test('pharmacy email login rejects the wrong portal identity and supports logout', async ({ page }) => {
  await page.goto('/chemist');
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue as Ganesh Prabhu' })).not.toBeVisible();
  await page.getByLabel('Email address').fill('asha@pharmaflow.demo');
  await page.getByRole('button', { name: 'Continue to demo', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('No account');
  await page.getByLabel('Email address').fill('CHETHANKSKS4@gmail.com');
  await page.getByRole('button', { name: 'Continue to demo', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sri Ganesh Medicals' })).toBeVisible();
  await page.getByRole('button', { name: 'Ganesh Prabhu', exact: true }).click();
  await expect(page.getByLabel('Email address')).toBeVisible();
});

test('customer page keeps only three shortcuts behind the demo section', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/customer');
  await expect(page.getByRole('button', { name: /Continue as/ })).toHaveCount(0);
  await page.getByText('Demo accounts', { exact: true }).click();
  await expect(page.getByRole('button', { name: /Continue as/ })).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
