import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'

// Desmonta lo renderizado después de cada prueba
afterEach(() => {
  cleanup()
})
