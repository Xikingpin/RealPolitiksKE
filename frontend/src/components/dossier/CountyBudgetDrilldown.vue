<script setup>
// County selection → dossier → approved budget → recurrent/development expenditure →
// available economic/programme classifications → source evidence.
import { computed, ref, watch } from 'vue'
import { getCountyBudgetDrilldown } from '../../api/index.js'
import { useCountyStore } from '../../stores/countyStore.js'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { useUiStore } from '../../stores/uiStore.js'
import BudgetNode from './BudgetNode.vue'
import EvidenceBadge from '../EvidenceBadge.vue'
import { formatCompactKES, formatFiscalPeriod, UNAVAILABLE } from '../../utils/formatters.js'

const county = useCountyStore()
const fiscal = useFiscalStore()
const ui = useUiStore()
const view = ref(null)
const state = ref('idle') // idle | loading | ready | error
const error = ref('')

watch([() => county.selectedCounty?.county_code, () => fiscal.currentYear], async ([code, fy]) => {
  view.value = null; error.value = ''
  if (!code || !fy) { state.value = 'idle'; return }
  state.value = 'loading'
  try {
    const res = await getCountyBudgetDrilldown(code, fy)
    view.value = res?.data?.data ?? null
    state.value = view.value ? 'ready' : 'error'
    if (!view.value) error.value = 'The server returned no data.'
  } catch (e) {
    state.value = 'error'
    error.value = e?.response?.data?.error?.message || e.message || 'Request failed.'
  }
}, { immediate: true })

const period = computed(() => formatFiscalPeriod({ start_date: view.value?.period?.start, end_date: view.value?.period?.end }))
const avail = (k) => view.value?.classification_availability?.[k] === 'available'
const openArchive = () => ui.setTab('Finance Archive')
</script>

<template>
  <section class="cbd" aria-labelledby="cbd-title" data-test="county-budget">
    <div v-if="state === 'idle'" class="dossier-empty">Select a county on the map to see its budget transparency record.</div>
    <div v-else-if="state === 'loading'" class="dossier-empty" role="status">Loading county budget record…</div>
    <div v-else-if="state === 'error'" class="dossier-empty" role="alert" data-test="error">Could not load the county budget record: {{ error }}</div>
    <template v-else-if="view">
      <header class="cbd-head">
        <div class="eyebrow">COUNTY BUDGET TRANSPARENCY</div>
        <h3 id="cbd-title">{{ view.county.name }} · FY {{ view.fiscal_year }}</h3>
        <div class="cbd-period" data-test="period">{{ period }}</div>
        <div class="cbd-banner" data-test="banner"><i class="mdi mdi-archive-outline" aria-hidden="true" /> Historical record, not a current statistic. {{ view.review_notice }}</div>
      </header>

      <div v-if="view.availability !== 'available'" class="dossier-empty" data-test="unavailable">
        <template v-if="view.availability === 'not_loaded'">{{ view.notes[0] }}</template>
        <template v-else>No budget values are reported for this county in the loaded sources.</template>
      </div>

      <template v-else>
        <div class="cbd-class" data-test="classification-availability">
          <span class="evidence-chip" :class="avail('economic') ? 'ev-official' : 'ev-unmapped'">Economic classification: {{ avail('economic') ? 'available' : 'not available' }}</span>
          <span class="evidence-chip" :class="avail('programme') ? 'ev-official' : 'ev-unmapped'">Programme classification: {{ avail('programme') ? 'available' : 'not available' }}</span>
          <p class="metric-note">{{ view.classification_availability.note }}</p>
        </div>

        <div v-for="s in view.sections" :key="s.id" class="cbd-section" :data-test="`section-${s.id}`">
          <h4>{{ s.title }}</h4>
          <p v-if="s.unavailable" class="dossier-empty">{{ s.unavailable }}</p>
          <ul v-else class="bn-list"><BudgetNode v-for="n in s.nodes" :key="n.id" :node="n" :start-open="['budget', 'expenditure', 'economic'].includes(s.id)" @open-archive="openArchive" /></ul>
        </div>

        <div v-if="view.checks.length" class="cbd-section" data-test="checks">
          <h4>Consistency checks (descriptive)</h4>
          <div v-for="c in view.checks" :key="c.id" class="cbd-check">
            <strong>{{ c.label }}</strong>
            <p>{{ c.detail }}</p>
            <EvidenceBadge :evidence="c.evidence" />
          </div>
          <p class="metric-note">These compare two published tables; a difference can reflect rounding, timing or classification and is not an assessment of cause.</p>
        </div>

        <div v-if="view.notes.length" class="metric-note" data-test="notes"><p v-for="n in view.notes" :key="n">{{ n }}</p></div>

        <div class="cbd-section" data-test="sources">
          <h4>Source documents</h4>
          <div v-for="s in view.sources" :key="s.file" class="cbd-source">
            <strong>{{ s.title || s.file }}</strong>
            <div class="metric-note">{{ s.institution || UNAVAILABLE }} · {{ s.file }}<template v-if="s.sha256"> · SHA-256 {{ s.sha256.slice(0, 12) }}…</template></div>
            <a v-if="s.url" :href="s.url" target="_blank" rel="noopener noreferrer">Open source document</a>
            <span v-if="s.register_entry" class="metric-note">Source register entry not found.</span>
          </div>
        </div>
      </template>
    </template>
  </section>
</template>
