import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { preview } from 'vite';
import { appPath } from './app-path.mjs';

const content = '## Equivalent fractions workshop\n\nCompare halves and fourths with fraction strips.';
const pdf = await readFile(resolve(appPath, 'test5.pdf'));
const seeded = [
  { _id: 'lesson-1', title: 'Fractions warm-up', type: 'lesson-plan', content, createdAt: '2025-01-01T12:00:00Z' },
  { _id: 'rubric-1', title: 'Poetry assessment', type: 'rubric', content: 'Score clarity and evidence.', createdAt: '2025-01-02T12:00:00Z' },
];
const documents = [...seeded];
const staticOnly = process.argv.includes('--static-only');
const port = Number(process.env.QA_PORT ?? 4180);

const server = await preview({
  configFile: false,
  root: appPath,
  preview: { host: '127.0.0.1', port: staticOnly ? 4173 : port, strictPort: true },
  plugins: staticOnly ? [] : [{
    name: 'ai-tutor-qa-fixtures',
    configurePreviewServer({ middlewares }) {
      middlewares.use('/api', async (req, res) => {
        const send = (status, body) => {
          res.writeHead(status, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(body));
        };
        try {
          switch (`${req.method} ${req.url}`) {
            case 'GET /sample':
              return send(200, { message: 'QA fixture connected' });
            case 'GET /documents':
              return send(200, documents);
            case 'POST /ai/lesson-plan':
            case 'POST /documents':
            case 'POST /export/pdf': {
              let raw = '';
              for await (const chunk of req) raw += chunk;
              const data = JSON.parse(raw);
              if (req.url === '/ai/lesson-plan') {
                if (process.env.QA_GENERATION_FAILURE === '1') {
                  return send(503, { error: 'Fixture service unavailable' });
                }
                if (!data.subject || !data.topic || !data.gradeLevel || !data.duration || !data.objectives) {
                  return send(400, { error: 'Required lesson data missing' });
                }
                return send(200, { result: content });
              }
              if (!data.content) return send(400, { error: 'Content required' });
              if (req.url === '/export/pdf') {
                res.writeHead(200, { 'Content-Type': 'application/pdf' });
                return res.end(pdf);
              }
              const saved = { ...data, _id: `fixture-${documents.length + 1}`, createdAt: new Date().toISOString() };
              documents.unshift(saved);
              return send(201, saved);
            }
            default:
              return send(404, { error: 'Unknown fixture endpoint' });
          }
        } catch (error) {
          console.error('Fixture request failed', req.method, req.url, error.message);
          return send(400, { error: 'Invalid request' });
        }
      });
    },
  }],
});

server.printUrls();
