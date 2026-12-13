import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import axios from 'axios'
import TimeBlockForm from '../TimeBlockForm.vue'

// axios durch eine Attrappe ersetzen, damit kein echter HTTP-Request rausgeht
vi.mock('axios')

async function fillForm(wrapper: VueWrapper, start: string, end: string) {
  await wrapper.find('input[name="personName"]').setValue('Alex')
  await wrapper.find('select[name="dayOfWeek"]').setValue('TUESDAY')
  await wrapper.find('input[name="startTime"]').setValue(start)
  await wrapper.find('input[name="endTime"]').setValue(end)
}

describe('TimeBlockForm', () => {
  beforeEach(() => {
    vi.mocked(axios.post).mockReset()
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  it('labels the weekdays in German', () => {
    const wrapper = mount(TimeBlockForm)
    const options = wrapper.findAll('option').map((o) => o.text())
    expect(options).toContain('Montag')
    expect(options).toContain('Sonntag')
  })

  it('sends POST /timeblocks with the entered data, clears the fields and emits "created"', async () => {
    vi.mocked(axios.post).mockResolvedValue({ data: {} })
    const wrapper = mount(TimeBlockForm)
    await fillForm(wrapper, '10:00', '12:00')

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(axios.post).toHaveBeenCalledWith(expect.stringMatching(/\/timeblocks$/), {
      personName: 'Alex',
      dayOfWeek: 'TUESDAY',
      startTime: '10:00',
      endTime: '12:00',
    })
    expect(wrapper.emitted('created')).toHaveLength(1)
    expect((wrapper.find('input[name="personName"]').element as HTMLInputElement).value).toBe('')
  })

  it('does not send a request when the end is before the start', async () => {
    const wrapper = mount(TimeBlockForm)
    await fillForm(wrapper, '12:00', '10:00')

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(axios.post).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Das Ende muss nach dem Start liegen.')
    expect(wrapper.emitted('created')).toBeUndefined()
  })

  it('does not send a request when fields are empty', async () => {
    const wrapper = mount(TimeBlockForm)
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(axios.post).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Bitte alle Felder ausfüllen.')
  })

  it('shows an error message when the request fails', async () => {
    vi.mocked(axios.post).mockRejectedValue(new Error('Network Error'))
    const wrapper = mount(TimeBlockForm)
    await fillForm(wrapper, '10:00', '12:00')

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.text()).toContain('Speichern fehlgeschlagen')
    expect(wrapper.emitted('created')).toBeUndefined()
  })
})
