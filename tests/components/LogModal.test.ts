import { vi, describe, it, expect, beforeAll } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import LogModal from '../../components/LogModal.vue'

class MockEventSource {
  onmessage: ((e: any) => void) | null = null
  onerror: ((e: any) => void) | null = null
  close = vi.fn()
  constructor(public url: string) {}
}

beforeAll(() => {
  vi.stubGlobal('EventSource', MockEventSource)
})

describe('LogModal', () => {
  it('shows container name in title', async () => {
    const wrapper = await mountSuspended(LogModal, {
      props: { containerId: 'abc123', containerName: 'web-server' },
    })
    expect(wrapper.text()).toContain('web-server')
  })

  it('shows waiting message when no logs received', async () => {
    const wrapper = await mountSuspended(LogModal, {
      props: { containerId: 'abc123', containerName: 'web' },
    })
    expect(wrapper.text()).toContain('Waiting for logs')
  })

  it('emits close when X button is clicked', async () => {
    const wrapper = await mountSuspended(LogModal, {
      props: { containerId: 'abc123', containerName: 'web' },
    })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
  })
})
