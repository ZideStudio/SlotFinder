import { defineConfig } from "@playwright/test";
import { defineBddConfig } from "playwright-bdd";

const API_URL = "/mocked-api";
// Read by the step files; workers re-evaluate this config.
process.env.FRONT_BACKEND_URL = API_URL;

const testDir = defineBddConfig({
  features: "tests/features/**/*.feature",
  steps: ["tests/common/**/*.ts", "tests/features/**/*.steps.ts"],
  outputDir: "tests/.artifacts/bdd-gen",
});

export default defineConfig({
  testDir,
  outputDir: "tests/.artifacts/results",
  reporter: [["html", { outputFolder: "tests/.artifacts/report" }]],
  fullyParallel: !process.env.CI,
  use: {
    baseURL: "http://127.0.0.1:3004",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    headless: true,
  },
  webServer: process.env.PLAYWRIGHT_EXTERNAL_SERVER
    ? undefined
    : {
        command: "npm run test:playwright:server",
        url: "http://127.0.0.1:3004",
        reuseExistingServer: false,
        timeout: 180_000,
      },
});