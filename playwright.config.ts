import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const API_PORT = 4010;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "on-first-retry",
  },
  webServer: [
    {
      command: `node tests/mock-ipo-api-server.mjs`,
      url: `http://127.0.0.1:${API_PORT}/_ping`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: `npm run dev -- --hostname 127.0.0.1 --port ${PORT}`,
      url: `http://127.0.0.1:${PORT}`,
      env: {
        ...process.env,
        IPO_API_BASE_URL: `http://127.0.0.1:${API_PORT}`,
      },
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
