// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,

  // 👇 Add this block for Jest + Detox globals
  {
    files: ["e2e/**/*.{js,ts,jsx,tsx}", "**/*.e2e.{js,ts}"],
    languageOptions: {
      globals: {
        jest: "readonly",
        describe: "readonly",
        it: "readonly",
        expect: "readonly",
        beforeAll: "readonly",
        afterAll: "readonly",
        beforeEach: "readonly",
        afterEach: "readonly",

        // Detox globals
        device: "readonly",
        element: "readonly",
        by: "readonly",
        waitFor: "readonly",
      },
    },
  },

  {
    ignores: ["dist/*"],
  },
]);
