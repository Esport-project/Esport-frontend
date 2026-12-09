import { describe, expect, it } from 'vitest'
import { getCompetitions, getGames } from './competitions'

describe('API rozgrywek', () => {
  it('pobiera listę gier', async () => {
    const games = await getGames()
    expect(games.map((game) => game.slug)).toEqual(['cs2', 'valorant', 'lol'])
  })

  it('pobiera rozgrywki ze stronicowaniem', async () => {
    const result = await getCompetitions({ per_page: 3, page: 2 })
    expect(result.data).toHaveLength(3)
    expect(result.meta.current_page).toBe(2)
  })

  it('wysyła filtry gry, formatu i statusu', async () => {
    const result = await getCompetitions({ game: 'cs2', format: ['league'], status: ['in_progress'] })
    expect(result.data.map((competition) => competition.id)).toEqual([1])
  })

  it('pomija puste filtry', async () => {
    const all = await getCompetitions()
    const empty = await getCompetitions({ game: null, format: [], status: [] })
    expect(empty.meta.total).toBe(all.meta.total)
  })
})
