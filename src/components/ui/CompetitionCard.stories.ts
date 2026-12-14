import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CompetitionCard from './CompetitionCard.vue'

const base = {
  id: 3,
  name: 'Liga Witelona CS2: zima 2026',
  game: { id: 1, name: 'Counter-Strike 2', slug: 'cs2', logo_url: null },
  format: 'league' as const,
  status: 'registration' as const,
  teams_count: 12,
  min_teams: 4,
  max_teams: 16,
  registration_ends_at: '2026-12-20T22:00:00Z',
  starts_at: '2026-12-28T16:00:00Z',
}

const meta = {
  title: 'UI/CompetitionCard',
  component: CompetitionCard,
  args: { competition: base },
  decorators: [() => ({ template: '<div class="max-w-sm"><story /></div>' })],
} satisfies Meta<typeof CompetitionCard>

export default meta
type Story = StoryObj<typeof meta>

export const League: Story = {}

export const Cup: Story = {
  args: {
    competition: {
      ...base,
      name: 'Puchar Rektora Valorant',
      game: { id: 2, name: 'Valorant', slug: 'valorant', logo_url: null },
      format: 'cup',
      status: 'in_progress',
      teams_count: 8,
      max_teams: 8,
    },
  },
}

export const Finished: Story = {
  args: { competition: { ...base, status: 'finished', teams_count: 16 } },
}

export const Loading: Story = {
  args: { competition: undefined, loading: true },
}
