<template>
  <div class="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 transition-colors">
    <!-- Toolbar -->
    <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-2 gap-1 flex-wrap">
      <div class="flex items-center gap-1 flex-wrap">
        <button
          type="button"
          class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
          title="برجسته (Bold)"
          @click="insertMarkdown('**', '**')"
        >
          <Bold class="w-4 h-4" />
        </button>

        <button
          type="button"
          class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
          title="مورب (Italic)"
          @click="insertMarkdown('*', '*')"
        >
          <Italic class="w-4 h-4" />
        </button>

        <div class="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"></div>

        <button
          type="button"
          class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors font-bold text-xs"
          title="تیتر ۱ (Heading 1)"
          @click="insertMarkdown('# ')"
        >
          H1
        </button>

        <button
          type="button"
          class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors font-bold text-xs"
          title="تیتر ۲ (Heading 2)"
          @click="insertMarkdown('## ')"
        >
          H2
        </button>

        <div class="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"></div>

        <button
          type="button"
          class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
          title="لیست نشانه‌دار (List)"
          @click="insertMarkdown('- ')"
        >
          <List class="w-4 h-4" />
        </button>

        <button
          type="button"
          class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
          title="نقل قول (Quote)"
          @click="insertMarkdown('> ')"
        >
          <Quote class="w-4 h-4" />
        </button>

        <button
          type="button"
          class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
          title="پیوند (Link)"
          @click="insertMarkdown('[', '](https://)')"
        >
          <LinkIcon class="w-4 h-4" />
        </button>

        <button
          type="button"
          class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
          title="خط جداکننده (Divider)"
          @click="insertMarkdown('\n---\n')"
        >
          <Minus class="w-4 h-4" />
        </button>

        <button
          type="button"
          class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
          title="کد (Code)"
          @click="insertMarkdown('`', '`')"
        >
          <Code class="w-4 h-4" />
        </button>

        <div v-if="speechRecognitionService.isWebSpeechSupported()" class="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"></div>

        <button
          v-if="speechRecognitionService.isWebSpeechSupported()"
          type="button"
          class="p-1.5 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-semibold"
          :class="isDictating ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm animate-pulse' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'"
          :title="isDictating ? 'توقف دیکته صوتی' : 'دیکته صوتی زنده (تبدیل مستقیم گفتار به متن)'"
          @click="toggleDictation"
        >
          <Mic class="w-4 h-4" />
          <span v-if="isDictating" class="text-[11px] font-bold">در حال شنیدن... (توقف)</span>
        </button>

        <div class="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"></div>

        <button
          type="button"
          class="p-1.5 rounded-lg transition-colors flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950 font-semibold"
          title="تصحیح غلط‌های املایی، تنظیم نیم‌فاصله‌ها و فرمت‌بندی هوشمند"
          @click="openSmartEdit"
        >
          <Wand2 class="w-4 h-4" />
          <span class="hidden sm:inline text-[11px]">ویرایش هوشمند</span>
        </button>
      </div>

      <!-- Mode Switcher (Edit / Preview / Split) -->
      <div class="flex items-center gap-1 bg-slate-200/60 dark:bg-slate-800 p-0.5 rounded-xl text-xs">
        <button
          type="button"
          class="px-2.5 py-1 rounded-lg font-medium transition-all"
          :class="viewMode === 'edit' ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'"
          @click="viewMode = 'edit'"
        >
          ویرایش
        </button>

        <button
          type="button"
          class="px-2.5 py-1 rounded-lg font-medium transition-all"
          :class="viewMode === 'preview' ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'"
          @click="viewMode = 'preview'"
        >
          پیش‌نمایش
        </button>

        <button
          type="button"
          class="hidden lg:inline-flex px-2.5 py-1 rounded-lg font-medium transition-all"
          :class="viewMode === 'split' ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'"
          @click="viewMode = 'split'"
        >
          همزمان
        </button>
      </div>
    </div>

    <!-- Active Dictation Real-time Status Indicator -->
    <div
      v-if="isDictating"
      class="px-3.5 py-1.5 bg-rose-50 dark:bg-rose-950/40 border-b border-rose-100 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2"
    >
      <div class="flex items-center gap-2 truncate">
        <span class="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0"></span>
        <span class="font-bold shrink-0">میکروفون فعال است:</span>
        <span class="truncate italic">{{ interimDictation || 'صحبت کنید، متن مستقیماً در کادر خاطره نوشته می‌شود...' }}</span>
      </div>

      <button
        type="button"
        class="text-[11px] text-rose-600 dark:text-rose-400 hover:underline font-bold shrink-0 mr-2"
        @click="toggleDictation"
      >
        اتمام دیکته
      </button>
    </div>

    <!-- Content Area -->
    <div class="relative min-h-[220px]">
      <!-- Edit Mode / Split Left -->
      <div
        v-show="viewMode === 'edit' || viewMode === 'split'"
        :class="viewMode === 'split' ? 'w-1/2 border-l border-slate-200 dark:border-slate-800 float-right' : 'w-full'"
      >
        <textarea
          ref="textareaRef"
          v-model="modelValue"
          :placeholder="isTextareaFocused || isDictating ? '' : TEXTAREA_PLACEHOLDER"
          @focus="handleTextareaFocus"
          @blur="handleTextareaBlur"
          @click="syncCursorFromTextarea"
          @keyup="syncCursorFromTextarea"
          @select="syncCursorFromTextarea"
          @input="handleTextareaInput"
          class="w-full h-72 md:h-80 p-4 bg-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm leading-relaxed outline-none resize-none font-sans"
          dir="rtl"
        ></textarea>
      </div>

      <!-- Preview Mode / Split Right -->
      <div
        v-show="viewMode === 'preview' || viewMode === 'split'"
        :class="viewMode === 'split' ? 'w-1/2 float-left' : 'w-full'"
        class="h-72 md:h-80 p-4 overflow-y-auto prose dark:prose-invert max-w-none text-sm text-slate-800 dark:text-slate-200 leading-relaxed"
        dir="rtl"
      >
        <div v-if="renderedHtml" v-html="renderedHtml"></div>
        <p v-else class="text-slate-400 text-xs italic">پیش‌نمایش متن خاطره در اینجا نمایش داده خواهد شد...</p>
      </div>
      <div class="clear-both"></div>
    </div>

    <SmartEditModal
      v-if="isSmartEditOpen"
      :text="modelValue"
      @apply="applySmartEdit"
      @close="isSmartEditOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, defineAsyncComponent, onUnmounted, watch } from 'vue'
