import { ref } from 'vue'
import { defineStore } from 'pinia'
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  getDocs,
  deleteDoc,
  doc,
  Timestamp,
} from 'firebase/firestore'
import { db } from '@/firebase'
import { useAuthStore } from './auth'
import type { PanelSpec } from '@/types'

export interface CustomPanel extends PanelSpec {
  id: string
  createdAt: Date
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Request timed out — check your Firestore security rules for the "customPanels" collection.')), ms)
    ),
  ])
}

export const useCustomPanelsStore = defineStore('customPanels', () => {
  const customPanels = ref<CustomPanel[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')

  async function fetchCustomPanels() {
    const authStore = useAuthStore()
    if (!authStore.user) return

    loading.value = true
    error.value = ''
    try {
      const q = query(
        collection(db, 'customPanels'),
        where('uid', '==', authStore.user.uid),
        orderBy('createdAt', 'desc')
      )
      const snapshot = await withTimeout(getDocs(q), 15000)
      customPanels.value = snapshot.docs.map((d) => {
        const data = d.data()
        return {
          id: d.id,
          brand: data.brand || '',
          model: data.model || '',
          wattage: data.wattage || 0,
          voc: data.voc || 0,
          vmp: data.vmp || 0,
          isc: data.isc || 0,
          imp: data.imp || 0,
          efficiency: data.efficiency || 0,
          createdAt: data.createdAt?.toDate?.() ?? new Date(),
        }
      })
    } catch (e: any) {
      let msg = e.message || 'Failed to fetch custom panels'
      if (e.code === 'permission-denied') {
        msg = 'Permission denied. Firestore security rules may not be deployed for customPanels.'
      } else if (e.code === 'failed-precondition') {
        msg = 'This query requires a composite index. Check the browser console for the index creation link.'
      }
      error.value = msg
      console.error('fetchCustomPanels error:', e)
    } finally {
      loading.value = false
    }
  }

  async function addCustomPanel(panel: PanelSpec): Promise<CustomPanel> {
    const authStore = useAuthStore()
    if (!authStore.user) throw new Error('Not authenticated')

    saving.value = true
    error.value = ''
    try {
      const docRef = await withTimeout(
        addDoc(collection(db, 'customPanels'), {
          uid: authStore.user.uid,
          brand: panel.brand,
          model: panel.model,
          wattage: panel.wattage,
          voc: panel.voc,
          vmp: panel.vmp,
          isc: panel.isc,
          imp: panel.imp,
          efficiency: panel.efficiency,
          createdAt: Timestamp.now(),
        }),
        15000
      )

      const saved: CustomPanel = {
        ...panel,
        id: docRef.id,
        createdAt: new Date(),
      }
      customPanels.value.unshift(saved)
      return saved
    } catch (e: any) {
      let msg = e.message || 'Failed to save custom panel'
      if (e.code === 'permission-denied') {
        msg = 'Permission denied. Firestore security rules may not be deployed for customPanels.'
      }
      error.value = msg
      console.error('addCustomPanel error:', e)
      throw e
    } finally {
      saving.value = false
    }
  }

  async function deleteCustomPanel(id: string) {
    try {
      await withTimeout(deleteDoc(doc(db, 'customPanels', id)), 15000)
      customPanels.value = customPanels.value.filter((p) => p.id !== id)
    } catch (e: any) {
      let msg = e.message || 'Failed to delete custom panel'
      if (e.code === 'permission-denied') {
        msg = 'Permission denied. You may not have access to delete this panel.'
      }
      error.value = msg
      console.error('deleteCustomPanel error:', e)
      throw e
    }
  }

  return { customPanels, loading, saving, error, fetchCustomPanels, addCustomPanel, deleteCustomPanel }
})
