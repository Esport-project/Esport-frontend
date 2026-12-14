<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import type { BracketMatch, TeamSummary } from '../../api/types'
import LiveIndicator from './LiveIndicator/LiveIndicator.vue'
import Skeleton from './Skeleton/Skeleton.vue'

const props = withDefaults(
  defineProps<{
    match?: BracketMatch
    to?: string
    loading?: boolean
  }>(),
  {
    match: undefined,
    to: undefined,
    loading: false,
  },
)

const statusLabels: Partial<Record<BracketMatch['status'], string>> = {
  awaiting_confirmation: 'Czeka na potwierdzenie',
  disputed: 'Spór o wynik',
  finished: 'Zakończony',
}

const isBye = computed(() => props.match?.status === 'finished' && (!props.match.home_team || !props.match.away_team))

const statusText = computed(() => {
  const match = props.match
  if (!match) return ''
  if (isBye.value) return 'Wolny los'
  if (match.status === 'scheduled') {
    return new Date(match.scheduled_at).toLocaleString('pl-PL', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Warsaw',
    })
  }
  return statusLabels[match.status] ?? ''
})

const showScore = computed(() => props.match?.status !== 'scheduled' && !isBye.value)

const rows = computed(() => {
  const match = props.match
  if (!match) return []
  return [
    { key: 'home', team: match.home_team, score: match.home_score },
    { key: 'away', team: match.away_team, score: match.away_score },
  ].map((row) => ({ ...row, winner: isWinner(row.team) }))
})

function isWinner(team: TeamSummary | null) {
  return !!team && props.match?.winner_team_id === team.id
}

const label = computed(() => {
  const match = props.match
  if (!match) return undefined
  const home = match.home_team?.name ?? 'Do ustalenia'
  const away = match.away_team?.name ?? 'Do ustalenia'
  return `Mecz ${home} - ${away}`
})
</script>

<template>
  <div
    v-if="loading || !match"
    class="flex w-full flex-col gap-3 rounded-lg border border-line-default bg-surface-default p-3"
  >
    <Skeleton :lines="3" height="1rem" label="Ładowanie meczu" />
  </div>
  <component
    :is="to ? RouterLink : 'article'"
    v-else
    :to="to"
    :aria-label="label"
    class="flex w-full flex-col gap-2 rounded-lg border bg-surface-default p-3 transition-colors"
    :class="[
      match.status === 'live' ? 'border-danger-line' : 'border-line-default',
      to &&
        'hover:border-line-strong hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus',
    ]"
  >
    <div class="flex h-4 items-center">
      <LiveIndicator v-if="match.status === 'live'" size="sm" />
      <span v-else class="text-caption" :class="match.status === 'disputed' ? 'text-warning-fg' : 'text-fg-muted'">{{
        statusText
      }}</span>
    </div>
    <ul class="flex flex-col gap-1">
      <li v-for="row in rows" :key="row.key" class="flex items-center gap-2" :data-winner="row.winner || undefined">
        <span
          class="min-w-0 flex-1 truncate text-body-sm"
          :class="
            !row.team
              ? 'italic text-fg-muted'
              : row.winner
                ? 'font-bold text-fg-primary'
                : match.winner_team_id
                  ? 'text-fg-secondary'
                  : 'text-fg-primary'
          "
        >
          {{ row.team?.name ?? (isBye ? 'Wolny los' : 'Do ustalenia') }}
        </span>
        <svg
          v-if="row.winner"
          class="size-4 shrink-0 text-success-fg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m5 12 5 5 9-10" />
        </svg>
        <span v-if="row.winner" class="sr-only">zwycięzca</span>
        <span
          v-if="showScore"
          class="w-6 shrink-0 text-right font-mono text-mono"
          :class="row.winner ? 'font-bold text-fg-primary' : 'text-fg-secondary'"
        >
          {{ row.score ?? '-' }}
        </span>
      </li>
    </ul>
  </component>
</template>
