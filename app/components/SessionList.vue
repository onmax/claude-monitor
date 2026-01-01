<script setup lang="ts">
const { collapsed = false } = defineProps<{ collapsed?: boolean }>()

const { sessions, currentSessionId, selectSession } = useSession()

const labels = useLocalStorage<Record<string, string>>('claude-monitor-labels', {})
const editingId = ref<string | null>(null)
const editInput = ref('')
const showInactive = ref(false)
const inactiveLimit = ref(10)

const activeSessions = computed(() => sessions.value.filter(s => s.isActive))
const inactiveSessions = computed(() => sessions.value.filter(s => !s.isActive))
const visibleInactive = computed(() => inactiveSessions.value.slice(0, inactiveLimit.value))
const hasMoreInactive = computed(() => inactiveSessions.value.length > inactiveLimit.value)

function loadMore() {
  inactiveLimit.value += 20
}

function getLabel(session: typeof sessions.value[0]) {
  return labels.value[session.id] || session.label
}

function startEdit(session: typeof sessions.value[0], e: Event) {
  e.stopPropagation()
  editingId.value = session.id
  editInput.value = labels.value[session.id] || ''
}

function saveLabel(id: string) {
  if (editInput.value.trim()) {
    labels.value[id] = editInput.value.trim()
  } else {
    labels.value[id] = undefined as unknown as string
  }
  editingId.value = null
}
</script>

<template>
  <div class="overflow-y-auto divide-y divide-default">
    <!-- Active Sessions -->
    <div
      v-for="session in activeSessions"
      :key="session.id"
      class="p-3 text-sm cursor-pointer border-l-2 transition-colors"
      :class="[
        currentSessionId === session.id ? 'border-primary bg-primary/10' : 'border-transparent hover:border-primary hover:bg-primary/5'
      ]"
      @click="selectSession(session.id)"
    >
      <template v-if="!collapsed">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2 min-w-0 flex-1">
            <span class="size-2 rounded-full bg-success animate-pulse shrink-0" />
            <span class="truncate font-medium">{{ getLabel(session) }}</span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <NuxtTime
              :datetime="session.lastActivity"
              relative
              class="text-xs text-dimmed"
            />
            <UButton
              v-if="editingId !== session.id"
              icon="i-lucide-pencil"
              size="xs"
              variant="ghost"
              color="neutral"
              class="opacity-0 group-hover:opacity-100"
              @click.stop="startEdit(session, $event)"
            />
          </div>
        </div>
        <div
          v-if="editingId === session.id"
          class="mt-2"
          @click.stop
        >
          <UInput
            v-model="editInput"
            size="xs"
            placeholder="Custom label..."
            autofocus
            @keyup.enter="saveLabel(session.id)"
            @keyup.escape="editingId = null"
            @blur="saveLabel(session.id)"
          />
        </div>
        <p
          v-else
          class="text-xs text-dimmed truncate mt-0.5"
        >
          {{ session.project }}
        </p>
      </template>
      <template v-else>
        <UTooltip :text="getLabel(session)">
          <span class="size-2 rounded-full bg-success animate-pulse block mx-auto" />
        </UTooltip>
      </template>
    </div>

    <!-- Inactive Toggle -->
    <div
      v-if="inactiveSessions.length && !collapsed"
      class="p-2"
    >
      <UButton
        variant="ghost"
        color="neutral"
        size="xs"
        class="w-full justify-start"
        :icon="showInactive ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
        @click="showInactive = !showInactive"
      >
        Recent ({{ inactiveSessions.length }})
      </UButton>
    </div>

    <!-- Inactive Sessions -->
    <template v-if="showInactive && !collapsed">
      <div
        v-for="session in visibleInactive"
        :key="session.id"
        class="p-3 text-sm cursor-pointer border-l-2 transition-colors group"
        :class="[
          currentSessionId === session.id ? 'border-primary bg-primary/10' : 'border-transparent hover:border-primary hover:bg-primary/5'
        ]"
        @click="selectSession(session.id)"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2 min-w-0 flex-1">
            <span class="size-2 rounded-full bg-muted shrink-0" />
            <span class="truncate text-muted">{{ getLabel(session) }}</span>
          </div>
          <NuxtTime
            :datetime="session.lastActivity"
            relative
            class="text-xs text-dimmed shrink-0"
          />
        </div>
        <p class="text-xs text-dimmed truncate mt-0.5">
          {{ session.project }}
        </p>
      </div>

      <div
        v-if="hasMoreInactive"
        class="p-2"
      >
        <UButton
          variant="link"
          color="neutral"
          size="xs"
          class="w-full"
          @click="loadMore"
        >
          Load more...
        </UButton>
      </div>
    </template>
  </div>
</template>
