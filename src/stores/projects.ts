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
import { useCalculatorStore } from './calculator'
import { useLayoutStore } from './layout'

export interface SavedProject {
  id: string
  name: string
  description: string
  status: 'draft' | 'complete'
  currentStep: number
  createdAt: Date
  data: Record<string, any>
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Request timed out — check your Firestore security rules and network connection.')), ms)
    ),
  ])
}

export const useProjectsStore = defineStore('projects', () => {
  const projects = ref<SavedProject[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')
  const currentProjectName = ref('')
  const currentProjectDescription = ref('')

  function snapshotData() {
    const calc = useCalculatorStore()

    // Safely capture layout snapshot — layout designer may not have been used
    let layout = null
    try {
      layout = useLayoutStore().getSnapshot()
    } catch (e) {
      console.warn('Could not snapshot layout:', e)
    }

    return {
      // Inputs
      inputMode: calc.inputMode,
      directMonthlyKwh: calc.directMonthlyKwh,
      devices: calc.devices.map((d: any) => ({ ...d })),
      monthlyKwh: calc.monthlyKwh,
      sunPeakHours: calc.sunPeakHours,
      selectedPanel: calc.selectedPanel ? { ...calc.selectedPanel } : null,
      inverterType: calc.inverterType,
      selectedInverter: calc.selectedInverter ? { ...calc.selectedInverter } : null,
      selectedDcToAcInverter: calc.selectedDcToAcInverter ? { ...calc.selectedDcToAcInverter } : null,
      selectedBattery: calc.selectedBattery ? { ...calc.selectedBattery } : null,
      autonomyDays: calc.autonomyDays,
      batteryEfficiency: calc.batteryEfficiency,
      pvDistanceM: calc.pvDistanceM,
      batteryDistanceM: calc.batteryDistanceM,
      acDistanceM: calc.acDistanceM,
      voltageDropPct: calc.voltageDropPct,
      // Calculated results
      dailyWh: calc.dailyWh,
      pvPowerRequired: calc.pvPowerRequired,
      panelCount: calc.panelCount,
      totalPvPower: calc.totalPvPower,
      peakLoad: calc.peakLoad,
      safetyMarginLoad: calc.safetyMarginLoad,
      seriesCount: calc.seriesCount,
      parallelStrings: calc.parallelStrings,
      totalStringVoltage: calc.totalStringVoltage,
      totalStringCurrent: calc.totalStringCurrent,
      systemVoltage: calc.systemVoltage,
      requiredCapacityAh: calc.requiredCapacityAh,
      batteryCount: calc.batteryCount,
      totalCapacityAh: calc.totalCapacityAh,
      totalCapacityWh: calc.totalCapacityWh,
      pvWire: calc.pvWire ? { ...calc.pvWire } : null,
      batteryWire: calc.batteryWire ? { ...calc.batteryWire } : null,
      acWire: calc.acWire ? { ...calc.acWire } : null,
      pvBreaker: calc.pvBreaker ? { ...calc.pvBreaker } : null,
      batteryBreaker: calc.batteryBreaker ? { ...calc.batteryBreaker } : null,
      acBreaker: calc.acBreaker ? { ...calc.acBreaker } : null,
      allWarnings: calc.allWarnings ? [...calc.allWarnings] : [],
      // Layout designer data
      layout,
    }
  }

  async function saveProject(name: string, description: string, status: 'draft' | 'complete' = 'complete') {
    const authStore = useAuthStore()
    const calc = useCalculatorStore()
    if (!authStore.user) throw new Error('Not authenticated')

    saving.value = true
    error.value = ''
    try {
      const currentStep = calc.currentStep
      const projectData = snapshotData()
      const docRef = await withTimeout(
        addDoc(collection(db, 'projects'), {
          uid: authStore.user.uid,
          name,
          description,
          status,
          currentStep,
          createdAt: Timestamp.now(),
          data: projectData,
        }),
        15000
      )

      projects.value.unshift({
        id: docRef.id,
        name,
        description,
        status,
        currentStep,
        createdAt: new Date(),
        data: snapshotData(),
      })
    } catch (e: any) {
      let msg = e.message || 'Failed to save project'
      // Provide user-friendly messages for common Firestore errors
      if (e.code === 'permission-denied') {
        msg = 'Permission denied. Firestore security rules may not be deployed. Run: firebase deploy --only firestore:rules'
      } else if (e.code === 'unavailable') {
        msg = 'Firestore is unavailable. Check your internet connection and try again.'
      } else if (e.code === 'failed-precondition') {
        msg = 'Firestore query requires a composite index. Check the browser console for the index creation link.'
      }
      error.value = msg
      console.error('saveProject error:', e)
      throw e
    } finally {
      saving.value = false
    }
  }

  async function fetchProjects() {
    const authStore = useAuthStore()
    if (!authStore.user) return

    loading.value = true
    error.value = ''
    try {
      const q = query(
        collection(db, 'projects'),
        where('uid', '==', authStore.user.uid),
        orderBy('createdAt', 'desc')
      )
      const snapshot = await withTimeout(getDocs(q), 15000)
      projects.value = snapshot.docs.map((d) => {
        const data = d.data()
        return {
          id: d.id,
          name: data.name || 'Untitled Project',
          description: data.description || '',
          status: data.status || 'complete',
          currentStep: data.currentStep || 7,
          createdAt: data.createdAt?.toDate?.() ?? new Date(),
          data: data.data || {},
        }
      })
    } catch (e: any) {
      let msg = e.message || 'Failed to fetch projects'
      if (e.code === 'permission-denied') {
        msg = 'Permission denied. Firestore security rules may not be deployed. Run: firebase deploy --only firestore:rules'
      } else if (e.code === 'unavailable') {
        msg = 'Firestore is unavailable. Check your internet connection and try again.'
      } else if (e.code === 'failed-precondition') {
        msg = 'This query requires a composite index. Check the browser console for the index creation link, or run: firebase deploy --only firestore:indexes'
      }
      error.value = msg
      console.error('fetchProjects error:', e)
    } finally {
      loading.value = false
    }
  }

  async function deleteProject(id: string) {
    try {
      await withTimeout(deleteDoc(doc(db, 'projects', id)), 15000)
      projects.value = projects.value.filter((p) => p.id !== id)
    } catch (e: any) {
      let msg = e.message || 'Failed to delete project'
      if (e.code === 'permission-denied') {
        msg = 'Permission denied. You may not have access to delete this project.'
      }
      error.value = msg
      console.error('deleteProject error:', e)
      throw e
    }
  }

  function loadProject(project: SavedProject) {
    const calc = useCalculatorStore()
    const d = project.data

    if (!d || typeof d !== 'object') {
      error.value = 'Project data is missing or corrupted.'
      console.error('loadProject: project.data is empty or invalid', project)
      return
    }

    // Track the loaded project's name and description
    currentProjectName.value = project.name || ''
    currentProjectDescription.value = project.description || ''

    // Restore inputs with fallbacks to current values
    calc.inputMode = d.inputMode ?? 'direct'
    calc.directMonthlyKwh = d.directMonthlyKwh ?? d.monthlyKwh ?? calc.directMonthlyKwh
    if (Array.isArray(d.devices)) {
      calc.devices = d.devices
    }
    // For backwards compat: if no inputMode saved, set directMonthlyKwh from monthlyKwh
    if (!d.inputMode) {
      calc.monthlyKwh = d.monthlyKwh ?? calc.monthlyKwh
    }
    calc.sunPeakHours = d.sunPeakHours ?? calc.sunPeakHours
    calc.selectedPanel = d.selectedPanel ?? null
    calc.inverterType = d.inverterType ?? 'hybrid'
    calc.selectedInverter = d.selectedInverter ?? null
    calc.selectedDcToAcInverter = d.selectedDcToAcInverter ?? null
    calc.selectedBattery = d.selectedBattery ?? null
    calc.autonomyDays = d.autonomyDays ?? calc.autonomyDays
    calc.batteryEfficiency = d.batteryEfficiency ?? calc.batteryEfficiency
    calc.pvDistanceM = d.pvDistanceM ?? calc.pvDistanceM
    calc.batteryDistanceM = d.batteryDistanceM ?? calc.batteryDistanceM
    calc.acDistanceM = d.acDistanceM ?? calc.acDistanceM
    calc.voltageDropPct = d.voltageDropPct ?? calc.voltageDropPct
    calc.currentStep = project.currentStep || 1

    // Restore layout if present
    if (d.layout) {
      try {
        const layoutStore = useLayoutStore()
        layoutStore.loadSnapshot(d.layout)
      } catch (e) {
        console.warn('Could not restore layout from saved project:', e)
      }
    }
  }

  return { projects, loading, saving, error, currentProjectName, currentProjectDescription, saveProject, fetchProjects, deleteProject, loadProject }
})
