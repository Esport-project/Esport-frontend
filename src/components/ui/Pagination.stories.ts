import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Pagination from './Pagination.vue'

const meta = {
  title: 'UI/Pagination',
  component: Pagination,
  args: {
    meta: { current_page: 1, last_page: 5, per_page: 12, total: 58 },
  },
  render: (args) => ({
    components: { Pagination },
    setup: () => {
      const page = ref(args.meta.current_page)
      return { args, page }
    },
    template: `
      <div class="flex flex-col items-center gap-3">
        <Pagination v-bind="args" :meta="{ ...args.meta, current_page: page }" @change="page = $event" />
        <p class="text-body-sm text-fg-secondary">Aktualna strona: {{ page }}</p>
      </div>
    `,
  }),
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Middle: Story = {
  args: { meta: { current_page: 6, last_page: 12, per_page: 12, total: 140 } },
}

export const LastPage: Story = {
  args: { meta: { current_page: 12, last_page: 12, per_page: 12, total: 140 } },
}

export const Mobile: Story = {
  args: { meta: { current_page: 3, last_page: 8, per_page: 12, total: 90 } },
  globals: { viewport: { value: 'mobile' } },
}
