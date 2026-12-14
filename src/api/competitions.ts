import { api } from './client'
import type { Competition, CompetitionFormat, CompetitionStatus, Game, Paginated, Resource } from './types'

export interface CompetitionFilters {
  game?: string | null
  format?: CompetitionFormat[]
  status?: CompetitionStatus[]
  page?: number
  per_page?: number
}

export async function getGames() {
  const { data } = await api.get<Resource<Game[]>>('/games')
  return data.data
}

export async function getCompetitions(filters: CompetitionFilters = {}) {
  const params = {
    game: filters.game || undefined,
    format: filters.format?.length ? filters.format : undefined,
    status: filters.status?.length ? filters.status : undefined,
    page: filters.page,
    per_page: filters.per_page,
  }
  const { data } = await api.get<Paginated<Competition>>('/competitions', { params })
  return data
}
