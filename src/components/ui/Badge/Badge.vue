<script setup lang="ts">
export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'

export interface BadgeProps {
  label: string
  tone?: BadgeTone
}

withDefaults(defineProps<BadgeProps>(), {
  tone: 'neutral',
})

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'border-line-default bg-surface-subtle text-fg-secondary',
  brand: 'border-transparent bg-brand-subtle text-brand-fg',
  success: 'border-success-line bg-success-bg text-success-fg',
  warning: 'border-warning-line bg-warning-bg text-warning-fg',
  danger: 'border-danger-line bg-danger-bg text-danger-fg',
  info: 'border-info-line bg-info-bg text-info-fg',
}
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-semibold text-caption"
    :class="toneClasses[tone]"
    data-testid="badge"
  >
    <span v-if="$slots.icon" class="inline-flex h-3 w-3 shrink-0" aria-hidden="true" data-testid="badge-icon">
      <slot name="icon" />
    </span>
    <span>{{ label }}</span>
  </span>
</template>
