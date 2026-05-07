import { vi, describe, it, expect } from 'vitest'
import { mountSuspended, mockNuxtImport } from '@nuxt/test-utils/runtime'
import AppSidebar from '../../components/AppSidebar.vue'

mockNuxtImport('useRoute', () => () => ({ path: '/' }))

vi.stubGlobal('$fetch', vi.fn().mockResolvedValue({ status: 'running' }))

describe('AppSidebar', () => {
  it('renders all navigation items', async () => {
    const wrapper = await mountSuspended(AppSidebar)
    const text = wrapper.text()
    expect(text).toContain('Overview')
    expect(text).toContain('Containers')
    expect(text).toContain('Images')
    expect(text).toContain('Volumes')
    expect(text).toContain('Networks')
  })

  it('renders DockerPanel brand', async () => {
    const wrapper = await mountSuspended(AppSidebar)
    expect(wrapper.text()).toContain('DockerPanel')
  })

  it('shows daemon status badge', async () => {
    const wrapper = await mountSuspended(AppSidebar)
    const text = wrapper.text()
    expect(text).toMatch(/Daemon Running|Disconnected/)
  })
})
