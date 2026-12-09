<script setup lang="ts">
import { computed, ref, watch } from 'vue'

export interface TeamLogoProps {
  name: string
  shortName?: string
  src?: string | null
  size?: 'xs' | 'sm' | 'md' | 'lg'
  loading?: boolean
}

const props = withDefaults(defineProps<TeamLogoProps>(), {
  shortName: undefined,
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

const fallbackText = computed(() => {
  const source = (props.shortName ?? props.name).trim()
  return source ? source.slice(0, 3).toUpperCase() : '?'
})

const sizeClasses: Record<NonNullable<TeamLogoProps['size']>, string> = {
  xs: 'h-6 w-6 text-caption',
  sm: 'h-8 w-8 text-caption',
  md: 'h-12 w-12 text-label',
  lg: 'h-16 w-16 text-label',
}
</script>

<template>
  <span
    v-if="loading"
    class="inline-block shrink-0 animate-pulse bg-surface-subtle motion-reduce:animate-none rounded-md"
    :class="sizeClasses[size]"
    role="status"
    :aria-label="`Ładowanie: ${name}`"
    data-testid="team-logo-loading"
  />
  <span
    v-else
    class="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md"
    :class="[
      sizeClasses[size],
      showImage ? '' : 'border border-line-default bg-surface-subtle font-semibold text-fg-muted',
    ]"
    :role="showImage ? undefined : 'img'"
    :aria-label="showImage ? undefined : name"
    data-testid="team-logo"
  >
    <img
      v-if="showImage"
      :src="src ?? undefined"
      :alt="name"
      class="h-full w-full object-contain"
      loading="lazy"
      @error="failed = true"
    />
    <span v-else aria-hidden="true">{{ fallbackText }}</span>
  </span>
</template>
