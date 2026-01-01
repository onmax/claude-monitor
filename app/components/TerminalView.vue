<script setup lang="ts">
const { messages, loading, currentSession } = useSession()
const container = ref<HTMLElement>()

watch(messages, () => {
  nextTick(() => {
    if (container.value) container.value.scrollTop = container.value.scrollHeight
  })
}, { deep: true })

const lastMessage = computed(() => messages.value.at(-1))
const isThinking = computed(() => currentSession.value?.isActive && lastMessage.value?.type === 'user')
</script>

<template>
  <div class="flex-1 flex flex-col h-full">
    <UDashboardNavbar
      v-if="currentSession"
      :title="currentSession.label"
    >
      <template #leading>
        <UDashboardSidebarCollapse />
        <span
          class="size-2.5 rounded-full ml-2"
          :class="currentSession.isActive ? 'bg-success animate-pulse' : 'bg-muted'"
        />
      </template>
      <template #trailing>
        <span class="text-xs text-dimmed hidden sm:inline">{{ currentSession.project }} • {{ currentSession.id.slice(0, 8) }}</span>
        <UBadge
          v-if="currentSession.isActive"
          color="success"
          variant="subtle"
          size="xs"
        >
          <UIcon
            name="i-lucide-radio"
            class="size-3 animate-pulse mr-1"
          />
          Live
        </UBadge>
      </template>
    </UDashboardNavbar>

    <UDashboardNavbar
      v-else
      title="Claude Monitor"
    >
      <template #leading>
        <UDashboardSidebarCollapse />
      </template>
    </UDashboardNavbar>

    <div
      v-if="loading"
      class="flex-1 flex flex-col items-center justify-center gap-4"
    >
      <div class="space-y-3 w-64">
        <USkeleton class="h-4 w-full" />
        <USkeleton class="h-4 w-3/4" />
        <USkeleton class="h-4 w-1/2" />
      </div>
    </div>

    <UEmpty
      v-else-if="!currentSession"
      icon="i-lucide-terminal"
      title="No session selected"
      description="Select a session from the sidebar"
      class="flex-1"
    />

    <div
      v-else
      ref="container"
      class="flex-1 overflow-y-auto"
    >
      <MessageBlock
        v-for="msg in messages"
        :key="msg.uuid"
        :message="msg"
      />

      <div
        v-if="isThinking"
        class="px-4 py-6"
      >
        <div class="flex items-start gap-3">
          <UAvatar
            icon="i-lucide-bot"
            size="sm"
          />
          <div class="space-y-2 flex-1">
            <div class="shimmer h-4 w-3/4 rounded" />
            <div class="shimmer h-4 w-1/2 rounded" />
            <div class="shimmer h-4 w-2/3 rounded" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shimmer {
  background: linear-gradient(90deg, rgb(var(--color-neutral-200)) 25%, rgb(var(--color-neutral-100)) 50%, rgb(var(--color-neutral-200)) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
.dark .shimmer {
  background: linear-gradient(90deg, rgb(var(--color-neutral-800)) 25%, rgb(var(--color-neutral-700)) 50%, rgb(var(--color-neutral-800)) 75%);
  background-size: 200% 100%;
}
@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
</style>
