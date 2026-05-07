import { defineVitestProject } from '@nuxt/test-utils/config'
import { defineWorkspace } from 'vitest/config'

export default defineWorkspace([
  {
    test: {
      name: 'server',
      include: ['tests/server/**/*.test.ts'],
      environment: 'node',
      globals: true,
      setupFiles: ['tests/server/setup.ts'],
    },
  },
  await defineVitestProject({
    test: {
      name: 'components',
      include: ['tests/components/**/*.test.ts'],
      globals: true,
    },
  }),
])
