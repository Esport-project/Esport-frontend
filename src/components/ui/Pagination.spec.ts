import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Pagination from './Pagination.vue'

function meta(current_page: number, last_page: number) {
  return { current_page, last_page, per_page: 12, total: last_page * 12 }
}

function mountPagination(current: number, last: number) {
  return mount(Pagination, { props: { meta: meta(current, last) } })
}

function pageLabels(wrapper: ReturnType<typeof mountPagination>) {
  return wrapper.findAll('li').map((item) => item.text())
}

describe('Pagination', () => {
  it('nie wyświetla się, gdy jest tylko jedna strona', () => {
    const wrapper = mountPagination(1, 1)
    expect(wrapper.find('nav').exists()).toBe(false)
  })

  it('ma etykietę nawigacji', () => {
    const wrapper = mount(Pagination, { props: { meta: meta(1, 3), label: 'Strony rozgrywek' } })
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Strony rozgrywek')
  })

  it('pokazuje wszystkie strony, gdy jest ich mało', () => {
    const wrapper = mountPagination(2, 4)
    expect(pageLabels(wrapper)).toEqual(['1', '2', '3', '4'])
  })

  it('skraca długą listę stron', () => {
    const wrapper = mountPagination(6, 12)
    expect(pageLabels(wrapper)).toEqual(['1', '...', '5', '6', '7', '...', '12'])
  })

  it('nie wstawia przerwy w miejsce jednej strony', () => {
    const wrapper = mountPagination(3, 10)
    expect(pageLabels(wrapper)).toEqual(['1', '2', '3', '4', '...', '10'])
  })

  it('oznacza aktywną stronę', () => {
    const wrapper = mountPagination(2, 4)
    const active = wrapper.find('[aria-current="page"]')
    expect(active.text()).toBe('2')
    expect(wrapper.findAll('[aria-current="page"]')).toHaveLength(1)
  })

  it('pokazuje numer strony na telefonie', () => {
    const wrapper = mountPagination(3, 8)
    expect(wrapper.find('p').text()).toBe('Strona 3 z 8')
  })

  it('emituje numer strony po kliknięciu', async () => {
    const wrapper = mountPagination(1, 4)
    await wrapper.find('[aria-label="Strona 3"]').trigger('click')
    expect(wrapper.emitted('change')).toEqual([[3]])
  })

  it('nie emituje po kliknięciu w aktywną stronę', async () => {
    const wrapper = mountPagination(2, 4)
    await wrapper.find('[aria-current="page"]').trigger('click')
    expect(wrapper.emitted('change')).toBeUndefined()
  })

  it('przechodzi strzałkami do poprzedniej i następnej strony', async () => {
    const wrapper = mountPagination(3, 5)
    await wrapper.find('[aria-label="Poprzednia strona"]').trigger('click')
    await wrapper.find('[aria-label="Następna strona"]').trigger('click')
    expect(wrapper.emitted('change')).toEqual([[2], [4]])
  })

  it('wyłącza strzałkę wstecz na pierwszej stronie', () => {
    const wrapper = mountPagination(1, 5)
    expect(wrapper.find('[aria-label="Poprzednia strona"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('[aria-label="Następna strona"]').attributes('disabled')).toBeUndefined()
  })

  it('wyłącza strzałkę dalej na ostatniej stronie', () => {
    const wrapper = mountPagination(5, 5)
    expect(wrapper.find('[aria-label="Następna strona"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('[aria-label="Poprzednia strona"]').attributes('disabled')).toBeUndefined()
  })
})
