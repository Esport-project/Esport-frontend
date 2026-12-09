<script setup lang="ts">
import { computed } from 'vue'

export interface EmptyStateProps {
  title: string
  description?: string
  headingLevel?: 2 | 3 | 4
}

const props = withDefaults(defineProps<EmptyStateProps>(), {
  description: undefined,
  headingLevel: 2,
})

const headingTag = computed(() => `h${props.headingLevel}`)
</script>

<template>
  <section class="flex flex-col items-center gap-3 px-4 py-10 text-center">
    <div v-if="$slots.icon" class="text-fg-muted" aria-hidden="true">
      <slot name="icon" />
    </div>
    <component :is="headingTag" class="text-h2 text-fg-primary">
      {{ title }}
    </component>
    <p v-if="description" class="max-w-md text-body text-fg-muted">
      {{ description }}
    </p>
    <div v-if="$slots.actions" class="mt-2 flex flex-wrap justify-center gap-2">
      <slot name="actions" />
    </div>
  </section>
</template>
