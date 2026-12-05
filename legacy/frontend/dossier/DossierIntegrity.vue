<script setup>
import { computed } from 'vue'
import { useCountyStore } from '../../stores/countyStore.js'
import { useEnrichmentStore } from '../../stores/enrichmentStore.js'
import { flagCounties, riskScore } from '../../utils/flags.js'
import { formatCompactKES, formatPercent } from '../../utils/formatters.js'

const countyStore = useCountyStore()
const enrichment = useEnrichmentStore()
const county = computed(() => countyStore.selectedCounty || {})
const summary = computed(() => county.value.allocation_summary || {})
const approved = computed(() => Number(summary.value.approved_amount || 0))
const disbursed = computed(() => Number(summary.value.actual_disbursed || 0))
const execution = computed(() => (approved.value > 0 ? (disbursed.value / approved.value) * 100 : 0))

const cb = computed(() => enrichment.countyBudget)
const cls = computed(() => cb.value?.budget_by_classification || {})
const dev = computed(() => cls.value.development_expenditure || null)
const comp = computed(() => cls.value.compensation_of_employees || null)
const grand = computed(() => cls.value.grand_total || null)

const score = computed(() => riskScore(county.value, { [county.value.county_code]: cb.value }))
const flags = computed(() => flagCounties([county.value], { [county.value.county_code]: cb.value }))
const sevWord = computed(() => (score.value >= 70 ? 'critical' : score.value >= 45 ? 'elevated' : 'stable'))
const econ = computed(() => enrichment.countyEconomy || {})
</script>

<template>
  <div>
    <div class="dossier-head">
      <div class="eyebrow">INTEGRITY ASSESSMENT</div>
      <h2>Risk score {{ score }}/100 <span :class="score >= 70 ? 'red-accent' : score >= 45 ? '' : 'green-accent'" style="font-size:13px">· {{ sevWord }}</span></h2>
    </div>

    <div class="dossier-metrics">
      <div><span>POPULATION</span><strong>{{ econ.population ? (econ.population / 1e6).toFixed(2) + 'M' : '—' }}</strong></div>
      <div><span>POVERTY</span><strong>{{ econ.poverty ? formatPercent(econ.poverty, 0) : '—' }}</strong></div>
      <div><span>APPROVED</span><strong>{{ formatCompactKES(approved) }}</strong></div>
      <div><span>EXECUTION</span><strong :class="execution < 60 ? 'red-accent' : 'green-accent'">{{ formatPercent(execution, 1) }}</strong></div>
    </div>

    <div class="dossier-section" v-if="grand">
      <div class="dossier-section-title">Budget implementation · CGBIRR</div>
      <div class="dossier-program">
        <div class="dossier-program-top"><strong>Development expenditure</strong>
          <span :class="(dev?.executive_absorption_pct ?? 100) < 45 ? 'red-accent' : ''">{{ dev?.executive_absorption_pct ?? '—' }}%</span></div>
        <div class="dossier-program-meta">absorption of {{ formatCompactKES(dev?.executive_revised_budget_ksh || 0) }} revised budget</div>
      </div>
      <div class="dossier-program">
        <div class="dossier-program-top"><strong>Compensation of employees</strong>
          <span :class="(comp?.executive_expenditure_ksh || 0) / (grand?.executive_expenditure_ksh || 1) > 0.55 ? 'red-accent' : ''">{{ formatPercent((comp?.executive_expenditure_ksh || 0) / (grand?.executive_expenditure_ksh || 1) * 100, 0) }}</span></div>
        <div class="dossier-program-meta">share of total executive spend</div>
      </div>
    </div>

    <div class="dossier-section">
      <div class="dossier-section-title">Why this county is flagged</div>
      <div v-if="!flags.length" class="dossier-empty">No flags against current rules.</div>
      <div v-for="f in flags" :key="f.rule" class="dossier-program">
        <div class="dossier-program-top"><strong>{{ f.title }}</strong><span :class="f.sev === 'critical' ? 'red-accent' : ''">{{ formatCompactKES(f.amount) }}</span></div>
        <div class="dossier-program-meta">{{ f.detail }}</div>
      </div>
    </div>
  </div>
</template>