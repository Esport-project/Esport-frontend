import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { BracketMatch as BracketMatchData } from '../../api/types'
import BracketMatch from './BracketMatch.vue'

function team(id: number, name: string) {
  return { id, name, short_name: name.slice(0, 3).toUpperCase(), logo_url: null, is_followed: false }
}

function match(overrides: Partial<BracketMatchData> = {}): BracketMatchData {
  return {
    id: 1,
    position: 1,
    home_team: team(1, 'Husaria'),
    away_team: team(2, 'Wilki'),
    home_score: null,
    away_score: null,
    status: 'scheduled',
    winner_team_id: null,
    next_match_id: 5,
    scheduled_at: '2026-12-12T17:00:00Z',
    ...overrides,
  }
}

function mountMatch(props: Record<string, unknown>) {
  return mount(BracketMatch, { props, global: { stubs: { RouterLink: RouterLinkStub } } })
}

function names(wrapper: ReturnType<typeof mountMatch>) {
  return wrapper.findAll('li').map((row) => row.find('span').text())
}

describe('BracketMatch', () => {
  it('pokazuje obie drużyny i datę meczu, który się jeszcze nie odbył', () => {
    const wrapper = mountMatch({ match: match() })
    expect(names(wrapper)).toEqual(['Husaria', 'Wilki'])
    expect(wrapper.text()).toContain('12 gru, 18:00')
    expect(wrapper.find('.font-mono').exists()).toBe(false)
  })

  it('pokazuje wskaźnik na żywo i aktualny wynik', () => {
    const wrapper = mountMatch({ match: match({ status: 'live', home_score: 1, away_score: 0 }) })
    expect(wrapper.find('[data-testid="live-indicator"]').exists()).toBe(true)
    expect(wrapper.findAll('.font-mono').map((score) => score.text())).toEqual(['1', '0'])
  })

  it('wyróżnia zwycięzcę pogrubieniem, ikoną i tekstem dla czytnika', () => {
    const wrapper = mountMatch({
      match: match({ status: 'finished', home_score: 1, away_score: 2, winner_team_id: 2 }),
    })
    const [home, away] = wrapper.findAll('li')
    expect(away.attributes('data-winner')).toBe('true')
    expect(away.find('span').classes()).toContain('font-bold')
    expect(away.find('svg').exists()).toBe(true)
    expect(away.text()).toContain('zwycięzca')
    expect(home.attributes('data-winner')).toBeUndefined()
    expect(home.find('svg').exists()).toBe(false)
    expect(wrapper.text()).toContain('Zakończony')
  })

  it('pokazuje "Do ustalenia", gdy drużyna jeszcze nie awansowała', () => {
    const wrapper = mountMatch({ match: match({ away_team: null }) })
    expect(names(wrapper)).toEqual(['Husaria', 'Do ustalenia'])
    expect(wrapper.attributes('aria-label')).toBe('Mecz Husaria - Do ustalenia')
  })

  it('pokazuje wolny los bez wyniku', () => {
    const wrapper = mountMatch({ match: match({ status: 'finished', away_team: null, winner_team_id: 1 }) })
    expect(names(wrapper)).toEqual(['Husaria', 'Wolny los'])
    expect(wrapper.find('.font-mono').exists()).toBe(false)
    expect(wrapper.findAll('li')[0].attributes('data-winner')).toBe('true')
  })

  it('pokazuje status sporu i czekania na potwierdzenie', () => {
    expect(mountMatch({ match: match({ status: 'disputed', home_score: 2, away_score: 1 }) }).text()).toContain(
      'Spór o wynik',
    )
    expect(
      mountMatch({ match: match({ status: 'awaiting_confirmation', home_score: 2, away_score: 1 }) }).text(),
    ).toContain('Czeka na potwierdzenie')
  })

  it('jest linkiem, gdy dostaje adres', () => {
    const wrapper = mountMatch({ match: match(), to: '/mecze/1' })
    expect(wrapper.findComponent(RouterLinkStub).props('to')).toBe('/mecze/1')
  })

  it('bez adresu jest zwykłym elementem', () => {
    const wrapper = mountMatch({ match: match() })
    expect(wrapper.element.tagName).toBe('ARTICLE')
  })

  it('pokazuje szkielet podczas ładowania', () => {
    const wrapper = mountMatch({ loading: true })
    expect(wrapper.find('[role="status"]').text()).toBe('Ładowanie meczu')
    expect(wrapper.findAll('li')).toHaveLength(0)
  })
})
