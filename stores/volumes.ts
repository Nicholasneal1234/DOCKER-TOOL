import { defineStore } from 'pinia'
import type { DockerVolume } from '../types/index'

export const useVolumesStore = defineStore('volumes', {
  state: () => ({
    list: [] as DockerVolume[],
    loading: false,
  }),
  actions: {
    async fetch() {
      this.loading = true
      try {
        this.list = await $fetch<DockerVolume[]>('/api/volumes')
      } finally {
        this.loading = false
      }
    },
    async create(name: string, driver = 'local') {
      await $fetch('/api/volumes', { method: 'POST', body: { name, driver } })
      await this.fetch()
    },
    async remove(name: string) {
      await $fetch(`/api/volumes/${name}`, { method: 'DELETE' })
      await this.fetch()
    },
  },
})
