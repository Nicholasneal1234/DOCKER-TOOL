<script setup lang="ts">
import type { Container } from '../../types/index'

const emit = defineEmits<{ openLog: [container: Container] }>()

const { data: containers } = await useFetch<Container[]>('/api/containers')
const running = computed(() => (containers.value ?? []).filter(c => c.state === 'running').slice(0, 6))
</script>

<template>
  <div class="col-span-2 bg-[#161B22] border border-[#30363D] rounded-xl p-5">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-sm font-semibold text-white">Active Containers</h3>
      <NuxtLink to="/containers" class="text-xs text-[#1D63ED] hover:text-blue-400">View all →</NuxtLink>
    </div>
    <div class="space-y-2">
      <div
        v-for="c in running"
        :key="c.id"
        @click="emit('openLog', c)"
        class="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-[#0D1117]/50 hover:bg-[#0D1117] cursor-pointer transition-colors"
      >
        <span class="w-2 h-2 rounded-full bg-green-400 flex-shrink-0" />
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-white truncate">{{ c.name }}</p>
          <p class="text-xs text-[#8B949E] font-mono truncate">{{ c.image }}</p>
        </div>
        <div class="text-right flex-shrink-0">
          <p class="text-xs text-amber-400 font-mono">CPU {{ c.cpu_percent }}%</p>
          <p class="text-xs text-[#8B949E] font-mono">MEM {{ c.memory_percent }}%</p>
        </div>
        <span class="text-xs text-[#8B949E]">{{ c.ports.join(', ') || '—' }}</span>
      </div>
      <p v-if="running.length === 0" class="text-xs text-[#8B949E] text-center py-4">No running containers</p>
    </div>
  </div>
</template>
