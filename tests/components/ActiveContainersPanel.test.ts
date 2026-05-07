import { vi, describe, it, expect, beforeEach } from 'vitest'
import { mountSuspended, mockNuxtImport } from '@nuxt/test-utils/runtime'
import ActiveContainersPanel from '../../components/overview/ActiveContainersPanel.vue'

// Plain object with .value — ref() can't be used inside vi.hoisted (imports not yet initialized)
const fetchData = vi.hoisted(() => ({ value: [] as any[] }))

mockNuxtImport('useFetch', () => () => ({ data: fetchData }))

const runningContainer = {
  id: 'abc123',
  name: 'web-server',
  image: 'nginx:latest',
  state: 'running',
  status: 'Up 2 hours',
  cpu_percent: 5.5,
  memory_percent: 20.1,
  ports: ['80'],
  uptime: '2h',
}

describe('ActiveContainersPanel', () => {
  beforeEach(() => { fetchData.value = [] })

  it('shows "No running containers" when list is empty', async () => {
    const wrapper = await mountSuspended(ActiveContainersPanel)
    expect(wrapper.text()).toContain('No running containers')
  })

  it('shows running container name and image', async () => {
    fetchData.value = [runningContainer]
    const wrapper = await mountSuspended(ActiveContainersPanel)
    expect(wrapper.text()).toContain('web-server')
    expect(wrapper.text()).toContain('nginx:latest')
  })

  it('displays cpu and memory percentages for running container', async () => {
    fetchData.value = [runningContainer]
    const wrapper = await mountSuspended(ActiveContainersPanel)
    expect(wrapper.text()).toContain('5.5%')
    expect(wrapper.text()).toContain('20.1%')
  })

  it('only shows running state containers', async () => {
    fetchData.value = [
      runningContainer,
      { ...runningContainer, id: 'def456', name: 'stopped-app', state: 'exited' },
    ]
    const wrapper = await mountSuspended(ActiveContainersPanel)
    expect(wrapper.text()).toContain('web-server')
    expect(wrapper.text()).not.toContain('stopped-app')
  })
})
