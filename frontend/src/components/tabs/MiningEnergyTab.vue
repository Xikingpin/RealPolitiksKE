<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { getFinanceArchiveDatasets, getFinanceArchiveDataset } from '../../api/index.js'

const fiscal = useFiscalStore()
const datasets = ref([])
const selectedDataset = ref('')
const rows = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = 20
const loading = ref(false)
const error = ref('')

const year = computed(() => fiscal.currentYear || '2014/15')
const datasetOptions = computed(() => datasets.value.map((d) => ({ title: `${d.file_name.replace(/\.csv$/i, '').replaceAll('_', ' ')} · ${Number(d.actual_row_count).toLocaleString()} rows`, value: d.dataset_key })))
const current = computed(() => datasets.value.find((d) => d.dataset_key === selectedDataset.value) || null)
const columns = computed(() => {
  if (!rows.value.length) return []
  const keys = Object.keys(rows.value[0].record_data || {})
  const preferred = ['calendar_year','fiscal_year','metric','mineral','indicator','value','quantity_tonnes','value_ksh_million','unit','status','source_document','publication','table','printed_page']
  return [...new Set([...preferred.filter((k) => keys.includes(k)), ...keys.filter((k) => !preferred.includes(k))])].slice(0, 10)
})
const formatValue = (value) => value == null || value === '' ? '—' : String(value).length > 90 ? `${String(value).slice(0, 87)}…` : String(value)

async function loadRows() {
  if (!selectedDataset.value) { rows.value = []; total.value = 0; return }
  const response = await getFinanceArchiveDataset(year.value, selectedDataset.value, { page: page.value, page_size: pageSize })
  const data = response.data?.data || {}
  rows.value = data.rows || []
  total.value = Number(data.total || 0)
}
async function load() {
  loading.value = true
  error.value = ''
  try {
    const response = await getFinanceArchiveDatasets(year.value)
    datasets.value = (response.data?.data || []).filter((d) => /energy|electric|petroleum|mineral|mining/i.test(d.file_name || ''))
    if (!datasets.value.some((d) => d.dataset_key === selectedDataset.value)) {
      selectedDataset.value = datasets.value[0]?.dataset_key || ''
    }
    page.value = 1
    await loadRows()
  } catch (e) {
    error.value = e.response?.data?.error?.message || e.message || 'Unable to load historical mining and energy datasets.'
    rows.value = []
    total.value = 0
  } finally { loading.value = false }
}
function changeDataset(value) { selectedDataset.value = value; page.value = 1; loadRows().catch((e) => { error.value = e.message }) }
function changePage(delta) { page.value = Math.max(1, page.value + delta); loadRows().catch((e) => { error.value = e.message }) }
onMounted(load)
watch(year, load)
</script>

<template>
  <div class="section-stack">
    <div class="hero-strip">
      <div>
        <div class="eyebrow">MINING &amp; ENERGY · HISTORICAL DATA</div>
        <h1>Extractives &amp; Power</h1>
        <p>Source-backed mineral, electricity and petroleum observations for the selected fiscal-year archive. Calendar-year series retain their original period and publication vintage.</p>
      </div>
      <div class="archive-stamp">FY {{ year }}<br><strong>KENYA</strong></div>
    </div>

    <div v-if="error" class="chart-empty" role="alert"><i class="mdi mdi-alert-circle-outline"/><span>{{ error }}</span></div>
    <div v-else-if="loading" class="chart-empty"><i class="mdi mdi-database-sync-outline"/><span>Loading historical sector datasets…</span></div>
    <v-card v-else class="command-panel pa-4">
      <div class="panel-heading mb-3"><div><div class="eyebrow">SOURCE DATA EXPLORER</div><h2>{{ datasets.length }} matching datasets · {{ total.toLocaleString() }} selected rows</h2></div><v-chip size="small" color="info" variant="outlined">Source archive</v-chip></div>
      <div v-if="!datasets.length" class="chart-empty">No mining or energy datasets are available for FY {{ year }} in the loaded source archive.</div>
      <template v-else>
        <v-select :model-value="selectedDataset" :items="datasetOptions" label="Choose a historical dataset" variant="outlined" density="comfortable" hide-details @update:model-value="changeDataset"/>
        <div v-if="current" class="dataset-meta mt-3">
          <span>{{ current.file_name }}</span>
          <span>{{ Number(current.actual_row_count).toLocaleString() }} source rows</span>
          <span>SHA-256 {{ current.sha256?.slice(0,12) }}…</span>
          <span>Source hash {{ current.hash_verified ? 'verified' : 'not verified' }}</span>
        </div>
        <p v-if="current?.loader_note" class="dataset-note">{{ current.loader_note }}</p>
        <div class="table-scroll mt-3">
          <table class="data-grid archive-grid">
            <thead><tr><th v-for="key in columns" :key="key">{{ key.replaceAll('_',' ') }}</th></tr></thead>
            <tbody>
              <tr v-for="row in rows" :key="row.row_number"><td v-for="key in columns" :key="`${row.row_number}-${key}`">{{ formatValue(row.record_data?.[key]) }}</td></tr>
              <tr v-if="!rows.length"><td :colspan="columns.length || 1" class="text-center py-5">No rows in this dataset.</td></tr>
            </tbody>
          </table>
        </div>
        <div class="archive-pagination">
          <span>Showing {{ total ? ((page-1)*pageSize+1).toLocaleString() : 0 }}–{{ Math.min(page*pageSize,total).toLocaleString() }} of {{ total.toLocaleString() }} records</span>
          <div><v-btn size="small" variant="outlined" :disabled="page <= 1" @click="changePage(-1)">Previous</v-btn><span>Page {{ page }} / {{ Math.max(1,Math.ceil(total/pageSize)) }}</span><v-btn size="small" variant="outlined" :disabled="page >= Math.ceil(total/pageSize)" @click="changePage(1)">Next</v-btn></div>
        </div>
        <div class="dataset-note mt-3">These are the extracted source records. A dataset's presence does not mean every row is approved as a curated dashboard indicator; units, year basis and source status remain attached to each record.</div>
      </template>
    </v-card>
  </div>
</template>
