// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // Dışa aktarımları TypeScript zaten denetliyor; eklenti expo-notifications'ın
    // yeniden dışa aktardığı enum'ları göremiyor.
    rules: { 'import/namespace': 'off' },
  },
]);
