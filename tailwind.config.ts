import type { Config } from 'tailwindcss'

export default {
  content: [
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './app.vue',
  ],
  theme: {
    extend: {
      colors: {
        docker: {
          blue: '#1D63ED',
          dark: '#0D1117',
          card: '#161B22',
          border: '#30363D',
          muted: '#8B949E',
        },
      },
      fontFamily: {
        mono: ['Consolas', 'JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config
