<script setup>
import { computed } from 'vue'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { useUiStore } from '../../stores/uiStore.js'
import RevenueExpChart from '../charts/RevenueExpChart.vue'
import PieChart from '../charts/PieChart.vue'
import GaugeChart from '../charts/GaugeChart.vue'
import ChartContainer from '../charts/ChartContainer.vue'
import { formatCompactKES, formatPercent } from '../../utils/formatters.js'
import { toNumber } from '../../utils/valueState.js'
import DerivedMetricCard from '../DerivedMetricCard.vue'
import EvidenceBadge from '../EvidenceBadge.vue'

const fiscal = useFiscalStore()
const ui = useUiStore()
const budget = computed(() => fiscal.currentBudget || {})
const history = computed(() => fiscal.budgetHistory || [])
const composition = computed(() => [budget.value.recurrent_expenditure, budget.value.development_expenditure].filter((v) => Number(v) > 0))
const spend = computed(() => toNumber(budget.value.actual_expenditure))
const share = (v) => (spend.value !== null && spend.value > 0 && toNumber(v) !== null ? Math.min(100, (toNumber(v) / spend.value) * 100) : null)
const fmtKES = (value) => formatCompactKES(value)
const fmtPct = (value, digits = 1) => formatPercent(value, digits)
const rows = computed(() => [
  ['Tax + non-tax revenue forecast', budget.value.revenue_forecast, false],
  ['Tax + non-tax revenue receipts', budget.value.revenue_actual, false],
  ['Actual expenditure', budget.value.actual_expenditure, false],
  ['Recurrent expenditure', budget.value.recurrent_expenditure, true],
  ['Development expenditure', budget.value.development_expenditure, true],
  ['Debt service', budget.value.debt_service, true],
  ['County Government exchequer issues / releases', budget.value.county_transfers, true],
  ['Fiscal deficit', budget.value.fiscal_deficit, false],
])
</script>

<template>
  <div class="section-stack">
    <div class="hero-strip"><div><div class="eyebrow">NATIONAL BUDGET</div><h1>Appropriation &amp; Fiscal Position · {{ fiscal.currentYear }}</h1><p>National-government estimates and Controller of Budget outturn. The two fiscal years use their source-reported estimate bases; measurement notes are retained below.</p></div></div>

    <div class="section-evidence"><EvidenceBadge :evidence="budget.evidence" /> <span class="metric-note">Source: {{ budget.source_document || '—' }}<template v-if="budget.source_table"> · {{ budget.source_table }}</template></span></div>
    <DerivedMetricCard :derived="fiscal.derivedRevenueMinusExpenditure" />
    <div class="tile-grid">
      <div class="tile"><span class="eyebrow">TAX + NON-TAX REVENUE</span><strong class="mono">{{ fmtKES(budget.revenue_actual) }}</strong></div>
      <div class="tile"><span class="eyebrow">EXPENDITURE</span><strong class="mono">{{ fmtKES(budget.actual_expenditure) }}</strong></div>
      <div class="tile"><span class="eyebrow">DEFICIT</span><strong class="mono">{{ fmtKES(budget.fiscal_deficit) }}</strong></div>
      <div class="tile"><span class="eyebrow">EXECUTION RATE</span><strong class="mono">{{ fmtPct(fiscal.executionRate, 1) }}</strong></div>
    </div>

    <v-row dense>
      <v-col cols="12" lg="8">
        <ChartContainer eyebrow="HISTORY" title="Revenue vs Expenditure" :data="history" caption="Tax and non-tax receipts compared with national-government actual expenditure. This is not the official fiscal deficit; borrowing, grants and other financing are separately classified." empty-reason="No budget history is available from the API.">
          <RevenueExpChart />
        </ChartContainer>
      </v-col>
      <v-col cols="12" lg="4">
        <ChartContainer eyebrow="COMPOSITION" title="Recurrent vs Development" :data="composition" caption="Recurrent spending keeps government running; development spending builds assets." empty-reason="No recurrent/development split for this year.">
          <PieChart />
        </ChartContainer>
      </v-col>
    </v-row>

    <v-row dense>
      <v-col cols="12" md="5">
        <v-card class="command-panel chart-panel h-100"><div class="panel-heading"><div><div class="eyebrow">DEBT</div><h2>Debt / GDP</h2></div></div><GaugeChart :value="fiscal.debtToGdp" :no-data="fiscal.nominalGdp == null || fiscal.nominalGdp <= 0 || fiscal.debtToGdp == null" /></v-card>
      </v-col>
      <v-col cols="12" md="7">
        <v-card class="command-panel pa-4 h-100">
          <div class="panel-heading mb-3"><div><div class="eyebrow">KEY RATIOS</div><h2>Budget Indicators</h2></div></div>
          <v-row dense>
            <v-col cols="6"><div class="eyebrow">EXECUTION</div><div class="metric-large">{{ fmtPct(fiscal.executionRate, 1) }}</div></v-col>
            <v-col cols="6"><div class="eyebrow">DEFICIT / BUDGET</div><div class="metric-large red-accent">{{ fmtPct(budget.deficit_percent, 1) }}</div></v-col>
          </v-row>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="command-panel">
      <div class="panel-heading"><div><div class="eyebrow">FISCAL LEDGER</div><h2>Selected Year Measures</h2></div></div>
      <div class="table-scroll">
        <table class="data-grid">
          <thead><tr><th scope="col">Measure</th><th scope="col" class="num">Amount</th><th scope="col">Share of expenditure</th></tr></thead>
          <tbody>
            <tr v-for="[label, value, bar] in rows" :key="label">
              <td>{{ label }}</td>
              <td class="num mono">{{ fmtKES(value) }}</td>
              <td class="progress-cell"><div v-if="bar && share(value) != null" class="proj-progress"><div class="proj-progress-fill" :style="{ width: share(value) + '%' }" /></div><span v-if="bar && share(value) != null" class="cell-sub">{{ share(value).toFixed(1) }}%</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </v-card>
    <v-card v-if="budget.measurement_basis || budget.notes" class="command-panel pa-4"><div class="panel-heading mb-2"><div><div class="eyebrow">MEASUREMENT &amp; SCOPE</div><h2>How these figures are defined</h2></div></div><p class="mb-2">{{ budget.measurement_basis }}</p><p class="cell-sub">{{ budget.notes }}</p></v-card>
    <v-card class="command-panel pa-4"><div class="panel-heading mb-2"><div><div class="eyebrow">SOURCE RECORDS</div><h2>FY{{ fiscal.currentYear }} evidence archive</h2></div></div><p class="mb-3">Inspect extracted estimates, supplementary adjustments, county finance profiles, oversight records, macroeconomic tables and data-quality checks. County exchequer issues are releases, not county expenditure.</p><v-btn color="primary" variant="outlined" prepend-icon="mdi-database-search" @click="ui.setTab('Finance Archive')">Open Finance Archive</v-btn></v-card>
  </div>
</template>
