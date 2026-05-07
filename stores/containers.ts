import { defineStore } from 'pinia'
import type { Container } from '../types/index'

export const useContainersStore = defineStore('containers', {
  state: () => ({
    list: [] as Container[],
    loading: false,
    filter: 'all' as 'all' | 'running' | 'exited',
  }),
  getters: {
    filtered: (state) => {
      if (state.filter === 'all') return state.list
      return state.list.filter(c => c.state === state.filter)
    },
    runningCount: (state) => state.list.filter(c => c.state === 'running').length,
    stoppedCount: (state) => state.list.filter(c => c.state !== 'running').length,
  },
  actions: {
    async fetch() {
      this.loading = true
      try {
        this.list = await $fetch<Container[]>('/api/containers')
      } finally {
        this.loading = false
      }
    },
    async action(id: string, action: string) {
      await $fetch(`/api/containers/${id}/action`, { method: 'POST', body: { action } })
      await this.fetch()
    },
    async remove(id: string) {
      await $fetch(`/api/containers/${id}`, { method: 'DELETE' })
      await this.fetch()
    },
  },
})