import {
  Bold,
  Italic,
  List,
  Quote,
  Link as LinkIcon,
  Minus,
  Code,
  Mic,
  Wand2,
} from 'lucide-vue-next'
import { renderMarkdownToHtml } from '@/utils/sanitize'
import { speechRecognitionService } from '@/services/SpeechRecognitionService'
import { TranscriptDeduplicator } from '@/services/TranscriptDeduplicator'
import { composeDictatedText, splitContentForDictation, type TextSelectionRange } from '@/utils/dictationText'
import { useToast } from '@/composables/useToast'

const SmartEditModal = defineAsyncComponent(() => import('@/components/memory/SmartEditModal.vue'))

interface ActiveDictationState {
  token: number
  prefix: string
  suffix: string
  committed: string
  interim: string
  caretOffset: number
}

const modelValue = defineModel<string>({ default: '' })
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const viewMode = ref<'edit' | 'preview' | 'split'>('edit')

const { showToast } = useToast()

const TEXTAREA_PLACEHOLDER = 'شروع به نوشتن خاطره کن... چه احساسی داری؟ چه اتفاقاتی افتاد؟'

const isTextareaFocused = ref(false)
const isSmartEditOpen = ref(false)
const isDictating = ref(false)
const interimDictation = ref('')
var dictationSession: { stop: () => void } | null = null
var activeDictation: ActiveDictationState | null = null
var activeSessionToken = 0
var nextDictationToken = 0
var isApplyingDictation = false
var hasUserCursor = false
var lastSelection: TextSelectionRange = { start: 0, end: 0 }

watch(
  modelValue,
  () => {
    if (!isApplyingDictation && document.activeElement !== textareaRef.value) {
      hasUserCursor = false
    }
  },
  { flush: 'sync' }
)

const renderedHtml = computed(() => {
  return renderMarkdownToHtml(modelValue.value)
})

function syncCursorFromTextarea() {
  var el = textareaRef.value
  if (!el) return
  lastSelection = { start: el.selectionStart, end: el.selectionEnd }
  hasUserCursor = true
}

