<script setup lang="ts">
import { computed } from 'vue'

export interface CardProps {
  variant?: 'default' | 'interactive'
  selected?: boolean
  disabled?: boolean
  as?: string
}

const props = withDefaults(defineProps<CardProps>(), {
  variant: 'default',
  selected: false,
  disabled: false,
  as: 'div',
})

const emit = defineEmits<{
  (e: 'click', event: MouseEvent | KeyboardEvent): void
}>()

const isInteractive = computed(() => props.variant === 'interactive')

const classes = computed(() => {
  const base = 'relative rounded-2xl bg-surface-default p-5 text-fg-primary transition-shadow'
  if (!isInteractive.value) return [base]

  return [
    base,
    'cursor-pointer select-none',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus',
    props.disabled
      ? 'cursor-not-allowed opacity-50'
      : props.selected
        ? 'ring-2 ring-brand-default'
        : 'hover:shadow-lg',
  ]
})

function onClick(event: MouseEvent) {
  if (!isInteractive.value || props.disabled) return
  emit('click', event)
}

function onKeydown(event: KeyboardEvent) {
  if (!isInteractive.value || props.disabled) return
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('click', event)
  }
}
</script>

<template>
  <component
    :is="as"
    :class="classes"
    :role="isInteractive ? 'button' : undefined"
    :tabindex="isInteractive ? (disabled ? -1 : 0) : undefined"
    :aria-pressed="isInteractive ? selected : undefined"
    :aria-disabled="isInteractive && disabled ? true : undefined"
    @click="onClick"
    @keydown="onKeydown"
  >
    <svg
      v-if="isInteractive && selected"
      class="absolute right-3 top-3 h-5 w-5 text-brand-fg"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      data-testid="card-selected-icon"
    >
      <path
        fill-rule="evenodd"
        d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0L3.3 9.7a1 1 0 1 1 1.4-1.4l3.8 3.8 6.8-6.8a1 1 0 0 1 1.4 0Z"
        clip-rule="evenodd"
      />
    </svg>

    <div v-if="$slots.header" class="mb-3 text-h3">
      <slot name="header" />
    </div>
    <slot />
    <div v-if="$slots.footer" class="mt-4 border-t border-line-default pt-4 text-body-sm text-fg-muted">
      <slot name="footer" />
    </div>
  </component>
</template>
