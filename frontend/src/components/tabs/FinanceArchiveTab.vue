<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import {
  getFinanceArchiveOverview,
  getFinanceArchiveDatasets,
  getFinanceArchiveDataset,
  getFinanceArchiveSources,
} from '../../api/index.js'

const fiscal = useFiscalStore()
const archiveYear = computed(() => fiscal.currentYear || '2014/15')
const overview = ref(null)
const datasets = ref([])
const sources = ref([])
const selectedDataset = ref('')
const rows = ref([])
const page = ref(1)
const pageSize = 25
const total = ref(0)
const searchInput = ref('')
const search = ref('')
const loading = ref(false)
const loadingRows = ref(false)
const error = ref('')
const selectedRecord = ref(null)
const detailOpen = ref(false)

const currentDataset = computed(() => datasets.value.find((item) => item.dataset_key === selectedDataset.value) || null)
const countyProfileRows = computed(() => {
  const profile = datasets.value.find((item) => /county.*profile|county_financial_performance_narrative/i.test(item.file_name || ''))
  return Number(profile?.actual_row_count || 0)
})
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))
const visibleColumns = computed(() => {
  if (!rows.value.length) return []
  const keys = Object.keys(rows.value[0].record_data || {})
  const priority = [
    'county_name', 'county_name_as_reported', 'vote_code', 'vote_name', 'budget_type',
    'stage', 'budget_class', 'row_label', 'sector_or_class', 'metric', 'record_code',
    'record_title', 'gross_expenditure_kes', 'net_expenditure_kes', 'actual_expenditure_fy2013_14_kes_bn',
    'review_status', 'source_status', 'pdf_page', 'printed_page',
  ]
  const ordered = [...priority.filter((key) => keys.includes(key)), ...keys.filter((key) => !priority.includes(key))]
  return [...new Set(ordered)].slice(0, 9)
})
const datasetLabel = (item) => String(item?.file_name || '').replace(/\.csv$/i, '').replaceAll('_', ' ')
const roleLabel = (role) => ({
  FINANCIAL_OR_OVERSIGHT_STAGING: 'Finance / oversight',
  QA_AND_CONTROL_DATA: 'Quality control',
  REFERENCE_AND_PROVENANCE: 'Reference / provenance',
  RAW_EXTRACTION_SUPPORT: 'Extraction support',
}[role] || role || '—')
const displayValue = (value) => {
  if (value == null || value === '') return '—'
  const text = typeof value === 'object' ? JSON.stringify(value) : String(value)
  return text.length > 100 ? `${text.slice(0, 97)}…` : text
}

async function loadRows() {
  if (!selectedDataset.value) return
  loadingRows.value = true
  try {
    const response = await getFinanceArchiveDataset(archiveYear.value, selectedDataset.value, {
      page: page.value,
      page_size: pageSize,
      search: search.value || undefined,
    })
    const data = response.data?.data || {}
    rows.value = data.rows || []
    total.value = Number(data.total || 0)
  } catch (cause) {
    error.value = cause.response?.data?.error?.message || cause.message || 'Unable to load dataset rows.'
    rows.value = []
    total.value = 0
  } finally {
    loadingRows.value = false
  }
}

async function loadArchive() {
  loading.value = true
  error.value = ''
  try {
    const [overviewResponse, datasetsResponse, sourcesResponse] = await Promise.all([
      getFinanceArchiveOverview(archiveYear.value),
      getFinanceArchiveDatasets(archiveYear.value),
      getFinanceArchiveSources(archiveYear.value),
    ])
    overview.value = overviewResponse.data?.data || null
    datasets.value = datasetsResponse.data?.data || []
    sources.value = sourcesResponse.data?.data || []
    if (!datasets.value.some((item) => item.dataset_key === selectedDataset.value)) {
      const preferred = datasets.value.find((item) => /national_budget_performance_aggregate|CoB_National_Overall_Performance/i.test(item.file_name || ''))
      selectedDataset.value = preferred?.dataset_key || datasets.value[0]?.dataset_key || ''
    }
  } catch (cause) {
    error.value = cause.response?.data?.error?.message || cause.message || `The FY${archiveYear.value} archive could not be loaded.`
  } finally {
    loading.value = false
  }
  if (selectedDataset.value) await loadRows()
}

function applySearch() { page.value = 1; search.value = searchInput.value.trim(); loadRows() }
function changeDataset(value) { selectedDataset.value = value; page.value = 1; search.value = ''; searchInput.value = ''; loadRows() }
function inspect(row) { selectedRecord.value = row; detailOpen.value = true }
function changePage(nextPage) { page.value = Math.min(pageCount.value, Math.max(1, nextPage)); loadRows() }

