<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { getCompetitions, getGames } from '@/api/competitions'
import type { Competition, CompetitionFormat, CompetitionStatus, Game, PaginationMeta } from '@/api/types'
import Alert from '@/components/ui/Alert.vue'
import Button from '@/components/ui/Button.vue'
import Checkbox from '@/components/ui/Checkbox.vue'
import CompetitionCard from '@/components/ui/CompetitionCard.vue'
import EmptyState from '@/components/ui/EmptyState/EmptyState.vue'
import Pagination from '@/components/ui/Pagination.vue'
import Select from '@/components/ui/Select.vue'

const perPage = 12

const formatOptions: { value: CompetitionFormat; label: string }[] = [
  { value: 'league', label: 'Liga' },
  { value: 'cup', label: 'Puchar' },
]

const statusOptions: { value: CompetitionStatus; label: string }[] = [
  { value: 'registration', label: 'Zapisy' },
  { value: 'in_progress', label: 'W trakcie' },
  { value: 'finished', label: 'Zakończone' },
]

const games = ref<Game[]>([])
const game = ref<string>('')
const formats = ref<CompetitionFormat[]>([])
const statuses = ref<CompetitionStatus[]>([])
const page = ref(1)

const competitions = ref<Competition[]>([])
const meta = ref<PaginationMeta | null>(null)
const loading = ref(true)
const error = ref(false)
let lastRequest = 0

const gameOptions = computed(() => [
  { value: '', label: 'Wszystkie gry' },
  ...games.value.map((item) => ({ value: item.slug, label: item.name })),
])

const hasFilters = computed(() => !!game.value || formats.value.length > 0 || statuses.value.length > 0)

function toggle<T>(list: T[], value: T) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

function clearFilters() {
  game.value = ''
  formats.value = []
  statuses.value = []
}

async function load() {
  const request = ++lastRequest
  loading.value = true
  error.value = false
  try {
    const result = await getCompetitions({
      game: game.value,
      format: formats.value,
      status: statuses.value,
      page: page.value,
      per_page: perPage,
    })
    if (request !== lastRequest) return
    competitions.value = result.data
    meta.value = result.meta
  } catch {
    if (request !== lastRequest) return
    error.value = true
  } finally {
    if (request === lastRequest) loading.value = false
  }
}

function changePage(next: number) {
  page.value = next
  window.scrollTo?.({ top: 0, behavior: 'smooth' })
}

watch([game, formats, statuses], () => {
  if (page.value === 1) load()
  else page.value = 1
})

watch(page, load)

onMounted(async () => {
  load()
  try {
    games.value = await getGames()
  } catch {
    games.value = []
  }
})

const chipClasses = (active: boolean) => [
  'inline-flex h-11 shrink-0 items-center rounded-full border px-4 text-label whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus',
  active
    ? 'border-brand-default bg-brand-subtle text-brand-fg'
    : 'border-line-default bg-surface-default text-fg-secondary hover:border-line-strong hover:text-fg-primary',
]
</script>

<template>
  <h1 class="text-h1">Rozgrywki</h1>
  <p class="mt-1 text-body text-fg-secondary">Ligi i turnieje, do których możesz zgłosić drużynę.</p>

  <div class="-mx-4 mt-4 overflow-x-auto px-4 [scrollbar-width:none] lg:hidden">
    <div class="flex min-w-max gap-2" role="group" aria-label="Filtry rozgrywek">
      <button
        v-for="option in gameOptions"
        :key="`game-${option.value}`"
        type="button"
        :class="chipClasses(game === option.value)"
        :aria-pressed="game === option.value"
        @click="game = option.value"
      >
        {{ option.label }}
      </button>
      <span class="mx-1 w-px shrink-0 bg-line-default" aria-hidden="true" />
      <button
        v-for="option in formatOptions"
        :key="`format-${option.value}`"
        type="button"
        :class="chipClasses(formats.includes(option.value))"
        :aria-pressed="formats.includes(option.value)"
        @click="formats = toggle(formats, option.value)"
      >
        {{ option.label }}
      </button>
      <span class="mx-1 w-px shrink-0 bg-line-default" aria-hidden="true" />
      <button
        v-for="option in statusOptions"
        :key="`status-${option.value}`"
        type="button"
        :class="chipClasses(statuses.includes(option.value))"
        :aria-pressed="statuses.includes(option.value)"
        @click="statuses = toggle(statuses, option.value)"
      >
        {{ option.label }}
      </button>
    </div>
  </div>

  <div class="mt-6 flex gap-8">
    <aside class="hidden w-64 shrink-0 flex-col gap-6 lg:flex" aria-label="Filtry rozgrywek">
      <Select v-model="game" label="Gra" :options="gameOptions" name="game" />
      <fieldset class="flex flex-col gap-2">
        <legend class="mb-2 text-label text-fg-primary">Format</legend>
        <Checkbox
          v-for="option in formatOptions"
          :key="option.value"
          :label="option.label"
          :model-value="formats.includes(option.value)"
          @update:model-value="formats = toggle(formats, option.value)"
        />
      </fieldset>
      <fieldset class="flex flex-col gap-2">
        <legend class="mb-2 text-label text-fg-primary">Status</legend>
        <Checkbox
          v-for="option in statusOptions"
          :key="option.value"
          :label="option.label"
          :model-value="statuses.includes(option.value)"
          @update:model-value="statuses = toggle(statuses, option.value)"
        />
      </fieldset>
      <Button v-if="hasFilters" variant="ghost" size="sm" @click="clearFilters">Wyczyść filtry</Button>
    </aside>

    <section class="min-w-0 flex-1" aria-label="Lista rozgrywek" :aria-busy="loading">
      <Alert
        v-if="error"
        tone="danger"
        title="Nie udało się wczytać rozgrywek"
        action-label="Spróbuj ponownie"
        @action="load"
      >
        Sprawdź połączenie z internetem i spróbuj jeszcze raz.
      </Alert>
      <div v-else-if="loading" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <CompetitionCard v-for="index in 6" :key="index" loading :class="index > 3 && 'hidden md:flex'" />
      </div>
      <EmptyState
        v-else-if="competitions.length === 0"
        title="Brak rozgrywek dla wybranych filtrów"
        description="Zmień filtry albo wyczyść je, żeby zobaczyć wszystkie rozgrywki."
      >
        <template v-if="hasFilters" #actions>
          <Button variant="secondary" @click="clearFilters">Wyczyść filtry</Button>
        </template>
      </EmptyState>
      <template v-else>
        <ul class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <li v-for="competition in competitions" :key="competition.id" class="flex">
            <CompetitionCard :competition="competition" class="w-full" />
          </li>
        </ul>
        <Pagination v-if="meta" :meta="meta" label="Strony rozgrywek" class="mt-6" @change="changePage" />
      </template>
    </section>
  </div>
</template>
