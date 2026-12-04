<script setup>
import FiscalYearSelector from './FiscalYearSelector.vue'
import { computed } from 'vue'
import { useDisplay } from 'vuetify'
import { useFiscalStore } from '../stores/fiscalStore.js'
import { useUiStore } from '../stores/uiStore.js'
import { formatCompactKES, formatCompactNumber, formatPercent } from '../utils/formatters.js'

const fiscal = useFiscalStore(); const ui = useUiStore(); const display = useDisplay()
const metrics = computed(() => [
  ['GDP GROWTH', formatPercent(fiscal.gdpGrowth, 2), 'green', 'mdi-trending-up'],
  ['INFLATION', formatPercent(fiscal.inflation, 2), 'cyan', 'mdi-chart-bell-curve'],
  ['POPULATION', fiscal.population ? formatCompactNumber(fiscal.population) : '—', 'blue', 'mdi-account-group-outline'],
  ['DEBT / GDP', fiscal.nominalGdp > 0 ? formatPercent(fiscal.debtToGdp, 1) : '—', 'red', 'mdi-scale-balance'],
  ['TREASURY BAL.', fiscal.currentBudget ? formatCompactKES(fiscal.treasuryBalance) : '—', fiscal.treasuryBalance < 0 ? 'red' : 'green', 'mdi-bank-outline'],
])
</script>
<template>
  <header class="command-header">
    <div class="header-brand">
      <v-btn v-if="!display.mdAndUp" icon variant="text" size="36" @click="ui.mobileNav = !ui.mobileNav"><i class="mdi mdi-menu"/></v-btn>
      <div class="kenya-flag"><span class="flag-black"/><span class="flag-red"/><span class="flag-green"/></div>
      <div><div class="command-title">KENYA FISCAL COMMAND</div><div class="command-subtitle">REALPOLITICSKE · NATIONAL SITUATIONAL AWARENESS</div></div>
    </div>
    <div class="header-center"><span class="live-pill"><i class="mdi mdi-circle"/> LIVE</span><span>PUBLIC FISCAL INTELLIGENCE</span></div>
    <div class="header-metrics">
      <FiscalYearSelector />
      <div v-for="metric in metrics" v-show="display.lgAndUp" :key="metric[0]" class="metric-unit" :class="`metric-${metric[2]}`">
        <i class="mdi" :class="metric[3]"/><div><span class="metric-label">{{ metric[0] }}</span><strong>{{ metric[1] }}</strong></div>
      </div>
      <v-btn icon variant="text" size="34" class="header-tool" @click="ui.compactMode = !ui.compactMode"><i class="mdi" :class="ui.compactMode ? 'mdi-arrow-expand' : 'mdi-arrow-collapse'"/></v-btn>
    </div>
  </header>
</template>
