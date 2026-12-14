<script setup lang="ts">
import { useRoute } from 'vue-router'
import { navItems } from './navItems'

const route = useRoute()
</script>

<template>
  <nav
    aria-label="Menu główne"
    class="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-line-default bg-surface-canvas/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150 lg:hidden"
  >
    <RouterLink
      v-for="item in navItems"
      :key="item.to"
      :to="item.to"
      :aria-current="route.meta.section === item.section ? 'page' : undefined"
      class="relative flex h-14 items-center justify-center text-caption focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-focus"
      :class="route.meta.section === item.section ? 'font-semibold text-fg-primary' : 'text-fg-muted'"
    >
      <span
        v-if="route.meta.section === item.section"
        data-test="indicator"
        class="absolute top-2 left-1/2 size-1 -translate-x-1/2 rounded-full bg-fg-primary"
        aria-hidden="true"
      />
      {{ item.label }}
    </RouterLink>
  </nav>
</template>
