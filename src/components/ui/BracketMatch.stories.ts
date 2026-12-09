import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BracketMatch from './BracketMatch.vue'

const husaria = { id: 1, name: 'Husaria Esports', short_name: 'HUS', logo_url: null, is_followed: false }
const wilki = { id: 2, name: 'Wilki z Legnicy', short_name: 'WIL', logo_url: null, is_followed: false }

const base = {
  id: 1,
  position: 1,
  home_team: husaria,
  away_team: wilki,
  home_score: null,
  away_score: null,
  status: 'scheduled' as const,
  winner_team_id: null,
  next_match_id: 5,
  scheduled_at: '2026-12-12T17:00:00Z',
}

const meta = {
  title: 'UI/BracketMatch',
  component: BracketMatch,
  args: { match: base },
  decorators: [() => ({ template: '<div class="w-64"><story /></div>' })],
} satisfies Meta<typeof BracketMatch>

export default meta
type Story = StoryObj<typeof meta>

export const Pending: Story = {}

export const Live: Story = {
  args: { match: { ...base, status: 'live', home_score: 1, away_score: 1 } },
}

export const Finished: Story = {
  args: { match: { ...base, status: 'finished', home_score: 2, away_score: 1, winner_team_id: 1 } },
}

export const Disputed: Story = {
  args: { match: { ...base, status: 'disputed', home_score: 2, away_score: 0 } },
}

export const WaitingForTeam: Story = {
  args: { match: { ...base, away_team: null } },
}

export const Bye: Story = {
  args: { match: { ...base, status: 'finished', away_team: null, winner_team_id: 1 } },
}

export const Clickable: Story = {
  args: { match: { ...base, status: 'finished', home_score: 0, away_score: 2, winner_team_id: 2 }, to: '/mecze/1' },
}

export const Loading: Story = {
  args: { match: undefined, loading: true },
}
