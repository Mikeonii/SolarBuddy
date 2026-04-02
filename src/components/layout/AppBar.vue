<template>
  <v-app-bar color="primary" elevation="2">
    <template #prepend>
      <img src="/logo.png" alt="ASTRA Solar Buddy" height="176" class="ml-2 ml-sm-3" />
    </template>

    <v-spacer />
    <span class="text-body-2 text-sm-body-1 font-weight-bold d-none d-sm-inline" style="color: white; opacity: 0.8;">By Jan Michael Besinga</span>

    <template #append>
      <v-btn
        v-if="authStore.isAdmin"
        icon="mdi-account-cog"
        size="small"
        title="User Management"
        @click="$emit('toggle-admin')"
      />
      <v-btn icon="mdi-folder-open" size="small" title="Saved Projects" @click="$emit('toggle-projects')" />
      <v-btn
        :icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
        size="small"
        :title="isDark ? 'Light Mode' : 'Dark Mode'"
        @click="toggleTheme"
      />
      <v-btn size="small" title="Sign Out" @click="authStore.logout()" class="d-none d-sm-flex">
        <v-icon icon="mdi-logout" class="mr-1" />
        Sign Out
      </v-btn>
      <v-btn icon="mdi-logout" size="small" title="Sign Out" @click="authStore.logout()" class="d-flex d-sm-none" />
    </template>
  </v-app-bar>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTheme } from 'vuetify'
import { useAuthStore } from '@/stores/auth'

defineEmits<{
  (e: 'toggle-projects'): void
  (e: 'toggle-admin'): void
}>()

const authStore = useAuthStore()
const theme = useTheme()
const isDark = computed(() => theme.global.current.value.dark)

function toggleTheme() {
  theme.global.name.value = isDark.value ? 'solarLight' : 'solarDark'
}
</script>
