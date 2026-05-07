export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },

  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@vite-pwa/nuxt',
  ],

  pwa: {
    manifest: {
      name: 'DockerPanel',
      short_name: 'DockerPanel',
      theme_color: '#0D1117',
      background_color: '#0D1117',
      display: 'standalone',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    workbox: {
      navigateFallback: '/',
    },
    devOptions: {
      enabled: false,
    },
  },

  nitro: {
    experimental: {
      websocket: true,
    },
  },

  runtimeConfig: {
    dockerSocket: process.env.DOCKER_SOCKET || '/var/run/docker.sock',
  },

  typescript: {
    strict: false,
  },
})
