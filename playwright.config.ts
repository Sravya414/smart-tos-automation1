import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 120000,
  fullyParallel: process.env.CI ? false : true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'https://smarttos-qa.cnbtek.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Remove the top-level video configuration
  },
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        // Configure video recording for this project
        video: {
          mode: 'retain-on-failure',  // This will keep videos for failed tests
          size: { width: 1280, height: 720 }  // Lower resolution for smaller file size
        }
      },
    },
  ],
});