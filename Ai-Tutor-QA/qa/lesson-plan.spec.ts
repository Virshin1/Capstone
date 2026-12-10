import { readFile } from 'node:fs/promises';
import { test, expect, lesson, lessonContent } from './fixtures';
import { LessonPlanPage } from './pages/lesson-plan';
import { DocumentsPage } from './pages/documents';

test('QA-05: a missing required topic blocks submission', async ({ page, api }) => {
  const form = new LessonPlanPage(page);
  await form.open();
  await form.fill({ ...lesson, topic: '' });
  await form.submit();
  await expect(form.topic).toBeFocused();
  expect(await form.topic.evaluate((element: HTMLInputElement) => element.validity.valueMissing)).toBe(true);
  await expect(page).toHaveURL('/tools/lesson-plan');
  expect(api.calls.filter(call => call.method === 'POST')).toEqual([]);
});

test('QA-06: valid input generates a lesson and displays the submitted parameters', async ({ page, api }) => {
  const form = new LessonPlanPage(page);
  await form.open();
  await form.fill(lesson);
  await form.submit();
  await expect(page).toHaveURL('/output/lesson-plan');
  await expect(page.getByRole('heading', { name: 'Equivalent fractions workshop' })).toBeVisible();
  await expect(page.getByText('Equivalent fractions', { exact: true })).toBeVisible();
  expect(api.calls.filter(call => call.method === 'POST')).toEqual([
    { method: 'POST', path: '/api/ai/lesson-plan', body: lesson },
  ]);
});

for (const scenario of [
  { id: 'QA-07', response: 'server-error', message: 'Failed to generate lesson plan. Please try again.' },
  { id: 'QA-08', response: 'offline', message: 'Error connecting to AI service. Please try again.' },
] as const) {
  test(`${scenario.id}: generation shows an error for ${scenario.response}`, async ({ page, api }) => {
    api.response = scenario.response;
    const form = new LessonPlanPage(page);
    await form.open();
    await form.fill(lesson);
    await form.submit();
    await expect(page.getByText(scenario.message, { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Equivalent fractions workshop' })).toHaveCount(0);
  });
}

test('QA-09: a saved lesson appears in My Documents with its original content', async ({ page, api }) => {
  const form = new LessonPlanPage(page);
  await form.open();
  await form.fill(lesson);
  await form.submit();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Saved to documents!')).toBeVisible();
  expect(api.calls.filter(call => call.path === '/api/documents' && call.method === 'POST')).toEqual([
    {
      method: 'POST',
      path: '/api/documents',
      body: { title: 'Lesson Plan Generator', content: lessonContent, type: 'lesson-plan', formData: lesson },
    },
  ]);
  const documents = new DocumentsPage(page);
  await documents.open();
  await documents.title('Lesson Plan Generator').click();
  await expect(page.getByText(lessonContent, { exact: true })).toBeVisible();
});

test('QA-10: exporting a lesson downloads a PDF and sends the lesson payload', async ({ page, api }) => {
  const form = new LessonPlanPage(page);
  await form.open();
  await form.fill(lesson);
  await form.submit();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export PDF' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^Lesson Plan Generator-\d{4}-\d{2}-\d{2}\.pdf$/);
  const bytes = await readFile(await download.path());
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  expect(api.calls.filter(call => call.path === '/api/export/pdf')).toEqual([
    {
      method: 'POST',
      path: '/api/export/pdf',
      body: { content: lessonContent, toolName: 'Lesson Plan Generator', formData: lesson, type: 'lesson-plan' },
    },
  ]);
});
