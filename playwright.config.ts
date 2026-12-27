import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: {
    // A builder's computer has Chrome. The pipeline installs the browser that belongs to Playwright.
    ...(process.env.CI ? {} : { channel: "chrome" }),
  },
  projects: [
    { name: "phone", use: { viewport: { width: 390, height: 844 } } },
    { name: "laptop", use: { viewport: { width: 1280, height: 800 } } },
  ],
});
