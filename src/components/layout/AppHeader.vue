<script setup lang="ts">
import { useRoute } from 'vue-router'
import type { User } from '@/api/types'
import Button from '@/components/ui/Button.vue'
import AppLogo from './AppLogo.vue'
import { initials, roleLabel } from './account'
import { navItems } from './navItems'

withDefaults(defineProps<{ user?: User | null }>(), { user: null })

defineEmits<{ 'sign-in': [] }>()

const route = useRoute()
</script>

<template>
  <header
    class="sticky top-0 z-10 border-b border-line-default bg-surface-canvas/80 backdrop-blur-xl backdrop-saturate-150"
  >
    <div class="mx-auto flex h-13 w-full max-w-260 items-center justify-between gap-6 px-4 lg:px-10">
      <AppLogo />
      <nav aria-label="Menu główne" class="hidden items-center gap-9 lg:flex">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :aria-current="route.meta.section === item.section ? 'page' : undefined"
          class="rounded-md text-body-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-line-focus"
          :class="
            route.meta.section === item.section ? 'font-medium text-fg-primary' : 'text-fg-muted hover:text-fg-primary'
          "
        >
          {{ item.label }}
        </RouterLink>
      </nav>
      <RouterLink
        v-if="user"
        to="/profil"
        :aria-label="`Profil: ${user.name}`"
        :title="`${user.name}, ${roleLabel(user)}`"
        class="flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
      >
        <img v-if="user.avatar_url" :src="user.avatar_url" alt="" class="size-8 rounded-full object-cover" />
        <span
          v-else
          class="flex size-8 items-center justify-center rounded-full bg-surface-subtle text-caption text-fg-primary"
        >
          {{ initials(user.name) }}
        </span>
      </RouterLink>
      <Button v-else variant="secondary" size="sm" @click="$emit('sign-in')">Zaloguj się</Button>
    </div>
  </header>
</template>
