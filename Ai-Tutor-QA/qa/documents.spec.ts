import { test, expect, documents } from './fixtures';
import { DocumentsPage } from './pages/documents';

test('QA-11: document search matches title and type, handles no matches, and resets', async ({ page, api }) => {
  api.documents = [...documents];
  await page.goto('/documents');
  const list = new DocumentsPage(page);

  await list.search('FRACTIONS');
  await expect(list.title('Fractions warm-up')).toBeVisible();
  await expect(list.title('Poetry assessment')).toHaveCount(0);

  await list.search('rubric');
  await expect(list.title('Poetry assessment')).toBeVisible();
  await expect(list.title('Fractions warm-up')).toHaveCount(0);

  await list.search('unmatched');
  await expect(page.getByText('No documents found')).toBeVisible();

  await list.search('');
  await expect(list.title('Fractions warm-up')).toBeVisible();
  await expect(list.title('Poetry assessment')).toBeVisible();
});

test('QA-12: cancel preserves a document and confirmation removes only that document', async ({ page, api }) => {
  api.documents = [...documents];
  await page.goto('/documents');
  const list = new DocumentsPage(page);
  const deleteCalls = () => api.calls.filter(call => call.method === 'DELETE');

  await list.requestDelete('Fractions warm-up');
  await expect(page.getByText('Delete this document?')).toBeVisible();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(list.title('Fractions warm-up')).toBeVisible();
  expect(deleteCalls()).toEqual([]);

  await list.requestDelete('Fractions warm-up');
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByText('Document deleted!')).toBeVisible();
  await expect(list.title('Fractions warm-up')).toHaveCount(0);
  await expect(list.title('Poetry assessment')).toBeVisible();
  expect(deleteCalls().map(call => call.path)).toEqual(['/api/documents/lesson-1']);
});

test('QA-13: document lookup failures display an error instead of the empty state', async ({ page, api }) => {
  api.documentsUnavailable = true;
  await page.goto('/documents');
  await expect(page.getByText('Could not load documents.')).toBeVisible();
  await expect(page.getByText('No documents found')).toHaveCount(0);
});
