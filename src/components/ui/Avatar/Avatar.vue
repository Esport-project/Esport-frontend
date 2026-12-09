<script setup lang="ts">
import { computed, ref, watch } from 'vue'

export interface AvatarProps {
  name: string
  src?: string | null
  size?: 'xs' | 'sm' | 'md' | 'lg'
  loading?: boolean
}

const props = withDefaults(defineProps<AvatarProps>(), {
  src: null,
  size: 'md',
  loading: false,
})

const failed = ref(false)

watch(
  () => props.src,
  () => {
    failed.value = false
  },
)

const showImage = computed(() => Boolean(props.src) && !failed.value)

const initials = computed(() => {
  const words = props.name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()
})

const sizeClasses: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-6 w-6 text-caption',
  sm: 'h-8 w-8 text-caption',
  md: 'h-10 w-10 text-label',
  lg: 'h-12 w-12 text-label',
}
</script>

<template>
  <span
    v-if="loading"
    class="inline-block shrink-0 animate-pulse bg-surface-subtle motion-reduce:animate-none rounded-full"
    :class="sizeClasses[size]"
    role="status"
    :aria-label="`Ładowanie: ${name}`"
    data-testid="avatar-loading"
  />
  <span
    v-else
    class="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full"
    :class="[
      sizeClasses[size],
      showImage ? '' : 'border border-line-default bg-surface-subtle font-semibold text-fg-muted',
    ]"
    :role="showImage ? undefined : 'img'"
    :aria-label="showImage ? undefined : name"
    data-testid="avatar"
  >
    <img
      v-if="showImage"
      :src="src ?? undefined"
      :alt="name"
      class="h-full w-full object-cover"
      loading="lazy"
      @error="failed = true"
    />
    <span v-else aria-hidden="true">{{ initials }}</span>
  </span>
</template>
