import { defineConfig } from "@playwright/test";
import { defineBddConfig } from "playwright-bdd";

const baseURL = "http://127.0.0.1:3004";
const API_URL = "/mocked-api";
const watchBuild = process.env.PLAYWRIGHT_UI_WATCH === "1";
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
  fullyParallel: true,
  use: {
    baseURL,
    timezoneId: "Europe/Paris",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    headless: true,
  },
  webServer: {
    command: watchBuild
      ? "npm run test:playwright:preview"
      : "npm run build && npm run preview -- --host 0.0.0.0 --port 3004 --strict-port",
    env: { FRONT_MOCK_ENABLE: "false", FRONT_BACKEND_URL: "/mocked-api" },
    url: baseURL,
    stdout: "pipe",
    reuseExistingServer: !watchBuild && !process.env.CI,
    timeout: 180_000,
  },
});
