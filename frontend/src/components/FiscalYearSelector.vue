<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useFiscalStore } from '../stores/fiscalStore.js'
import { useUiStore } from '../stores/uiStore.js'

const fiscal = useFiscalStore()
const ui = useUiStore()
const open = ref(false)
const root = ref(null)
const grid = ref(null)

const years = computed(() => fiscal.fiscalYears.map((y) => y.fiscal_year))
const index = computed(() => years.value.indexOf(fiscal.currentYear))

function select(y) { if (y && y !== fiscal.currentYear) fiscal.fetchYearData(y) }
function step(d) { select(years.value[index.value + d]) }
function focusCurrent() { grid.value?.querySelector('[aria-selected="true"]')?.focus() }
function toggle() { open.value = !open.value; if (open.value) nextTick(focusCurrent) }
function close() { open.value = false }
function onDocPointer(e) { if (open.value && root.value && !root.value.contains(e.target)) close() }
function onGridKey(e) {
  const btns = Array.from(grid.value.querySelectorAll('button'))
  const i = btns.indexOf(document.activeElement)
  const move = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 }[e.key]
  if (move != null) {
    e.preventDefault()
    btns[Math.max(0, Math.min(btns.length - 1, i + move))]?.focus()
  } else if (e.key === 'Escape') {
    close()
    root.value?.querySelector('.fy-trigger')?.focus()
  }
}

// Year-by-year playback (carried over from the former bottom chronology bar).
let timer = null
function stopTimer() { if (timer) { clearInterval(timer); timer = null } }
watch(() => ui.isPlaying, (playing) => {
  stopTimer()
  if (!playing) return
  timer = setInterval(() => {
    const next = years.value[index.value + 1]
    if (!next) { ui.setPlaying(false); return }
    fiscal.fetchYearData(next)
  }, ui.playbackMs)
})
onMounted(() => document.addEventListener('mousedown', onDocPointer))
onBeforeUnmount(() => { document.removeEventListener('mousedown', onDocPointer); stopTimer() })
</script>

<template>
  <div ref="root" class="fy-selector">
    <button class="fy-step" :disabled="index <= 0" aria-label="Previous fiscal year" @click="step(-1)"><i class="mdi mdi-chevron-left" /></button>
    <button class="fy-trigger" aria-haspopup="dialog" :aria-expanded="open" @click="toggle">
      <span class="fy-label">FISCAL YEAR</span>
      <strong class="fy-value">{{ fiscal.currentYear || '—' }}</strong>
      <i class="mdi mdi-chevron-down fy-caret" />
    </button>
    <button class="fy-step" :disabled="index < 0 || index >= years.length - 1" aria-label="Next fiscal year" @click="step(1)"><i class="mdi mdi-chevron-right" /></button>

    <transition name="fy-pop">
      <div v-if="open" class="fy-popover" role="dialog" aria-label="Select fiscal year">
        <div class="fy-pop-head">
          <span>Select fiscal year</span>
          <button class="fy-play" :aria-pressed="ui.isPlaying" @click="ui.togglePlay()"><i class="mdi" :class="ui.isPlaying ? 'mdi-pause' : 'mdi-play'" /> {{ ui.isPlaying ? 'Pause' : 'Play through years' }}</button>
        </div>
        <div ref="grid" class="fy-grid" role="group" @keydown="onGridKey">
          <button v-for="y in years" :key="y" class="fy-cell" :class="{ current: y === fiscal.currentYear }" :aria-selected="y === fiscal.currentYear" @click="select(y); close()">{{ y }}</button>
        </div>
        <div class="fy-hint">Tip: press <kbd>[</kbd> and <kbd>]</kbd> anywhere to step through years.</div>
      </div>
    </transition>
  </div>
</template>
