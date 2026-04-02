import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithPopup,
  type User,
} from 'firebase/auth'
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  Timestamp,
} from 'firebase/firestore'
import { auth, db } from '@/firebase'

export interface UserProfile {
  uid: string
  email: string
  displayName: string
  photoURL: string
  approved: boolean
  paymentStatus: 'pending' | 'paid' | 'none'
  role: 'user' | 'admin'
  createdAt: Date
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const profile = ref<UserProfile | null>(null)
  const loading = ref(true)
  const error = ref('')

  const isAuthenticated = computed(() => !!user.value)
  const isAdmin = computed(() => profile.value?.role === 'admin')

  // Payment gate disabled — let everyone pass regardless of payment/approval status
  // To re-enable, restore original logic:
  //   isApproved: profile.value?.approved === true
  //   isPending: isAuthenticated.value && profile.value !== null && !profile.value.approved
  //   needsPayment: isAuthenticated.value && profile.value !== null && profile.value.paymentStatus === 'pending'
  const isApproved = computed(() => isAuthenticated.value && profile.value !== null)
  const isPending = computed(() => false)
  const needsPayment = computed(() => false)

  function init() {
    onAuthStateChanged(auth, async (firebaseUser) => {
      user.value = firebaseUser
      if (firebaseUser) {
        await loadOrCreateProfile(firebaseUser)
      } else {
        profile.value = null
      }
      loading.value = false
    })
  }

  async function loadOrCreateProfile(firebaseUser: User) {
    try {
      const userRef = doc(db, 'users', firebaseUser.uid)
      const userSnap = await getDoc(userRef)

      if (userSnap.exists()) {
        const data = userSnap.data()
        profile.value = {
          uid: firebaseUser.uid,
          email: data.email || firebaseUser.email || '',
          displayName: data.displayName || firebaseUser.displayName || '',
          photoURL: data.photoURL || firebaseUser.photoURL || '',
          approved: data.approved ?? false,
          paymentStatus: data.paymentStatus || 'none',
          role: data.role || 'user',
          createdAt: data.createdAt?.toDate?.() ?? new Date(),
        }

        // Auto-approve existing users since payment gate is disabled
        if (!data.approved) {
          try {
            await updateDoc(userRef, { approved: true, paymentStatus: 'paid' })
            profile.value.approved = true
            profile.value.paymentStatus = 'paid'
          } catch (updateErr) {
            console.warn('Auto-approve updateDoc failed (rules may block it):', updateErr)
            // Profile was loaded successfully — keep it intact, just mark locally approved
            profile.value.approved = true
            profile.value.paymentStatus = 'paid'
          }
        }
      } else {
        // First-time user — create profile with pending payment
        const newProfile: Record<string, any> = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || '',
          photoURL: firebaseUser.photoURL || '',
          approved: true,
          paymentStatus: 'paid',
          role: 'user',
          createdAt: Timestamp.now(),
        }
        await setDoc(userRef, newProfile)
        profile.value = {
          ...newProfile,
          createdAt: new Date(),
        } as UserProfile
      }
    } catch (e: any) {
      console.error('Failed to load/create user profile:', e)
      // Allow login but mark as unapproved so they see pending screen
      profile.value = {
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || '',
        photoURL: firebaseUser.photoURL || '',
        approved: false,
        paymentStatus: 'pending',
        role: 'user',
        createdAt: new Date(),
      }
    }
  }

  async function login(email: string, password: string) {
    error.value = ''
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (e: any) {
      error.value = e.message
      throw e
    }
  }

  async function register(email: string, password: string) {
    error.value = ''
    try {
      await createUserWithEmailAndPassword(auth, email, password)
    } catch (e: any) {
      error.value = e.message
      throw e
    }
  }

  async function loginWithGoogle() {
    error.value = ''
    try {
      const provider = new GoogleAuthProvider()
      await signInWithPopup(auth, provider)
    } catch (e: any) {
      error.value = e.message
      throw e
    }
  }

  async function confirmPayment() {
    if (!user.value) throw new Error('Not authenticated')
    const userRef = doc(db, 'users', user.value.uid)
    await updateDoc(userRef, {
      paymentStatus: 'paid',
      approved: true,
      paidAt: Timestamp.now(),
    })
    if (profile.value) {
      profile.value.paymentStatus = 'paid'
      profile.value.approved = true
    }
  }

  async function refreshProfile() {
    if (user.value) {
      await loadOrCreateProfile(user.value)
    }
  }

  async function logout() {
    await firebaseSignOut(auth)
    profile.value = null
  }

  return {
    user, profile, loading, error,
    isAuthenticated, isApproved, isAdmin, isPending, needsPayment,
    init, login, register, loginWithGoogle, confirmPayment, refreshProfile, logout,
  }
})
