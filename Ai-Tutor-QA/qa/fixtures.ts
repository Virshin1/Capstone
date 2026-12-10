import { resolve } from 'node:path';
import { appPath } from './scripts/app-path.mjs';
import { readFile } from 'node:fs/promises';
import { test as base, expect, type Route } from '@playwright/test';

export const lesson = {
  subject: 'Math',
  topic: 'Equivalent fractions',
  gradeLevel: '4',
  duration: '45 minutes',
  objectives: 'Identify equivalent fractions with fraction strips.',
  materials: '',
};

export const lessonContent = '## Equivalent fractions workshop\n\nCompare halves and fourths with fraction strips.';

export const documents = [
  { _id: 'lesson-1', title: 'Fractions warm-up', type: 'lesson-plan', content: lessonContent, createdAt: '2025-01-01T12:00:00Z' },
  { _id: 'rubric-1', title: 'Poetry assessment', type: 'rubric', content: 'Score clarity and evidence.', createdAt: '2025-01-02T12:00:00Z' },
];

type Document = typeof documents[number];
type ApiCall = { method: string; path: string; body: unknown };

export const test = base.extend<{
  api: {
    calls: ApiCall[];
    documents: Document[];
    response: 'success' | 'server-error' | 'offline';
    documentsUnavailable: boolean;
  };
}>({
  api: [async ({ context }, use) => {
    const api = {
      calls: [] as ApiCall[],
      documents: [] as Document[],
      response: 'success' as 'success' | 'server-error' | 'offline',
      documentsUnavailable: false,
    };
    const unexpected: string[] = [];

    const handle = async (route: Route) => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      const method = request.method();
      const body = request.postDataJSON();
      api.calls.push({ method, path, body });

      switch (`${method} ${path}`) {
        case 'GET /api/sample':
          return route.fulfill({ json: { message: 'QA fixture connected' } });
        case 'POST /api/ai/lesson-plan':
          if (api.response === 'offline') return route.abort('internetdisconnected');
          if (api.response === 'server-error') {
            return route.fulfill({ status: 503, json: { error: 'Service unavailable' } });
          }
          return route.fulfill({ json: { result: lessonContent } });
        case 'GET /api/documents':
          if (api.documentsUnavailable) {
            return route.fulfill({ status: 503, json: { error: 'Service unavailable' } });
          }
          return route.fulfill({ json: api.documents });
        case 'POST /api/documents': {
          const saved = { ...body, _id: 'saved-lesson', createdAt: '2025-01-03T12:00:00Z' };
          api.documents.push(saved);
          return route.fulfill({ status: 201, json: saved });
        }
        case 'DELETE /api/documents/lesson-1':
          api.documents = api.documents.filter(doc => doc._id !== 'lesson-1');
          return route.fulfill({ json: { message: 'Deleted' } });
        case 'POST /api/export/pdf': {
          const pdf = await readFile(resolve(appPath, 'test5.pdf'));
          return route.fulfill({ contentType: 'application/pdf', body: pdf });
        }
        default:
          unexpected.push(`${method} ${path}`);
          return route.abort();
      }
    };

    await context.route('**/api/**', handle);
    await use(api);
    expect(unexpected, 'Unexpected API requests').toEqual([]);
  }, { auto: true }],
});

export { expect };
