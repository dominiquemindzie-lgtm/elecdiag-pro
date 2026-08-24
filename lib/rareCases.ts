import { Platform } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'

export type RareGeneratorCase = {
  id: string
  createdAt: string
  symptom: string
  observations: string
  tests: string
  machine: string
  contact?: string
  status: 'À analyser'
}

const KEY = '@elecdiag-pro/rare-generator-cases'

async function readValue() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') return window.localStorage.getItem(KEY)
  return AsyncStorage.getItem(KEY)
}

async function writeValue(value: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.localStorage.setItem(KEY, value)
    return
  }
  await AsyncStorage.setItem(KEY, value)
}

export async function loadRareCases(): Promise<RareGeneratorCase[]> {
  const raw = await readValue()
  if (!raw) return []
  try { return JSON.parse(raw) as RareGeneratorCase[] } catch { return [] }
}

export async function saveRareCase(item: RareGeneratorCase) {
  const cases = await loadRareCases()
  const next = [item, ...cases].slice(0, 20)
  await writeValue(JSON.stringify(next))
  return next
}

export async function deleteRareCase(id: string) {
  const cases = await loadRareCases()
  const next = cases.filter((item) => item.id !== id)
  await writeValue(JSON.stringify(next))
  return next
}
