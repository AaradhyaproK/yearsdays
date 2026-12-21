import { test, expect } from '@playwright/test';

const locales = [
  { prefix: '', zero: '0 days', one: '1 day', multiple: '3 days', birthday: 'Next birthday countdown' },
  { prefix: '/es', zero: '0 días', one: '1 día', multiple: '3 días', birthday: 'Próximo cumpleaños' },
  { prefix: '/pt', zero: '0 dias', one: '1 dia', multiple: '3 dias', birthday: 'Próximo aniversário' },
];

for (const { prefix, zero, one, multiple, birthday } of locales) {
  test('Date range boundaries ' + (prefix || '/'), async ({ page }) => {
    await page.goto(prefix + '/tools/days-between-dates/');
    await page.locator('astro-island:not([ssr])').first().waitFor({ state: 'attached' });
    await expect(page.locator('#theme-toggle')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#lang-select')).toBeInViewport({ ratio: 1 });
    const fields = page.getByRole('spinbutton');
    const result = page.getByRole('status');
    await fields.nth(3).fill('1');
    await fields.nth(4).fill('1');
    await expect(result.getByTestId('day-count')).toHaveText(zero);
    await expect(result).toContainText(one);
    await page.locator('main input[type=checkbox]').check();
    await expect(result.getByTestId('day-count')).toHaveText(one);
    await expect(result).toContainText(zero);
    await page.locator('main input[type=checkbox]').uncheck();
    await fields.nth(0).fill('5');
    await fields.nth(3).fill('8');
    await expect(result).toContainText(multiple);
    await fields.nth(4).fill('2');
    await fields.nth(3).fill('31');
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(result).toHaveCount(0);
    await fields.nth(3).fill('');
    await expect(result).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test('Localized birthday validation ' + (prefix || '/'), async ({ page }) => {
    await page.goto(prefix + '/tools/birthday-countdown/');
    await expect(page.getByText(birthday, { exact: true })).toBeVisible();
    await page.locator('#bday-countdown-month').fill('2');
    await page.locator('#bday-countdown-day').fill('30');
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByText(birthday, { exact: true })).toHaveCount(0);
    await page.locator('#bday-countdown-day').fill('29');
    await expect(page.getByText(birthday, { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('English guides switch to existing language homepages', async ({ page }) => {
  await page.goto('/blog/');
  await page.locator('main a[href="/blog/how-to-calculate-age-in-excel/"]').click();
  await expect(page.locator('article h1')).toContainText('Excel');
  await page.locator('#lang-select').selectOption('/es/');
  await expect(page).toHaveURL(/\/es\/$/);
  await expect(page.locator('main a[href="/es/tools/days-between-dates/"]').first()).toBeVisible();
});

test('Comparison links land on calculators in all three languages', async ({ page }) => {
  for (const url of ['/age-difference/', '/es/diferencia-de-edad/', '/pt/diferenca-de-idade/']) {
    const response = await page.goto(url);
    expect(response?.status()).toBe(200);
    await expect(page.locator('main [role=tab]').nth(2)).toHaveAttribute('aria-selected', 'true');
  }
});
