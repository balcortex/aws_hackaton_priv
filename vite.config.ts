import { defineConfig } from "vite";
export default defineConfig({
  server: {
    proxy: { "/v1": process.env.PIPALO_API || "http://127.0.0.1:8000" },
  },
  preview: {
    proxy: { "/v1": process.env.PIPALO_API || "http://127.0.0.1:8000" },
  },
});
