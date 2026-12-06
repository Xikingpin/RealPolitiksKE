<script setup>
import { computed } from 'vue'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { useCountyStore } from '../../stores/countyStore.js'
import RevenueExpChart from '../charts/RevenueExpChart.vue'
import GaugeChart from '../charts/GaugeChart.vue'
import VarianceObservations from '../VarianceObservations.vue'
import DerivedMetricCard from '../DerivedMetricCard.vue'
import { formatCompactKES, formatCompactNumber, formatPercent } from '../../utils/formatters.js'

const fiscal = useFiscalStore()
const county = useCountyStore()
const budget = computed(() => fiscal.currentBudget || {})
const fmtKES = (value) => value == null ? '—' : formatCompactKES(value)
const fmtPct = (value, digits = 1) => value == null ? '—' : formatPercent(value, digits)
</script>
<template>
  <div class="section-stack dock-stack">
    <section class="hero-strip dock-hero">
      <div><div class="eyebrow">NATIONAL COMMAND OVERVIEW</div><h2>Fiscal position · FY {{ fiscal.currentYear || '—' }}</h2><p>Click any county on the map to open its dossier.</p></div>
    </section>

    <v-row dense>
      <v-col cols="6"><v-card class="metric-card"><div class="eyebrow">TAX + NON-TAX REVENUE</div><div class="metric-large">{{ fmtKES(budget.revenue_actual) }}</div></v-card></v-col>
      <v-col cols="6"><v-card class="metric-card"><div class="eyebrow">EXPENDITURE</div><div class="metric-large">{{ fmtKES(budget.actual_expenditure) }}</div></v-card></v-col>
      <v-col cols="6"><v-card class="metric-card"><div class="eyebrow">PUBLIC DEBT</div><div class="metric-large red-accent">{{ fmtKES(budget.public_debt) }}</div></v-card></v-col>
      <v-col cols="6"><v-card class="metric-card"><div class="eyebrow">GDP GROWTH</div><div class="metric-large green-accent">{{ fmtPct(fiscal.gdpGrowth,2) }}</div></v-card></v-col>
    </v-row>

    <v-card class="command-panel risk-panel"><div class="panel-heading"><div><div class="eyebrow">PUBLIC DEBT</div><h2>Debt-to-GDP ratio</h2></div></div><GaugeChart :value="fiscal.debtToGdp" :no-data="fiscal.debtToGdp == null"/><div class="gauge-note">{{ fiscal.debtToGdpBasis?.kind === 'derived' ? 'Calculated by the platform (DERIVED): ' + fiscal.debtToGdpBasis.formula + '.' : 'Published ratio where available.' }} Historical record; not a current statistic. Open the DEBT / GDP metric in the header for source and notes.</div></v-card>

    <v-card class="command-panel fiscal-records"><div class="panel-heading"><div><div class="eyebrow">FISCAL RECORDS</div><h2>Position and coverage</h2></div></div><DerivedMetricCard :derived="fiscal.derivedRevenueMinusExpenditure" /><div class="record-row"><span>EXECUTION RATE</span><strong>{{ fmtPct(fiscal.executionRate,1) }}</strong></div><div class="record-row"><span>COUNTIES LOADED</span><strong>{{ formatCompactNumber(county.counties.length) }}/47</strong></div><div class="record-row"><span>MACRO OBSERVATIONS</span><strong>{{ Object.keys(fiscal.macroData).filter((key) => key !== 'fiscal_year').length }}</strong></div></v-card>

    <v-card class="command-panel chart-panel"><div class="panel-heading"><div><div class="eyebrow">FISCAL TRAJECTORY</div><h2>Revenue vs Expenditure</h2></div></div><RevenueExpChart/></v-card>

    <VarianceObservations class="dock-gazette" />
  </div>
</template>
