<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { collection, getDocs, doc, updateDoc, orderBy, query } from 'firebase/firestore'
import { db } from '@/firebase'

interface UserRecord {
  uid: string
  email: string
  displayName: string
  photoURL: string
  approved: boolean
  paymentStatus: 'pending' | 'paid' | 'none'
  role: 'user' | 'admin'
  createdAt: Date
}

const emit = defineEmits<{ (e: 'close'): void }>()

const users = ref<UserRecord[]>([])
const loading = ref(false)
const error = ref('')
const actionLoading = ref<string | null>(null)
const snackbar = ref(false)
const snackbarText = ref('')

onMounted(() => fetchUsers())

async function fetchUsers() {
  loading.value = true
  error.value = ''
  try {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'))
    const snapshot = await getDocs(q)
    users.value = snapshot.docs.map((d) => {
      const data = d.data()
      return {
        uid: d.id,
        email: data.email || '',
        displayName: data.displayName || '',
        photoURL: data.photoURL || '',
        approved: data.approved ?? false,
        paymentStatus: data.paymentStatus || 'none',
        role: data.role || 'user',
        createdAt: data.createdAt?.toDate?.() ?? new Date(),
      }
    })
  } catch (e: any) {
    error.value = e.message || 'Failed to fetch users'
    console.error('fetchUsers error:', e)
  } finally {
    loading.value = false
  }
}

async function toggleApproval(user: UserRecord) {
  actionLoading.value = user.uid
  try {
    const newApproved = !user.approved
    await updateDoc(doc(db, 'users', user.uid), { approved: newApproved })
    user.approved = newApproved
    snackbarText.value = `${user.email} has been ${newApproved ? 'approved' : 'revoked'}.`
    snackbar.value = true
  } catch (e: any) {
    error.value = e.message || 'Failed to update user'
  } finally {
    actionLoading.value = null
  }
}

async function setRole(user: UserRecord, role: 'user' | 'admin') {
  actionLoading.value = user.uid
  try {
    await updateDoc(doc(db, 'users', user.uid), { role })
    user.role = role
    snackbarText.value = `${user.email} is now ${role}.`
    snackbar.value = true
  } catch (e: any) {
    error.value = e.message || 'Failed to update role'
  } finally {
    actionLoading.value = null
  }
}

function formatDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const pendingUsers = () => users.value.filter(u => !u.approved)
const approvedUsers = () => users.value.filter(u => u.approved)
</script>

<template>
  <v-card variant="outlined" class="mb-4">
    <v-card-title class="text-h6 bg-deep-purple text-white pa-3 d-flex align-center">
      <v-icon icon="mdi-account-cog" class="mr-2" />
      User Management
      <v-spacer />
      <v-btn icon="mdi-refresh" variant="text" density="compact" @click="fetchUsers" />
      <v-btn icon="mdi-close" variant="text" density="compact" @click="emit('close')" />
    </v-card-title>

    <v-card-text class="pa-4">
      <v-progress-linear v-if="loading" indeterminate color="deep-purple" class="mb-4" />

      <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-4" closable @click:close="error = ''">
        {{ error }}
      </v-alert>

      <!-- Pending Approval Section -->
      <div v-if="pendingUsers().length > 0" class="mb-6">
        <h3 class="text-subtitle-1 font-weight-bold mb-2 d-flex align-center">
          <v-icon icon="mdi-clock-alert" color="warning" size="small" class="mr-1" />
          Pending Approval ({{ pendingUsers().length }})
        </h3>

        <v-list lines="two">
          <v-list-item
            v-for="u in pendingUsers()"
            :key="u.uid"
            class="px-0"
          >
            <template #prepend>
              <v-avatar v-if="u.photoURL" :image="u.photoURL" size="40" />
              <v-avatar v-else color="warning" size="40">
                <v-icon icon="mdi-account-clock" />
              </v-avatar>
            </template>

            <v-list-item-title class="font-weight-bold">
              {{ u.displayName || 'No Name' }}
            </v-list-item-title>
            <v-list-item-subtitle>
              {{ u.email }}
              <v-chip
                v-if="u.paymentStatus === 'paid'"
                color="success"
                size="x-small"
                variant="elevated"
                class="ml-2"
              >
                Paid
              </v-chip>
              <v-chip
                v-else-if="u.paymentStatus === 'pending'"
                color="warning"
                size="x-small"
                variant="elevated"
                class="ml-2"
              >
                Unpaid
              </v-chip>
              <span class="text-caption ml-2">Registered: {{ formatDate(u.createdAt) }}</span>
            </v-list-item-subtitle>

            <template #append>
              <v-btn
                color="success"
                variant="elevated"
                size="small"
                prepend-icon="mdi-check"
                :loading="actionLoading === u.uid"
                @click="toggleApproval(u)"
                class="mr-2"
              >
                Approve
              </v-btn>
            </template>
          </v-list-item>
        </v-list>
      </div>

      <v-alert v-else-if="!loading" type="success" variant="tonal" density="compact" class="mb-4">
        No pending approvals.
      </v-alert>

      <!-- Approved Users Section -->
      <div v-if="approvedUsers().length > 0">
        <h3 class="text-subtitle-1 font-weight-bold mb-2 d-flex align-center">
          <v-icon icon="mdi-account-check" color="success" size="small" class="mr-1" />
          Approved Users ({{ approvedUsers().length }})
        </h3>

        <v-list lines="two">
          <v-list-item
            v-for="u in approvedUsers()"
            :key="u.uid"
            class="px-0"
          >
            <template #prepend>
              <v-avatar v-if="u.photoURL" :image="u.photoURL" size="40" />
              <v-avatar v-else color="success" size="40">
                <v-icon icon="mdi-account-check" />
              </v-avatar>
            </template>

            <v-list-item-title class="font-weight-bold">
              {{ u.displayName || 'No Name' }}
              <v-chip
                v-if="u.role === 'admin'"
                color="deep-purple"
                size="x-small"
                variant="elevated"
                class="ml-2"
              >
                Admin
              </v-chip>
            </v-list-item-title>
            <v-list-item-subtitle>
              {{ u.email }}
              <span class="text-caption ml-2">Joined: {{ formatDate(u.createdAt) }}</span>
            </v-list-item-subtitle>

            <template #append>
              <v-menu>
                <template #activator="{ props }">
                  <v-btn
                    icon="mdi-dots-vertical"
                    variant="text"
                    density="compact"
                    v-bind="props"
                    :loading="actionLoading === u.uid"
                  />
                </template>
                <v-list density="compact">
                  <v-list-item
                    v-if="u.role !== 'admin'"
                    prepend-icon="mdi-shield-account"
                    title="Make Admin"
                    @click="setRole(u, 'admin')"
                  />
                  <v-list-item
                    v-if="u.role === 'admin'"
                    prepend-icon="mdi-account"
                    title="Remove Admin"
                    @click="setRole(u, 'user')"
                  />
                  <v-list-item
                    prepend-icon="mdi-account-off"
                    title="Revoke Access"
                    @click="toggleApproval(u)"
                  />
                </v-list>
              </v-menu>
            </template>
          </v-list-item>
        </v-list>
      </div>
    </v-card-text>
  </v-card>

  <v-snackbar v-model="snackbar" :timeout="3000" color="success">
    {{ snackbarText }}
  </v-snackbar>
</template>
