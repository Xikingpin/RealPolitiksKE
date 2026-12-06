<script setup>
import FiscalYearSelector from './FiscalYearSelector.vue'
import HeaderMetric from './HeaderMetric.vue'
import CoatOfArmsWatermark from './CoatOfArmsWatermark.vue'
import { computed } from 'vue'
import { useDisplay } from 'vuetify'
import { useFiscalStore } from '../stores/fiscalStore.js'
import { useUiStore } from '../stores/uiStore.js'
import { formatCompactNumber, formatFiscalPeriod, formatPercent, UNAVAILABLE } from '../utils/formatters.js'
import { METRIC_DEFINITIONS as DEF } from '../constants/metricDefinitions.js'

const fiscal = useFiscalStore(); const ui = useUiStore(); const display = useDisplay()
const entryFor = (keys) => keys.map((k) => fiscal.macroData?.[k]).find(Boolean) || null
// Treasury balance headline removed (decision A6). The DERIVED revenue-minus-expenditure figure lives in National Budget.
const metrics = computed(() => [
  { key: 'GDP_GROWTH', display: formatPercent(fiscal.gdpGrowth, 2), tone: 'green', icon: 'mdi-trending-up', entry: entryFor(DEF.GDP_GROWTH.keys) },
  { key: 'INFLATION', display: formatPercent(fiscal.inflation, 2), tone: 'cyan', icon: 'mdi-chart-bell-curve', entry: entryFor(DEF.INFLATION.keys) },
  { key: 'POPULATION', display: fiscal.population == null ? UNAVAILABLE : formatCompactNumber(fiscal.population), tone: 'blue', icon: 'mdi-account-group-outline', entry: entryFor(DEF.POPULATION.keys) },
  { key: 'DEBT_TO_GDP', display: formatPercent(fiscal.debtToGdp, 1), tone: 'red', icon: 'mdi-scale-balance', entry: entryFor(DEF.DEBT_TO_GDP.keys), basis: fiscal.debtToGdpBasis },
])
const years = computed(() => fiscal.fiscalYears.map((y) => y.fiscal_year))
const archiveRange = computed(() => years.value.length ? `${years.value[0]}${years.value.length > 1 ? ` – ${years.value.at(-1)}` : ''}` : UNAVAILABLE)
const period = computed(() => formatFiscalPeriod(fiscal.currentFiscalYearRecord))
</script>
<template>
  <header class="command-header" :class="{ 'command-header--collapsed': ui.headerCollapsed }" role="banner">
    <CoatOfArmsWatermark />
    <div class="header-brand">
      <v-btn v-if="!display.mdAndUp" icon variant="text" size="36" aria-label="Open navigation" @click="ui.mobileNav = !ui.mobileNav"><i class="mdi mdi-menu"/></v-btn>
      <div class="kenya-flag"><span class="flag-black"/><span class="flag-red"/><span class="flag-green"/></div>
      <div><div class="command-title">KENYA FISCAL COMMAND</div><div class="command-subtitle">REALPOLITICSKE · PUBLIC FINANCE INTELLIGENCE</div></div>
    </div>
    <div class="header-center">
      <span class="archive-pill" title="The loaded fiscal years are historical records, not current statistics."><i class="mdi mdi-archive-outline"/> HISTORICAL ARCHIVE · FY {{ archiveRange }}</span>
      <span v-if="fiscal.currentYear" class="fy-period" data-test="fy-period">FY {{ fiscal.currentYear }} · {{ period }}</span>
    </div>
    <div class="header-metrics">
      <FiscalYearSelector />
      <HeaderMetric v-for="m in metrics" v-show="display.lgAndUp" :key="m.key" :label="DEF[m.key].label.toUpperCase()" :display="m.display" :tone="m.tone" :icon="m.icon" :definition="DEF[m.key].definition" :entry="m.entry" :basis="m.basis || null" />
      <v-btn icon variant="text" size="34" class="header-tool" aria-label="Toggle compact side panel" @click="ui.compactMode = !ui.compactMode"><i class="mdi" :class="ui.compactMode ? 'mdi-arrow-expand' : 'mdi-arrow-collapse'"/></v-btn>
      <v-btn icon variant="text" size="34" class="header-tool" :aria-expanded="!ui.headerCollapsed" :aria-label="ui.headerCollapsed ? 'Expand header' : 'Collapse header'" data-test="header-toggle" @click="ui.toggleHeader()"><i class="mdi" :class="ui.headerCollapsed ? 'mdi-chevron-down' : 'mdi-chevron-up'" aria-hidden="true"/></v-btn>
    </div>
  </header>
</template>
