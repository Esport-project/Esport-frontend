import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { Competition } from '../../api/types'
import CompetitionCard from './CompetitionCard.vue'

function competition(overrides: Partial<Competition> = {}): Competition {
  return {
    id: 3,
    name: 'Liga Witelona CS2',
    game: { id: 1, name: 'Counter-Strike 2', slug: 'cs2', logo_url: null },
    format: 'league',
    status: 'registration',
    teams_count: 12,
    min_teams: 4,
    max_teams: 16,
    registration_ends_at: '2026-12-20T22:00:00Z',
    starts_at: '2026-12-28T16:00:00Z',
    ...overrides,
  }
}

function mountCard(props: Record<string, unknown>) {
  return mount(CompetitionCard, { props, global: { stubs: { RouterLink: RouterLinkStub } } })
}

describe('CompetitionCard', () => {
  it('pokazuje nazwę, grę, status, format i liczbę drużyn', () => {
    const wrapper = mountCard({ competition: competition() })
    expect(wrapper.find('h3').text()).toBe('Liga Witelona CS2')
    expect(wrapper.text()).toContain('Counter-Strike 2')
    expect(wrapper.text()).toContain('Zapisy')
    expect(wrapper.text()).toContain('Liga')
    expect(wrapper.text()).toContain('12 / 16')
  })

  it('pokazuje termin zapisów, gdy zapisy trwają', () => {
    const wrapper = mountCard({ competition: competition() })
    expect(wrapper.text()).toContain('Zapisy do 20 gru')
  })

  it('pokazuje, że zapisy są zamknięte', () => {
    const wrapper = mountCard({ competition: competition({ status: 'in_progress' }) })
    expect(wrapper.text()).toContain('W trakcie')
    expect(wrapper.text()).toContain('Zapisy zamknięte 20 gru')
  })

  it('prowadzi do strony ligi', () => {
    const wrapper = mountCard({ competition: competition() })
    expect(wrapper.findComponent(RouterLinkStub).props('to')).toBe('/ligi/3')
  })

  it('prowadzi do drabinki pucharu', () => {
    const wrapper = mountCard({ competition: competition({ format: 'cup', status: 'finished' }) })
    expect(wrapper.findComponent(RouterLinkStub).props('to')).toBe('/turnieje/3')
    expect(wrapper.text()).toContain('Puchar')
    expect(wrapper.text()).toContain('Zakończone')
  })

  it('link ma nazwę rozgrywek dla czytnika ekranu', () => {
    const wrapper = mountCard({ competition: competition() })
    expect(wrapper.findComponent(RouterLinkStub).text()).toBe('Szczegóły: Liga Witelona CS2')
  })

  it('pokazuje logo gry, gdy jest dostępne', () => {
    const wrapper = mountCard({
      competition: competition({ game: { id: 1, name: 'Counter-Strike 2', slug: 'cs2', logo_url: '/cs2.png' } }),
    })
    expect(wrapper.find('img').attributes('src')).toBe('/cs2.png')
  })

  it('bez logo pokazuje skrót gry', () => {
    const wrapper = mountCard({ competition: competition() })
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toContain('CS2')
  })

  it('pokazuje szkielet podczas ładowania', () => {
    const wrapper = mountCard({ loading: true })
    expect(wrapper.find('h3').exists()).toBe(false)
    expect(wrapper.text()).toContain('Ładowanie rozgrywek')
  })
})
