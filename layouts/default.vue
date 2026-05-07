<template>
  <div class="flex h-screen w-screen overflow-hidden bg-[#0D1117] text-gray-200">
    <AppSidebar />
    <main class="flex-1 flex flex-col overflow-hidden">
      <slot />
    </main>
  </div>
</template>
