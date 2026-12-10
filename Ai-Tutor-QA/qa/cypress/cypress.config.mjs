import { defineConfig } from 'cypress';

export default defineConfig({
  video: false,
  screenshotOnRunFailure: true,
  screenshotsFolder: 'qa/results/cypress/screenshots',
  reporter: 'junit',
  reporterOptions: { mochaFile: 'qa/results/cypress/junit-[hash].xml', toConsole: true },
  e2e: {
    baseUrl: process.env.QA_BASE_URL ?? 'http://127.0.0.1:4180',
    specPattern: 'qa/cypress/*.cy.js',
    supportFile: false,
  },
});
