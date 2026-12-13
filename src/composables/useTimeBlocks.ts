import { ref } from 'vue'
import type { TimeBlock } from '@/types/TimeBlock.ts'

const API_URL = 'https://lobby-backend-ub0n.onrender.com/timeblocks'

export function useTimeBlocks(){
  const timeBlocks = ref<TimeBlock[]>([])
  async function loadTimeBlocks(){
    const response = await fetch(API_URL)
    if (response.ok) {
      timeBlocks.value = await response.json()
    }
  }
  async function deleteTimeBlock(id: number){
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
    })

    if (response.ok) {
      timeBlocks.value = timeBlocks.value.filter((b) => b.id !== id)
    }
  }
  async function saveBlock(payload: Omit<TimeBlock, 'id'>, editingId: number | null){
    const isEdit = editingId !== null
    let url
    let method
    if (isEdit) {
      url = `${API_URL}/${editingId}`
      method = 'PUT'
    } else {
      url = `${API_URL}`
      method = 'POST'
    }
    const response = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (response.ok) {
      const saved = await response.json()
      if (isEdit) {
        timeBlocks.value = timeBlocks.value.map((b) => (b.id === saved.id ? saved : b))
      } else {
        timeBlocks.value.push(saved)
      }
      return true
    }
    return false
  }
  return { timeBlocks, loadTimeBlocks, deleteTimeBlock, saveBlock }
}
