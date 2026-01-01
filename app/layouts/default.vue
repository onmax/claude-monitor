<script setup lang="ts">
const { sessions, fetchSessions, selectSession } = useSession()
const open = ref(false)

fetchSessions()
useIntervalFn(fetchSessions, 5000)

const activeSessions = computed(() => sessions.value.filter(s => s.isActive))

const searchGroups = computed(() => [{
  id: 'active',
  label: 'Active Sessions',
  items: activeSessions.value.map(s => ({ id: s.id, label: s.label, suffix: s.project, icon: 'i-lucide-radio', onSelect: () => selectSession(s.id) }))
}, {
  id: 'recent',
  label: 'Recent Sessions',
  items: sessions.value.filter(s => !s.isActive).slice(0, 10).map(s => ({ id: s.id, label: s.label, suffix: s.project, icon: 'i-lucide-terminal', onSelect: () => selectSession(s.id) }))
}])
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      id="default"
      v-model:open="open"
      collapsible
      resizable
      class="bg-elevated/25"
    >
      <template #header="{ collapsed }">
        <div
          class="flex items-center gap-2 p-2"
          :class="collapsed ? 'justify-center' : ''"
        >
          <UIcon
            name="i-lucide-terminal"
            class="size-5 text-primary"
          />
          <span
            v-if="!collapsed"
            class="font-semibold"
          >Claude Monitor</span>
        </div>
      </template>

      <template #default="{ collapsed }">
        <UDashboardSearchButton
          :collapsed="collapsed"
          class="mb-2"
        />

        <div
          v-if="!collapsed"
          class="px-2 py-1 text-xs text-success uppercase tracking-wider flex items-center gap-1.5"
        >
          <span class="size-2 bg-success rounded-full animate-pulse" />
          Active ({{ activeSessions.length }})
        </div>
        <div
          v-else
          class="flex justify-center py-2"
        >
          <UChip
            color="success"
            :text="String(activeSessions.length)"
          />
        </div>

        <SessionList :collapsed="collapsed" />
      </template>

      <template #footer="{ collapsed }">
        <div
          class="flex items-center p-2"
          :class="collapsed ? 'justify-center' : ''"
        >
          <UColorModeButton />
        </div>
      </template>
    </UDashboardSidebar>

    <UDashboardSearch
      :groups="searchGroups"
      placeholder="Search sessions..."
    />

    <slot />
  </UDashboardGroup>
</template>
