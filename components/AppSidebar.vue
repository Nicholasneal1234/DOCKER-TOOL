<script setup lang="ts">
const route = useRoute()
const daemonStatus = ref<'running' | 'disconnected'>('disconnected')

const navItems = [
  { label: 'Overview', path: '/', icon: 'grid' },
  { label: 'Containers', path: '/containers', icon: 'box' },
  { label: 'Images', path: '/images', icon: 'monitor' },
  { label: 'Volumes', path: '/volumes', icon: 'database' },
  { label: 'Networks', path: '/networks', icon: 'network' },
]

const systemItems = [
  { label: 'Logs', path: '/logs', icon: 'logs' },
]

onMounted(async () => {
  const poll = async () => {
    try {
      const res = await $fetch<{ status: string }>('/api/docker/status')
      daemonStatus.value = res.status === 'running' ? 'running' : 'disconnected'
    } catch {
      daemonStatus.value = 'disconnected'
    }
  }
  await poll()
  setInterval(poll, 10000)
})

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<template>
  <aside class="w-56 flex-shrink-0 flex flex-col bg-[#161B22] border-r border-[#30363D]">
    <!-- Logo -->
    <div class="flex items-center gap-3 px-5 py-4 border-b border-[#30363D]">
      <svg class="w-8 h-8 text-[#1D63ED]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M13.983 11.078h2.119a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.119a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m-2.954-5.43h2.118a.186.186 0 00.186-.186V3.574a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m0 2.716h2.118a.187.187 0 00.186-.186V6.29a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.887c0 .102.082.185.185.186m-2.93 0h2.12a.186.186 0 00.184-.186V6.29a.185.185 0 00-.185-.185H8.1a.185.185 0 00-.185.185v1.887c0 .102.083.185.185.186m-2.964 0h2.119a.186.186 0 00.185-.186V6.29a.185.185 0 00-.185-.185H5.136a.186.186 0 00-.186.185v1.887c0 .102.084.185.186.186m5.893 2.715h2.118a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m-2.93 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.184.185v1.888c0 .102.083.185.185.185m-2.964 0h2.119a.185.185 0 00.185-.185V9.006a.185.185 0 00-.185-.186h-2.12a.186.186 0 00-.184.186v1.887c0 .102.083.185.185.185m-2.92 0h2.12a.186.186 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185M23.763 9.89c-.065-.051-.672-.51-1.954-.51-.338.001-.676.03-1.01.087-.248-1.7-1.653-2.53-1.716-2.566l-.344-.199-.226.327c-.284.438-.49.922-.612 1.43-.23.97-.09 1.882.403 2.661-.595.332-1.55.413-1.744.42H.751a.751.751 0 00-.75.748 11.376 11.376 0 00.692 4.062c.545 1.428 1.355 2.48 2.41 3.124 1.18.723 3.1 1.137 5.275 1.137.983.003 1.963-.086 2.93-.266a12.248 12.248 0 003.823-1.389c.98-.567 1.86-1.288 2.61-2.136 1.252-1.418 1.998-2.997 2.553-4.4h.221c1.372 0 2.215-.549 2.68-1.009.309-.293.55-.65.707-1.046l.098-.288z"/>
      </svg>
      <div>
        <p class="text-sm font-semibold text-white leading-tight">DockerPanel</p>
        <p class="text-xs text-[#8B949E] leading-tight">Local Manager</p>
      </div>
    </div>

    <!-- Daemon status -->
    <div
      class="mx-3 mt-3 mb-1 px-3 py-2 rounded-lg flex items-center gap-2"
      :class="daemonStatus === 'running'
        ? 'bg-green-500/10 border border-green-500/20'
        : 'bg-red-500/10 border border-red-500/20'"
    >
      <span
        class="w-2 h-2 rounded-full flex-shrink-0"
        :class="daemonStatus === 'running' ? 'bg-green-400 pulse-dot badge-running' : 'bg-red-400'"
      />
      <span
        class="text-xs font-medium"
        :class="daemonStatus === 'running' ? 'text-green-400' : 'text-red-400'"
      >
        {{ daemonStatus === 'running' ? 'Daemon Running' : 'Disconnected' }}
      </span>
    </div>

    <!-- Nav -->
    <nav class="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto">
      <p class="text-[10px] font-semibold text-[#8B949E] uppercase tracking-widest px-3 pt-3 pb-1">Main</p>

      <NuxtLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="nav-item flex items-center gap-3 px-3 py-2 rounded-r-md text-sm cursor-pointer"
        :class="isActive(item.path) ? 'active text-white' : 'text-[#8B949E]'"
      >
        <!-- Overview -->
        <svg v-if="item.icon === 'grid'" class="w-4 h-4" :class="isActive(item.path) ? 'text-[#1D63ED]' : ''" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
        </svg>
        <!-- Containers -->
        <svg v-else-if="item.icon === 'box'" class="w-4 h-4" :class="isActive(item.path) ? 'text-[#1D63ED]' : ''" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
        </svg>
        <!-- Images -->
        <svg v-else-if="item.icon === 'monitor'" class="w-4 h-4" :class="isActive(item.path) ? 'text-[#1D63ED]' : ''" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
        </svg>
        <!-- Volumes -->
        <svg v-else-if="item.icon === 'database'" class="w-4 h-4" :class="isActive(item.path) ? 'text-[#1D63ED]' : ''" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <ellipse cx="12" cy="5" rx="9" ry="3"/>
          <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
        </svg>
        <!-- Networks -->
        <svg v-else-if="item.icon === 'network'" class="w-4 h-4" :class="isActive(item.path) ? 'text-[#1D63ED]' : ''" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/>
          <path d="M12 7v4M12 11l-5 6M12 11l5 6"/>
        </svg>

        {{ item.label }}
      </NuxtLink>

      <p class="text-[10px] font-semibold text-[#8B949E] uppercase tracking-widest px-3 pt-4 pb-1">System</p>

      <NuxtLink
        v-for="item in systemItems"
        :key="item.path"
        :to="item.path"
        class="nav-item flex items-center gap-3 px-3 py-2 rounded-r-md text-sm cursor-pointer"
        :class="isActive(item.path) ? 'active text-white' : 'text-[#8B949E]'"
      >
        <svg class="w-4 h-4" :class="isActive(item.path) ? 'text-[#1D63ED]' : ''" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
        </svg>
        {{ item.label }}
      </NuxtLink>
    </nav>

    <!-- Footer -->
    <div class="border-t border-[#30363D] px-4 py-3 flex items-center gap-3">
      <div class="w-7 h-7 rounded-full bg-gradient-to-br from-[#1D63ED] to-purple-500 flex items-center justify-center text-xs font-bold text-white">A</div>
      <div class="flex-1 min-w-0">
        <p class="text-xs font-medium text-white truncate">admin</p>
        <p class="text-[10px] text-[#8B949E] truncate">unix:///var/run/docker.sock</p>
      </div>
    </div>
  </aside>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
* { font-family: 'Inter', sans-serif; }
@keyframes pulse-dot { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.pulse-dot { animation: pulse-dot 2s ease-in-out infinite; }
@keyframes ping-green {
  0%   { box-shadow: 0 0 0 0 rgba(34,197,94,0.4); }
  70%  { box-shadow: 0 0 0 6px rgba(34,197,94,0); }
  100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); }
}
.badge-running { animation: ping-green 2s ease-out infinite; }
.nav-item { border-left: 2px solid transparent; transition: all 0.15s; }
.nav-item.active { background: rgba(29,99,237,0.15); border-left: 2px solid #1D63ED; }
.nav-item:hover { background: rgba(255,255,255,0.04); }
</style>
