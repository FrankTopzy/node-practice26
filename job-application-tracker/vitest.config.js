
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    clearMocks: true,
    setupFiles: ["./test/setup.js"],

    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      exclude: [
        "src/generated/**",
        "test/**",
        "node_modules/**",
        "vitest.config.js",
        "prisma7.config.ts",
      ],
    },
  },
});
