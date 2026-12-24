import { defineConfig, devices } from "@playwright/test";

const password = "only-for-automated-tests";
const inviteCode = "invited-by-automated-tests";
const databaseUrl =
  process.env.TEST_DATABASE_URL ?? "postgresql://kanbun:kanbun@localhost:5433/kanbun_test";

// Own ports, so the tests never touch a running development server.
const webUrl = "http://localhost:3100";
const apiPort = "3101";

export default defineConfig({
  testDir: "./e2e",
  // Every test registers its own user. More than five at once would reach the invite code limit.
  fullyParallel: true,
  workers: 4,
  use: { baseURL: webUrl, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  metadata: { password, inviteCode },
  webServer: [
    {
      command: "pnpm exec prisma migrate deploy && node dist/main.js",
      cwd: "../api",
      url: `http://localhost:${apiPort}/api/health`,
      env: {
        PORT: apiPort,
        DATABASE_URL: databaseUrl,
        DIRECT_URL: databaseUrl,
        INVITE_CODE: inviteCode,
      },
    },
    {
      command: "pnpm exec next dev --port 3100",
      url: `${webUrl}/login`,
      env: { API_URL: `http://localhost:${apiPort}` },
    },
  ],
});
