const { defineConfig, devices } = require('@playwright/test')

// Antes de correr las pruebas hay que levantar a mano:
//   backend:  npm run start:test  (base bloglisttest, puerto 3003)
//   frontend: npm run dev         (puerto 5173)
module.exports = defineConfig({
  testDir: './tests',
  // Todas las pruebas comparten la misma base, así que se corren una por una
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
