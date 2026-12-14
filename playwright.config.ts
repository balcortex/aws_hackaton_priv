import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  use: {
    channel: "chrome",
    baseURL: "http://127.0.0.1:5180",
    viewport: { width: 390, height: 844 },
    permissions: [],
  },
  webServer: [
    {
      command: "python -m uvicorn backend.main:app --port 8031 --no-access-log",
      url: "http://127.0.0.1:8031/v1/health",
      reuseExistingServer: true,
    },
    {
      command:
        "npx --no-install vite preview --host 127.0.0.1 --port 5180 --strictPort",
      env: { PIPALO_API: "http://127.0.0.1:8031" },
      url: "http://127.0.0.1:5180",
    },
  ],
});
