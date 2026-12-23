<template>
  <header
    v-if="$slidev.nav.currentPage !== 1 && $slidev.nav.currentPage !== $slidev.nav.total"
    class="absolute top-4 right-6 flex items-center gap-2 opacity-80 pointer-events-none"
  >
    <img src="https://assets.csper.io/csper.webp" alt="Csper.io" class="h-6 w-auto" />
    <span class="text-sm font-semibold">csper.io</span>
  </header>
</template>
