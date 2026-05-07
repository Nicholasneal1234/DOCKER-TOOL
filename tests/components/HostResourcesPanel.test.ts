import { vi, describe, it, expect, beforeAll } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import HostResourcesPanel from '../../components/overview/HostResourcesPanel.vue'

class MockEventSource {
  onmessage: ((e: any) => void) | null = null
  onerror: ((e: any) => void) | null = null
  close = vi.fn()
  constructor(public url: string) {}
}

beforeAll(() => {
  vi.stubGlobal('EventSource', MockEventSource)
})

describe('HostResourcesPanel', () => {
  it('shows loading placeholder initially', async () => {
    const wrapper = await mountSuspended(HostResourcesPanel)
    expect(wrapper.text()).toContain('Loading')
  })

  it('renders Host Resources title', async () => {
    const wrapper = await mountSuspended(HostResourcesPanel)
    expect(wrapper.text()).toContain('Host Resources')
  })

  it('shows network IO section', async () => {
    const wrapper = await mountSuspended(HostResourcesPanel)
    expect(wrapper.text()).toContain('Network I/O')
  })
})
