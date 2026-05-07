import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import StatCard from '../../components/overview/StatCard.vue'

describe('StatCard', () => {
  it('renders label and value', async () => {
    const wrapper = await mountSuspended(StatCard, {
      props: { label: 'Running', value: 5 },
    })
    expect(wrapper.text()).toContain('Running')
    expect(wrapper.text()).toContain('5')
  })

  it('renders subtitle with custom color class', async () => {
    const wrapper = await mountSuspended(StatCard, {
      props: { label: 'CPU', value: '42%', subtitle: 'of 8 cores', subtitleColor: 'text-amber-400' },
    })
    expect(wrapper.text()).toContain('of 8 cores')
    expect(wrapper.find('.text-amber-400').exists()).toBe(true)
  })

  it('renders progress bar when barPercent is provided', async () => {
    const wrapper = await mountSuspended(StatCard, {
      props: { label: 'Mem', value: '4 GB', barPercent: 60, barColor: 'bg-blue-500' },
    })
    const bar = wrapper.find('.bg-blue-500')
    expect(bar.exists()).toBe(true)
    expect(bar.attributes('style')).toContain('width: 60%')
  })

  it('does not render progress bar when barPercent is absent', async () => {
    const wrapper = await mountSuspended(StatCard, {
      props: { label: 'Images', value: 10 },
    })
    expect(wrapper.find('.h-1').exists()).toBe(false)
  })
})
