import { defineStore } from 'pinia'
import type { DockerNetwork } from '../types/index'

export const useNetworksStore = defineStore('networks', {
  state: () => ({
    list: [] as DockerNetwork[],
    loading: false,
  }),
  actions: {
    async fetch() {
      this.loading = true
      try {
        this.list = await $fetch<DockerNetwork[]>('/api/networks')
      } finally {
        this.loading = false
      }
    },
    async remove(id: string) {
      await $fetch(`/api/networks/${id}`, { method: 'DELETE' })
      await this.fetch()
    },
  },
})
