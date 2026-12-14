import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { apiUrl } from '@/api/client'
import { server } from '@/mocks/server'
import CompetitionsView from './CompetitionsView.vue'

type ViewWrapper = ReturnType<typeof mount<typeof CompetitionsView>>

async function settle(wrapper: ViewWrapper) {
  await flushPromises()
  await vi.waitFor(() => expect(wrapper.find('[aria-busy="false"]').exists()).toBe(true), { timeout: 3000 })
  await flushPromises()
}

async function mountView() {
  const wrapper = mount(CompetitionsView, { global: { stubs: { RouterLink: RouterLinkStub } } })
  await settle(wrapper)
  await vi.waitFor(() => expect(wrapper.findAll('button[aria-pressed]').length).toBeGreaterThan(6), { timeout: 3000 })
  return wrapper
}

function cardNames(wrapper: ViewWrapper) {
  return wrapper.findAll('h3').map((heading) => heading.text())
}

function chip(wrapper: ViewWrapper, label: string) {
  const button = wrapper.findAll('button[aria-pressed]').find((item) => item.text() === label)
  if (!button) throw new Error(`Brak filtra ${label}`)
  return button
}

describe('CompetitionsView', () => {
  it('pokazuje szkielety kart podczas ładowania', () => {
    const wrapper = mount(CompetitionsView, { global: { stubs: { RouterLink: RouterLinkStub } } })
    expect(wrapper.text()).toContain('Ładowanie rozgrywek')
    expect(wrapper.find('[aria-busy="true"]').exists()).toBe(true)
  })

  it('wyświetla listę rozgrywek bez szkiców', async () => {
    const wrapper = await mountView()
    expect(cardNames(wrapper)).toHaveLength(7)
    expect(wrapper.find('[aria-busy="false"]').exists()).toBe(true)
  })

  it('filtruje po formacie i statusie chipami', async () => {
    const wrapper = await mountView()
    await chip(wrapper, 'Puchar').trigger('click')
    await settle(wrapper)
    expect(chip(wrapper, 'Puchar').attributes('aria-pressed')).toBe('true')
    const cups = cardNames(wrapper)
    await chip(wrapper, 'W trakcie').trigger('click')
    await settle(wrapper)
    expect(cardNames(wrapper).length).toBeLessThanOrEqual(cups.length)
    expect(cardNames(wrapper)).toContain('Puchar Rektora Valorant')
  })

  it('filtruje po grze', async () => {
    const wrapper = await mountView()
    await chip(wrapper, 'Counter-Strike 2').trigger('click')
    await settle(wrapper)
    expect(cardNames(wrapper).length).toBeGreaterThan(0)
    expect(cardNames(wrapper)).not.toContain('Puchar Rektora Valorant')
  })

  it('pokazuje pusty stan i czyści filtry', async () => {
    const wrapper = await mountView()
    await chip(wrapper, 'League of Legends').trigger('click')
    await chip(wrapper, 'W trakcie').trigger('click')
    await settle(wrapper)
    expect(wrapper.text()).toContain('Brak rozgrywek dla wybranych filtrów')
    const clear = wrapper
      .findAll('button')
      .find((button) => button.text() === 'Wyczyść filtry' && !button.element.closest('aside'))
    await clear!.trigger('click')
    await settle(wrapper)
    expect(cardNames(wrapper)).toHaveLength(7)
  })

  it('pokazuje błąd i pozwala spróbować ponownie', async () => {
    server.use(
      http.get(`${apiUrl}/competitions`, () => HttpResponse.json({ message: 'Server Error.' }, { status: 500 }), {
        once: true,
      }),
    )
    const wrapper = await mountView()
    expect(wrapper.text()).toContain('Nie udało się wczytać rozgrywek')
    await wrapper
      .findAll('button')
      .find((button) => button.text() === 'Spróbuj ponownie')!
      .trigger('click')
    await settle(wrapper)
    expect(cardNames(wrapper)).toHaveLength(7)
  })

  it('przechodzi na kolejną stronę', async () => {
    server.use(
      http.get(`${apiUrl}/competitions`, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page')) || 1
        const name = `Rozgrywki strona ${page}`
        return HttpResponse.json({
          data: [
            {
              id: page,
              name,
              game: { id: 1, name: 'Counter-Strike 2', slug: 'cs2', logo_url: null },
              format: 'league',
              status: 'registration',
              teams_count: 4,
              min_teams: 4,
              max_teams: 8,
              registration_ends_at: '2026-12-20T22:00:00Z',
              starts_at: '2026-12-28T16:00:00Z',
            },
          ],
          meta: { current_page: page, last_page: 3, per_page: 12, total: 30 },
        })
      }),
    )
    const wrapper = await mountView()
    expect(cardNames(wrapper)).toEqual(['Rozgrywki strona 1'])
    await wrapper.find('[aria-label="Następna strona"]').trigger('click')
    await settle(wrapper)
    expect(cardNames(wrapper)).toEqual(['Rozgrywki strona 2'])
  })
})
