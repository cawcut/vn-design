import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts", "skills/**/tests/*.test.ts"],
    testTimeout: 20000,
  },
});