onMounted(loadArchive)
watch(archiveYear, () => { overview.value = null; datasets.value = []; sources.value = []; rows.value = []; total.value = 0; loadArchive() })
</script>

<template>
  <div class="section-stack">
    <div class="hero-strip">
      <div>
        <div class="eyebrow">HISTORICAL FINANCE · SOURCE ARCHIVE</div>
        <h1>FY {{ archiveYear }} Finance Archive</h1>
        <p>National Treasury estimates, Controller of Budget execution, county financial profiles, audit/PAC material and extraction QA—kept with their original source fields.</p>
      </div>
      <div class="archive-stamp">FY {{ archiveYear }}<br><strong>KENYA</strong></div>
    </div>

    <div v-if="error" class="chart-empty" role="alert"><i class="mdi mdi-alert-circle-outline" /><span>{{ error }}</span></div>
    <div v-else-if="loading" class="chart-empty"><i class="mdi mdi-database-sync-outline" /><span>Loading source archive…</span></div>
    <template v-else-if="overview">
      <div class="tile-grid">
        <div class="tile"><span class="eyebrow">STAGED DATASETS</span><strong class="mono">{{ Number(overview.dataset_count).toLocaleString() }}</strong><small>Manifest-selected CSV files</small></div>
        <div class="tile"><span class="eyebrow">SOURCE ROWS</span><strong class="mono">{{ Number(overview.staged_row_count).toLocaleString() }}</strong><small>Raw source and QA rows</small></div>
        <div class="tile"><span class="eyebrow">COUNTY PROFILES</span><strong class="mono">{{ countyProfileRows.toLocaleString() }}</strong><small>Rows in county financial profile dataset</small></div>
        <div class="tile"><span class="eyebrow">HASH / ROW CHECKS</span><strong class="mono">{{ overview.verified_datasets }}/{{ overview.dataset_count }}</strong><small>Verified during seed</small></div>
      </div>

      <v-card class="command-panel pa-4 archive-warning">
        <div class="panel-heading mb-2"><div><div class="eyebrow">DATA GOVERNANCE</div><h2>Staging is not the same as approval</h2></div><v-chip color="warning" variant="outlined" size="small">Review required</v-chip></div>
        <p>All manifest-selected datasets are retained in the archive with SHA-256 and row-count checks. The source manifest marks every dataset <strong>not promoted to curated</strong>. Values shown here are inspectable source transcriptions, not independently certified final indicators. Blank values remain blank; county budgets and releases are not relabelled as equitable-share allocations.</p>
        <div class="archive-counts">
          <span><strong>{{ overview.financial_datasets }}</strong> Finance / oversight</span>
          <span><strong>{{ overview.qa_datasets }}</strong> QA / controls</span>
          <span><strong>{{ overview.provenance_datasets }}</strong> Provenance</span>
          <span><strong>{{ overview.support_datasets }}</strong> Extraction support</span>
          <span><strong>{{ overview.source_documents }}</strong> Source register entries</span>
        </div>
      </v-card>

      <v-card class="command-panel pa-4">
        <div class="panel-heading mb-3"><div><div class="eyebrow">DATASET EXPLORER</div><h2>Inspect extracted records</h2></div></div>
        <v-row dense align="center">
          <v-col cols="12" md="7">
            <v-select
              :model-value="selectedDataset"
              :items="datasets.map((item) => ({ title: `${datasetLabel(item)} · ${item.actual_row_count.toLocaleString()} rows`, value: item.dataset_key }))"
              label="Select a staged dataset"
              variant="outlined"
              density="comfortable"
              hide-details
              @update:model-value="changeDataset"
            />
          </v-col>
          <v-col cols="8" md="4">
            <v-text-field v-model="searchInput" label="Search selected dataset" placeholder="County, vote, metric…" variant="outlined" density="comfortable" hide-details @keyup.enter="applySearch" />
          </v-col>
          <v-col cols="4" md="1"><v-btn block color="primary" height="48" @click="applySearch">Search</v-btn></v-col>
        </v-row>
        <div v-if="currentDataset" class="dataset-meta mt-3">
          <span>{{ roleLabel(currentDataset.dataset_role) }}</span>
          <span>{{ Number(currentDataset.actual_row_count).toLocaleString() }} rows · {{ currentDataset.expected_column_count }} columns</span>
          <span>SHA-256 {{ currentDataset.sha256?.slice(0, 12) }}…</span>
          <span>Source hash {{ currentDataset.hash_verified ? 'verified' : 'not verified' }}</span>
        </div>
        <p v-if="currentDataset?.loader_note" class="dataset-note">{{ currentDataset.loader_note }}</p>

        <div class="table-scroll mt-3">
          <table class="data-grid archive-grid">
            <thead><tr><th v-for="key in visibleColumns" :key="key">{{ key.replaceAll('_', ' ') }}</th><th>Source / review</th><th>Record</th></tr></thead>
            <tbody>
              <tr v-for="row in rows" :key="row.row_number">
                <td v-for="key in visibleColumns" :key="`${row.row_number}-${key}`" :title="row.record_data?.[key] || ''">{{ displayValue(row.record_data?.[key]) }}</td>
                <td><span>{{ row.source_document || '—' }}</span><small class="cell-sub">{{ row.source_page ? `PDF p. ${row.source_page}` : '' }} {{ row.review_status || '' }}</small></td>
                <td><v-btn size="x-small" variant="text" color="primary" @click="inspect(row)">Inspect</v-btn></td>
              </tr>
              <tr v-if="!rows.length"><td :colspan="visibleColumns.length + 2" class="text-center py-6">{{ loadingRows ? 'Loading records…' : 'No rows match this search.' }}</td></tr>
            </tbody>
          </table>
        </div>
        <div class="archive-pagination">
          <span>Showing {{ total ? ((page - 1) * pageSize + 1).toLocaleString() : 0 }}–{{ Math.min(page * pageSize, total).toLocaleString() }} of {{ total.toLocaleString() }} records</span>
          <div><v-btn size="small" variant="outlined" :disabled="page <= 1 || loadingRows" @click="changePage(page - 1)">Previous</v-btn><span>Page {{ page }} / {{ pageCount }}</span><v-btn size="small" variant="outlined" :disabled="page >= pageCount || loadingRows" @click="changePage(page + 1)">Next</v-btn></div>
        </div>
      </v-card>

      <v-card class="command-panel pa-4">
        <div class="panel-heading mb-3"><div><div class="eyebrow">SOURCE REGISTER</div><h2>Document provenance</h2></div><span class="cell-sub">{{ sources.length }} entries</span></div>
        <div class="table-scroll">
          <table class="data-grid">
            <thead><tr><th>Institution</th><th>Document</th><th>Coverage / type</th><th>Local file verification</th><th>Repository</th></tr></thead>
            <tbody>
              <tr v-for="source in sources" :key="source.source_key">
                <td>{{ source.institution || '—' }}</td>
                <td>{{ source.document_title }}<small class="cell-sub">{{ source.local_filename || source.source_key }}</small></td>
                <td>{{ source.fiscal_year_or_period || '—' }} · {{ source.document_type || '—' }}</td>
                <td><span>{{ source.local_sha256 ? 'SHA-256 recorded' : 'No local hash recorded' }}</span><small class="cell-sub">{{ source.review_status || source.retrieval_status || '—' }}</small></td>
                <td><a v-if="source.repository_record_url" :href="source.repository_record_url" target="_blank" rel="noopener">Repository record</a><a v-else-if="source.source_url" :href="source.source_url" target="_blank" rel="noopener">Source link</a><span v-else>Local upload / no URL</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </v-card>
    </template>
    <div v-else class="chart-empty"><i class="mdi mdi-database-off-outline" /><span>The FY {{ archiveYear }} finance archive has not been seeded in this database.</span></div>

    <v-dialog v-model="detailOpen" max-width="1000">
      <v-card class="command-panel pa-4">
        <div class="panel-heading mb-3"><div><div class="eyebrow">SOURCE ROW {{ selectedRecord?.row_number }}</div><h2>Complete extracted record</h2></div><v-btn icon="mdi-close" variant="text" @click="detailOpen = false" /></div>
        <div class="record-detail"><div v-for="(value, key) in selectedRecord?.record_data" :key="key" class="record-detail-row"><strong>{{ key.replaceAll('_', ' ') }}</strong><span>{{ value === '' || value == null ? '—' : value }}</span></div></div>
        <div class="dataset-note mt-3">{{ selectedRecord?.source_document || 'Source document not specified' }} · {{ selectedRecord?.source_page ? `PDF page ${selectedRecord.source_page}` : 'Page not specified' }} · {{ selectedRecord?.review_status || 'No row-level review status supplied' }}</div>
      </v-card>
    </v-dialog>
  </div>
</template>
