<script setup lang="ts">
import MarkdownRender from 'markstream-vue'
import 'markstream-vue/index.css'
import type { SessionMessage } from '~~/server/utils/session'

const { message } = defineProps<{ message: SessionMessage }>()

const isUser = computed(() => message.type === 'user')

const textContent = computed(() => {
  const { content } = message
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content.filter((c: { type: string }) => c.type === 'text').map((c: { text: string }) => c.text).join('\n')
  }
  return ''
})

const toolCalls = computed(() => {
  const { content } = message
  if (!Array.isArray(content)) return []
  return content.filter((c: { type: string }) => c.type === 'tool_use')
})

const toolResults = computed(() => {
  const { content } = message
  if (!Array.isArray(content)) return []
  return content.filter((c: { type: string }) => c.type === 'tool_result')
})

const collapsed = ref<Record<number, boolean>>({})
</script>

<template>
  <UChatMessage
    :id="message.uuid"
    :role="isUser ? 'user' : 'assistant'"
    :side="isUser ? 'right' : 'left'"
    :variant="isUser ? 'soft' : 'naked'"
    :avatar="{ icon: isUser ? 'i-lucide-user' : 'i-lucide-bot' }"
    class="font-mono text-sm"
  >
    <template #content>
      <div class="space-y-2">
        <NuxtTime
          :datetime="message.timestamp"
          hour="numeric"
          minute="2-digit"
          class="text-xs text-neutral-500 mb-1"
        />

        <div
          v-if="textContent"
          class="prose prose-neutral dark:prose-invert prose-sm max-w-none"
        >
          <MarkdownRender
            :content="textContent"
            :final="true"
          />
        </div>

        <UCollapsible
          v-for="(tool, i) in toolCalls"
          :key="tool.id"
          v-model:open="collapsed[i]"
        >
          <UButton
            variant="soft"
            color="warning"
            size="xs"
            class="w-full justify-start"
            :ui="{ base: 'text-left' }"
          >
            <template #leading>
              <UIcon
                :name="collapsed[i] ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
                class="size-3"
              />
              <UIcon
                name="i-lucide-wrench"
                class="size-3"
              />
            </template>
            {{ tool.name }}
          </UButton>
          <template #content>
            <pre class="p-2 text-xs bg-neutral-100 dark:bg-neutral-900 rounded-b overflow-x-auto border border-t-0 border-neutral-200 dark:border-neutral-800">{{ JSON.stringify(tool.input, null, 2) }}</pre>
          </template>
        </UCollapsible>

        <UCollapsible
          v-for="(result, i) in toolResults"
          :key="i"
          v-model:open="collapsed[100 + i]"
        >
          <UButton
            variant="soft"
            color="neutral"
            size="xs"
            class="w-full justify-start"
            :ui="{ base: 'text-left' }"
          >
            <template #leading>
              <UIcon
                :name="collapsed[100 + i] ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
                class="size-3"
              />
              <UIcon
                name="i-lucide-check-circle"
                class="size-3 text-green-500"
              />
            </template>
            Tool Result
          </UButton>
          <template #content>
            <pre class="p-2 text-xs bg-neutral-100 dark:bg-neutral-900 rounded-b overflow-x-auto max-h-48 border border-t-0 border-neutral-200 dark:border-neutral-800">{{ typeof result.content === 'string' ? result.content.slice(0, 3000) : JSON.stringify(result.content, null, 2).slice(0, 3000) }}</pre>
          </template>
        </UCollapsible>
      </div>
    </template>
  </UChatMessage>
</template>

<style scoped>
.prose :deep(pre) { background: rgb(var(--color-neutral-100)); border-radius: 0.5rem; padding: 0.75rem; overflow-x: auto; font-size: 0.75rem; }
.dark .prose :deep(pre) { background: rgb(var(--color-neutral-900)); }
.prose :deep(code) { background: rgb(var(--color-neutral-200)); padding: 0.125rem 0.25rem; border-radius: 0.25rem; font-size: 0.75rem; }
.dark .prose :deep(code) { background: rgb(var(--color-neutral-800)); }
.prose :deep(pre code) { background: transparent; padding: 0; }
</style>
