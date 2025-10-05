module.exports = {
  // Use babel-jest so Babel handles JSX + TS parsing in the test environment
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.(ts|tsx|js|jsx)$': 'babel-jest'
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  transformIgnorePatterns: ['/node_modules/'],
  // Exclude Playwright tests (they should be run with `npx playwright test`)
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/tests/playwright/']
}
