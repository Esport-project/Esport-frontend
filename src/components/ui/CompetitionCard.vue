<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import type { Competition, CompetitionStatus } from '../../api/types'
import Skeleton from './Skeleton/Skeleton.vue'

const props = withDefaults(
  defineProps<{
    competition?: Competition
    loading?: boolean
  }>(),
  {
    competition: undefined,
    loading: false,
  },
)

const statuses: Record<CompetitionStatus, { label: string; classes: string }> = {
  draft: { label: 'Szkic', classes: 'border-line-default bg-surface-subtle text-fg-secondary' },
  registration: { label: 'Zapisy', classes: 'border-success-line bg-success-bg text-success-fg' },
  in_progress: { label: 'W trakcie', classes: 'border-info-line bg-info-bg text-info-fg' },
  finished: { label: 'Zakończone', classes: 'border-line-default bg-surface-subtle text-fg-secondary' },
}

const status = computed(() => (props.competition ? statuses[props.competition.status] : undefined))

const formatLabel = computed(() => (props.competition?.format === 'cup' ? 'Puchar' : 'Liga'))

const detailsPath = computed(() => {
  const competition = props.competition
  if (!competition) return '/'
  return competition.format === 'cup' ? `/turnieje/${competition.id}` : `/ligi/${competition.id}`
})

const gameInitials = computed(() => props.competition?.game.slug.slice(0, 3).toUpperCase() ?? '')

const deadline = computed(() => {
  const competition = props.competition
  if (!competition) return ''
  const date = new Date(competition.registration_ends_at).toLocaleDateString('pl-PL', {
    day: 'numeric',
    month: 'short',
    timeZone: 'Europe/Warsaw',
  })
  return competition.status === 'registration' ? `Zapisy do ${date}` : `Zapisy zamknięte ${date}`
})
</script>

<template>
  <div
    v-if="loading || !competition"
    class="flex flex-col gap-4 rounded-lg border border-line-default bg-surface-default p-4"
  >
    <Skeleton variant="rect" width="2.5rem" height="2.5rem" label="Ładowanie rozgrywek" />
    <Skeleton :lines="3" label="" />
  </div>
  <article v-else class="flex flex-col gap-4 rounded-lg border border-line-default bg-surface-default p-4">
    <div class="flex items-start gap-3">
      <img
        v-if="competition.game.logo_url"
        :src="competition.game.logo_url"
        alt=""
        class="size-10 shrink-0 rounded-md object-cover"
      />
      <span
        v-else
        class="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-brand-subtle font-mono text-caption text-brand-fg"
        aria-hidden="true"
      >
        {{ gameInitials }}
      </span>
      <div class="min-w-0 flex-1">
        <h3 class="text-h3 text-fg-primary">{{ competition.name }}</h3>
        <p class="text-body-sm text-fg-secondary">{{ competition.game.name }}</p>
      </div>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <span class="inline-flex h-6 items-center rounded-full border px-2.5 text-caption" :class="status?.classes">{{
        status?.label
      }}</span>
      <span
        class="inline-flex h-6 items-center rounded-full border border-line-default px-2.5 text-caption text-fg-secondary"
        >{{ formatLabel }}</span
      >
    </div>
    <dl class="grid grid-cols-2 gap-2 text-body-sm">
      <div>
        <dt class="text-caption text-fg-muted">Drużyny</dt>
        <dd class="font-mono text-mono text-fg-primary">{{ competition.teams_count }} / {{ competition.max_teams }}</dd>
      </div>
      <div>
        <dt class="text-caption text-fg-muted">Termin</dt>
        <dd class="text-fg-primary">{{ deadline }}</dd>
      </div>
    </dl>
    <RouterLink
      :to="detailsPath"
      class="mt-auto inline-flex h-11 items-center justify-center rounded-lg border border-line-strong bg-surface-default px-5 text-label text-fg-primary transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
    >
      Szczegóły<span class="sr-only">: {{ competition.name }}</span>
    </RouterLink>
  </article>
</template>
