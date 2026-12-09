<script setup lang="ts">
import type { User } from '@/api/types'
import AppHeader from './AppHeader.vue'
import BottomNav from './BottomNav.vue'

withDefaults(defineProps<{ user?: User | null }>(), { user: null })

defineEmits<{ 'sign-in': [] }>()
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader :user="user" @sign-in="$emit('sign-in')" />
    <main class="mx-auto w-full max-w-260 flex-1 px-4 pt-6 pb-24 lg:px-10 lg:pt-18 lg:pb-16">
      <slot />
    </main>
    <BottomNav />
  </div>
</template>
