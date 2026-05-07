import { defineStore } from 'pinia'
import type { DockerImage } from '../types/index'

export const useImagesStore = defineStore('images', {
  state: () => ({
    list: [] as DockerImage[],
    loading: false,
  }),
  getters: {
    totalSize: (state) => state.list.reduce((acc, i) => acc + i.size, 0),
  },
  actions: {
    async fetch() {
      this.loading = true
      try {
        this.list = await $fetch<DockerImage[]>('/api/images')
      } finally {
        this.loading = false
      }
    },
    async remove(id: string) {
      await $fetch(`/api/images/${id}`, { method: 'DELETE' })
      await this.fetch()
    },
    async prune() {
      await $fetch('/api/images/prune', { method: 'DELETE' })
      await this.fetch()
    },
  },
})
