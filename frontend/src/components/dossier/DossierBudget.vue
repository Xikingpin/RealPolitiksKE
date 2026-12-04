<script setup>
import { computed } from 'vue'
import { useEnrichmentStore } from '../../stores/enrichmentStore.js'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { formatCompactKES, formatPercent } from '../../utils/formatters.js'

const enrichment = useEnrichmentStore()
const fiscal = useFiscalStore()
const budget = computed(() => enrichment.countyBudget)
const snapshot = computed(() => budget.value?.finance_snapshot || null)
const metrics = computed(() => snapshot.value?.metrics || {})
const rows = computed(() => budget.value?.budget_by_classification || [])
const arrears = computed(() => budget.value?.revenue_arrears)

const historicalRows = computed(() => {
  const m = metrics.value
  const rows = []
  const add = (label, value, unit = 'kes') => { if (value !== null && value !== undefined && value !== '') rows.push({ label, value, unit }) }
  if (fiscal.currentYear === '2013/14') {
    add('County budget total', m.budget_total_kes_million, 'kes_mn')
    add('County Assembly budget', m.assembly_budget_kes_million, 'kes_mn')
    add('County Executive budget', m.executive_budget_kes_million, 'kes_mn')
    add('County Assembly expenditure', m.assembly_total_expenditure_kes_million, 'kes_mn')
    add('County Executive recurrent expenditure', m.executive_recurrent_expenditure_kes_million, 'kes_mn')
    add('County Executive development expenditure', m.executive_development_expenditure_kes_million, 'kes_mn')
    add('Derived expenditure total', m.total_county_expenditure_kes_million, 'kes_mn')
    add('Derived overall absorption', m.derived_overall_absorption_pct, 'pct')
    add('Local revenue actual', m.profile_fields?.actual_local_revenue_kes_million, 'kes_mn')
    add('Local revenue target', m.profile_fields?.budget_local_revenue_target_kes_million, 'kes_mn')
  } else if (fiscal.currentYear === '2014/15') {
    add('Approved county budget', m.budget_total_kes, 'kes')
    add('Approved recurrent allocation', m.budget_recurrent_kes, 'kes')
    add('Approved development allocation', m.budget_development_kes, 'kes')
    add('National transfers received', m.national_transfers_received_kes, 'kes')
    add('County own-source revenue actual', m.own_source_revenue_actual_kes, 'kes')
    add('County own-source revenue target', m.own_source_revenue_target_kes, 'kes')
    add('Own-source revenue performance', m.own_source_revenue_to_target_pct, 'pct')
    add('Total county expenditure', m.total_county_expenditure_kes, 'kes')
    add('Expenditure as % of released funds', m.expenditure_as_pct_of_released_funds, 'pct')
    add('Recurrent expenditure', m.recurrent_expenditure_kes, 'kes')
    add('Development expenditure', m.development_expenditure_kes, 'kes')
    add('Recurrent absorption', m.recurrent_absorption_rate_pct, 'pct')
    add('Development absorption', m.development_absorption_rate_pct, 'pct')
    add('Q1 own-source revenue', m.local_revenue_quarters_kes?.q1, 'kes')
    add('Q2 own-source revenue', m.local_revenue_quarters_kes?.q2, 'kes')
    add('Q3 own-source revenue', m.local_revenue_quarters_kes?.q3, 'kes')
    add('Q4 own-source revenue', m.local_revenue_quarters_kes?.q4, 'kes')
  }
  return rows
})
const formatRow = (row) => row.unit === 'pct'
  ? formatPercent(row.value, 1)
  : row.unit === 'kes_mn'
    ? `KES ${Number(row.value).toLocaleString(undefined, { maximumFractionDigits: 2 })}m`
    : formatCompactKES(row.value)

const CLASS_LABELS = {
  total_recurrent_expenditure: 'Total Recurrent',
  compensation_of_employees: 'Compensation of Employees',
  operations_and_maintenance: 'Operations & Maintenance',
  development_expenditure: 'Development',
  grand_total: 'Grand Total',
}
</script>

<template>
  <div v-if="!budget && enrichment.tabLoading" class="dossier-empty">Loading county finance…</div>
  <div v-else-if="!budget" class="dossier-empty">No county finance record is available for FY {{ fiscal.currentYear }}.</div>
  <div v-else class="dossier-stack">
    <div v-if="snapshot" class="dossier-section">
      <div class="dossier-section-title">Controller of Budget county finance · FY {{ fiscal.currentYear }}</div>
      <div v-if="historicalRows.length" class="dossier-metrics">
        <div v-for="row in historicalRows" :key="row.label"><span>{{ row.label }}</span><strong>{{ formatRow(row) }}</strong></div>
      </div>
      <div v-else class="dossier-empty">No numeric county snapshot fields are available.</div>
      <div class="dossier-caption">{{ snapshot.source_document }} · PDF page {{ snapshot.source_pdf_page || 'not specified' }} · {{ snapshot.source_status }}</div>
      <div class="dossier-caption">These are source-reported county measures. Transfers received, county own-source revenue, releases and expenditure are separate concepts; missing fields are not treated as zero.</div>
    </div>

    <div v-if="rows.length" class="dossier-section">
      <div class="dossier-section-title">Curated classification performance · FY {{ fiscal.currentYear }}</div>
      <div v-for="r in rows" :key="r.classification" class="dossier-budget-row" :class="{ 'dossier-budget-total': r.classification === 'grand_total' }">
        <div class="dossier-budget-top">
          <span>{{ CLASS_LABELS[r.classification] || r.classification }}</span>
          <strong v-if="r.executive_absorption_pct != null" :class="r.executive_absorption_pct < 70 ? 'red-accent' : 'green-accent'">{{ formatPercent(r.executive_absorption_pct, 1) }}</strong>
          <strong v-else class="dossier-muted">—</strong>
        </div>
        <div class="dossier-budget-meta">
          <span>Revised: {{ formatCompactKES(r.executive_revised_budget_ksh) }}</span>
          <span>Spent: {{ r.executive_expenditure_ksh != null ? formatCompactKES(r.executive_expenditure_ksh) : '—' }}</span>
        </div>
      </div>
    </div>

    <div class="dossier-section" v-if="arrears">
      <div class="dossier-section-title">Revenue arrears</div>
      <div class="dossier-metrics">
        <div><span>Opening</span><strong>{{ formatCompactKES(arrears.opening_total_ksh_m * 1e6) }}</strong></div>
        <div><span>Closing</span><strong :class="arrears.closing_total_ksh_m > arrears.opening_total_ksh_m ? 'red-accent' : 'green-accent'">{{ formatCompactKES(arrears.closing_total_ksh_m * 1e6) }}</strong></div>
      </div>
      <div class="dossier-caption">Revenue arrears are owed to the county by ratepayers. They are not pending bills owed by the county to suppliers.</div>
    </div>
    <div v-if="!snapshot && !rows.length && !arrears" class="dossier-empty">No numeric county budget-performance records are available for FY {{ fiscal.currentYear }}.</div>
  </div>
</template>