function handleTextareaFocus() {
  isTextareaFocused.value = true
  syncCursorFromTextarea()
}

function handleTextareaBlur() {
  syncCursorFromTextarea()
  isTextareaFocused.value = false
}

function handleTextareaInput() {
  syncCursorFromTextarea()
  if (!activeDictation) return

  if (!isDictating.value) {
    // User started typing after stopping dictation; detach so late stop events won't overwrite manual edits.
    activeDictation = null
    return
  }

  var split = splitContentForDictation(modelValue.value || '', lastSelection)
  activeDictation.prefix = split.prefix
  activeDictation.suffix = split.suffix
  activeDictation.committed = ''
  activeDictation.interim = ''
  activeDictation.caretOffset = split.prefix.length
}

function applyActiveDictation() {
  if (!activeDictation) return

  var result = composeDictatedText(
    activeDictation.prefix,
    activeDictation.committed,
    activeDictation.interim,
    activeDictation.suffix
  )
  activeDictation.caretOffset = result.caretOffset

  isApplyingDictation = true
  try {
    modelValue.value = result.content
  } finally {
    isApplyingDictation = false
  }

  nextTick(() => {
    var el = textareaRef.value
    if (el && document.activeElement === el) {
      el.setSelectionRange(result.caretOffset, result.caretOffset)
    }
  })
}

function openSmartEdit() {
  if (!modelValue.value.trim()) {
    showToast({ type: 'warning', message: 'ابتدا متنی را در کادر خاطره بنویسید.' })
    return
  }
  isSmartEditOpen.value = true
}

function applySmartEdit(text: string) {
  modelValue.value = text
  isSmartEditOpen.value = false
  showToast({ type: 'success', message: 'متن با موفقیت ویرایش شد.' })
}

function toggleDictation() {
  if (isDictating.value) {
    var sessionToStop = dictationSession
    dictationSession = null
    isDictating.value = false
    interimDictation.value = ''
    sessionToStop?.stop()
    return
  }

  var token = ++nextDictationToken
  activeSessionToken = token
  var split = splitContentForDictation(modelValue.value || '', hasUserCursor ? lastSelection : null)

  activeDictation = {
    token,
    prefix: split.prefix,
    suffix: split.suffix,
    committed: '',
    interim: '',
    caretOffset: split.prefix.length,
  }
  isDictating.value = true
  interimDictation.value = ''

  dictationSession = speechRecognitionService.startLiveSystemDictation({
    onSegment: (newSegment) => {
      if (!activeDictation || activeDictation.token !== token) return
      activeDictation.committed = TranscriptDeduplicator.join(activeDictation.committed, newSegment)
      activeDictation.interim = ''
      interimDictation.value = ''
      applyActiveDictation()
    },
    onInterim: (interim) => {
      if (!activeDictation || activeDictation.token !== token) return
      activeDictation.interim = interim
      interimDictation.value = interim
      applyActiveDictation()
    },
    onError: (err) => {
      if (activeSessionToken !== token) return
      if (activeDictation && activeDictation.token === token) {
        lastSelection = { start: activeDictation.caretOffset, end: activeDictation.caretOffset }
        hasUserCursor = true
        activeDictation = null
      }
      activeSessionToken = 0
      dictationSession = null
      isDictating.value = false
      interimDictation.value = ''
      alert(err)
    },
    onEnd: () => {
      if (activeSessionToken !== token) return
      if (activeDictation && activeDictation.token === token) {
        lastSelection = { start: activeDictation.caretOffset, end: activeDictation.caretOffset }
        hasUserCursor = true
        activeDictation = null
      }
      activeSessionToken = 0
      dictationSession = null
      isDictating.value = false
      interimDictation.value = ''
    },
  })
}

async function insertMarkdown(prefix: string, suffix: string = '') {
  var el = textareaRef.value
  if (!el) return

  var start = el.selectionStart
  var end = el.selectionEnd
  var text = modelValue.value || ''
  var selected = text.substring(start, end)

  modelValue.value = text.substring(0, start) + prefix + selected + suffix + text.substring(end)

  await nextTick()
  el.focus()
  el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length)
}

onUnmounted(() => {
  activeSessionToken = 0
  activeDictation = null
  if (dictationSession) {
    dictationSession.stop()
    dictationSession = null
  }
})
</script>
