import { test, expect } from './fixtures';

test('QA-01: category filter shows only creation tools and resets', async ({ page }) => {
  await page.goto('/');
  const tools = page.getByRole('heading', { level: 2 });
  await expect(tools).toHaveCount(7);
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  await expect(tools).toHaveText(['Rubric Generator', 'Exit Ticket Generator', 'Clear Directions Generator']);
  await page.getByRole('button', { name: 'All Tools' }).click();
  await expect(tools).toHaveCount(7);
});

test('QA-02: adding and removing a favorite updates the Favorites filter', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Plan', exact: true }).click();
  await page.getByRole('button', { name: 'Add to favorites' }).click();
  await page.getByRole('button', { name: 'Favorites', exact: true }).click();
  const tools = page.getByRole('heading', { level: 2 });
  await expect(tools).toHaveText(['Lesson Plan Generator']);
  await page.getByRole('button', { name: 'Remove from favorites' }).click();
  await expect(tools).toHaveCount(0);
});

test('QA-03: opening the lesson plan card navigates to its form', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('heading', { name: 'Lesson Plan Generator' }).click();
  await expect(page).toHaveURL('/tools/lesson-plan');
  await expect(page.getByRole('heading', { name: 'Lesson Details' })).toBeVisible();
});

test('QA-04: a direct output link without generated content offers a route back', async ({ page }) => {
  await page.goto('/output/lesson-plan');
  await expect(page.getByRole('heading', { name: 'No Content Found' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to Tools' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { name: 'Teacher Tools' })).toBeVisible();
});
