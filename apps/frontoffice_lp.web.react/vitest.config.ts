import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: 'jsdom',    // Jsdom set as the testing environment
        globals: true,            // Enable global variables like describe, it, expect
        setupFiles: './tests/setup.ts', // Path to the setup file
    }
});