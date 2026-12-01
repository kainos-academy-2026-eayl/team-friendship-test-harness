import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  reporter: [['html'], ['list', { printSteps: true }]],
  use: {
    baseURL: process.env.TEST_URL ?? 'https://team-friendship-frontend-ca.orangehill-fd0e72ed.uksouth.azurecontainerapps.io',
    testIdAttribute: 'id'
  },
});
