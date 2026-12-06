<script setup>
import { computed, onMounted, onBeforeUnmount, watch } from 'vue'
import AppHeader from './components/AppHeader.vue'
import NavigationTabs from './components/NavigationTabs.vue'
import DashboardContent from './components/DashboardContent.vue'
import CountyMap from './components/CountyMap.vue'
import MapHud from './components/MapHud.vue'
import CountyDossier from './components/CountyDossier.vue'
import CommandPalette from './components/CommandPalette.vue'
import { useFiscalStore } from './stores/fiscalStore.js'
import { useUiStore } from './stores/uiStore.js'
import { useCountyStore } from './stores/countyStore.js'
import { useEnrichmentStore } from './stores/enrichmentStore.js'
import { dockMode } from './utils/layout.js'

const fiscal = useFiscalStore()
const ui = useUiStore()
const county = useCountyStore()
const enrichment = useEnrichmentStore()
const compact = computed(() => ui.compactMode)
const mode = computed(() => dockMode({ dockOpen: ui.dockOpen, hasCounty: !!county.selectedCounty }))
const dockLabel = computed(() => (county.selectedCounty ? `${county.selectedCounty.county_name || 'County'} dossier` : `${ui.activeTab} panel`))

async function onCountyClick(p) {
  await county.fetchCounty(p.county_code, fiscal.currentYear)
}

watch(() => county.selectedCounty?.county_code, (code) => {
  if (code) { ui.openDock(); enrichment.fetchCountyTabs(code, fiscal.currentYear) }
  else enrichment.clearCountyTabs()
})

function onKeydown(e) {
  const key = e.key.toLowerCase()
  if ((e.metaKey || e.ctrlKey) && key === 'k') { e.preventDefault(); ui.openCommandPalette(); return }
  if (key === 'escape') {
    if (ui.commandPaletteOpen) { ui.closeCommandPalette(); return }
    if (county.selectedCounty) { county.clearSelection(); return }
    if (ui.dockOpen) { ui.toggleDock(); return }
  }
  if (!fiscal.fiscalYears.length) return
  if (key === '[' || key === ']') {
    const idx = fiscal.selectedYearIndex
    const next = key === '[' ? idx - 1 : idx + 1
    const year = fiscal.fiscalYears[next]?.fiscal_year
    if (year) fiscal.fetchYearData(year)
  }
}

onMounted(() => { fiscal.initialize(); window.addEventListener('keydown', onKeydown) })
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <v-app class="fiscal-shell" :class="{ 'header-collapsed': ui.headerCollapsed }">
    <CountyMap class="map-backdrop" :layer="ui.mapLayer" :selected-code="county.selectedCounty?.county_code"
               :enrichment-data="enrichment.mapMetricValues" @county-click="onCountyClick" />
    <div class="map-vignette" />
    <MapHud />

    <AppHeader />
    <NavigationTabs />

    <transition :name="county.selectedCounty ? 'dock-fade' : 'dock-slide'" mode="out-in">
      <aside v-if="ui.dockOpen" class="command-dock" :class="[`command-dock--${mode}`, { 'command-dock--compact': compact }]" :key="county.selectedCounty ? 'dossier' : ui.activeTab" role="complementary" :aria-label="dockLabel" :data-mode="mode">
        <button class="dock-collapse" aria-label="Hide panel" @click="ui.toggleDock" title="Hide panel"><i class="mdi mdi-chevron-right" aria-hidden="true"/></button>
        <CountyDossier v-if="county.selectedCounty" />
        <DashboardContent v-else />
      </aside>
      <button v-else class="dock-expand" aria-label="Show panel" @click="ui.toggleDock" title="Show panel"><i class="mdi mdi-chevron-left" aria-hidden="true"/></button>
    </transition>
    <CommandPalette />

    <v-overlay :model-value="fiscal.loading && !fiscal.currentYear" persistent class="command-loading">
      <div class="loading-card">
        <div class="loading-radar"><span /><span /><span /></div>
        <div class="eyebrow mt-4">ESTABLISHING FISCAL LINK</div>
        <div class="loading-copy">Synchronising national data systems</div>
      </div>
    </v-overlay>
  </v-app>
</template>

