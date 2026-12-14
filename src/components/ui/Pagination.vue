<script setup lang="ts">
import { computed } from 'vue'
import type { PaginationMeta } from '../../api/types'

const props = withDefaults(
  defineProps<{
    meta: PaginationMeta
    label?: string
  }>(),
  {
    label: 'Stronicowanie',
  },
)

const emit = defineEmits<{
  change: [page: number]
}>()

const current = computed(() => props.meta.current_page)
const last = computed(() => props.meta.last_page)

const pages = computed<(number | 'gap')[]>(() => {
  const visible = new Set([1, last.value, current.value - 1, current.value, current.value + 1])
  const sorted = [...visible].filter((page) => page >= 1 && page <= last.value).sort((a, b) => a - b)
  const result: (number | 'gap')[] = []
  sorted.forEach((page, index) => {
    const previous = sorted[index - 1]
    if (previous !== undefined && page - previous === 2) result.push(previous + 1)
    else if (previous !== undefined && page - previous > 2) result.push('gap')
    result.push(page)
  })
  return result
})

function go(page: number) {
  if (page < 1 || page > last.value || page === current.value) return
  emit('change', page)
}

const arrowClasses =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed disabled:text-fg-disabled enabled:text-fg-secondary enabled:hover:bg-surface-subtle enabled:hover:text-fg-primary'
</script>

<template>
  <nav v-if="last > 1" :aria-label="label" class="flex items-center justify-center gap-1">
    <button
      type="button"
      :class="arrowClasses"
      :disabled="current <= 1"
      aria-label="Poprzednia strona"
      @click="go(current - 1)"
    >
      <svg
        class="size-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m15 6-6 6 6 6" />
      </svg>
    </button>
    <ul class="hidden items-center gap-1 sm:flex">
      <li v-for="(page, index) in pages" :key="page === 'gap' ? `gap-${index}` : page">
        <span
          v-if="page === 'gap'"
          class="inline-flex size-11 items-center justify-center text-label text-fg-muted"
          aria-hidden="true"
          >...</span
        >
        <button
          v-else
          type="button"
          class="inline-flex size-11 items-center justify-center rounded-lg font-mono text-label transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
          :class="
            page === current
              ? 'bg-brand-default text-fg-on-brand'
              : 'text-fg-secondary hover:bg-surface-subtle hover:text-fg-primary'
          "
          :aria-current="page === current ? 'page' : undefined"
          :aria-label="`Strona ${page}`"
          @click="go(page)"
        >
          {{ page }}
        </button>
      </li>
    </ul>
    <p class="px-3 text-label text-fg-secondary sm:hidden">Strona {{ current }} z {{ last }}</p>
    <button
      type="button"
      :class="arrowClasses"
      :disabled="current >= last"
      aria-label="Następna strona"
      @click="go(current + 1)"
    >
      <svg
        class="size-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m9 6 6 6-6 6" />
      </svg>
    </button>
  </nav>
</template>
