<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useUiStore } from '../stores/uiStore.js'
import { useCountyStore } from '../stores/countyStore.js'
import { useFiscalStore } from '../stores/fiscalStore.js'
import { NAV_TABS } from '../constants/navigation.js'

const ui = useUiStore()
const county = useCountyStore()
const fiscal = useFiscalStore()
const query = ref('')
const inputEl = ref(null)

const sectionResults = computed(() => {
  const q = query.value.trim().toLowerCase()
  return NAV_TABS.filter(([label]) => !q || label.toLowerCase().includes(q)).slice(0, 6)
})
const countyResults = computed(() => {
  const q = query.value.trim().toLowerCase()
  const list = county.counties || []
  const filtered = q ? list.filter((c) => c.county_name?.toLowerCase().includes(q) || c.county_code?.includes(q)) : list.slice(0, 6)
  return filtered.slice(0, 8)
})

function close() { ui.closeCommandPalette(); query.value = '' }
function goSection(label) { county.clearSelection(); ui.setTab(label); close() }
async function goCounty(c) { ui.setTab('Overview'); await county.fetchCounty(c.county_code, fiscal.currentYear); close() }

watch(() => ui.commandPaletteOpen, async (open) => { if (open) { await nextTick(); inputEl.value?.focus() } })
</script>
<template>
  <div v-if="ui.commandPaletteOpen" class="command-palette-backdrop" @click.self="close">
    <div class="command-palette">
      <div class="command-palette-input">
        <i class="mdi mdi-magnify"/>
        <input ref="inputEl" v-model="query" placeholder="Jump to a county or section…" @keydown.esc="close" />
        <kbd>ESC</kbd>
      </div>
      <div class="command-palette-results">
        <div v-if="sectionResults.length" class="command-palette-group">
          <div class="command-palette-label">SECTIONS</div>
          <button v-for="[label, icon] in sectionResults" :key="label" class="command-palette-item" @click="goSection(label)">
            <i class="mdi" :class="icon"/><span>{{ label }}</span>
          </button>
        </div>
        <div v-if="countyResults.length" class="command-palette-group">
          <div class="command-palette-label">COUNTIES</div>
          <button v-for="c in countyResults" :key="c.county_code" class="command-palette-item" @click="goCounty(c)">
            <i class="mdi mdi-map-marker-outline"/><span>{{ c.county_name }}</span><span class="command-palette-code">{{ c.county_code }}</span>
          </button>
        </div>
        <div v-if="!sectionResults.length && !countyResults.length" class="command-palette-empty">No matches for "{{ query }}"</div>
      </div>
    </div>
  </div>
</template>
