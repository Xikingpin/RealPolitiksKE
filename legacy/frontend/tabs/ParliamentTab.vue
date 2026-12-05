<script setup>
import { computed, ref } from 'vue'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { formatDate } from '../../utils/formatters.js'

const fiscal = useFiscalStore()
const query = ref('')
const house = ref('All')
const items = computed(() => fiscal.parliament || [])
const houses = computed(() => ['All', ...Array.from(new Set(items.value.map((r) => r.house).filter(Boolean))).sort()])
const isBill = (r) => /bill/i.test(`${r.record_type || ''} ${r.title || ''}`)
const filtered = computed(() => items.value
  .filter((r) => house.value === 'All' || r.house === house.value)
  .filter((row) => {
    const q = query.value.trim().toLowerCase()
    return !q || [row.title, row.house, row.record_type, row.committee, row.bill_number, row.status].some((v) => String(v || '').toLowerCase().includes(q))
  }))
const stats = computed(() => ({
  total: items.value.length,
  bills: items.value.filter(isBill).length,
  committees: new Set(items.value.map((r) => r.committee).filter(Boolean)).size,
}))
function statusClass(s) {
  const t = String(s || '').toLowerCase()
  if (/pass|assent|approv|adopt|enact/.test(t)) return 'status-ok'
  if (/withdraw|reject|defeat|lost/.test(t)) return 'status-bad'
  if (/pend|committee|reading|tabled|stage/.test(t)) return 'status-warn'
  return t ? 'status-neutral' : 'status-unknown'
}
</script>

<template>
  <div class="section-stack">
    <div class="hero-strip"><div><div class="eyebrow">LEGISLATIVE COMMAND</div><h1>Parliamentary Records · {{ fiscal.currentYear }}</h1><p>Bills, sitting records and committee activity for the selected fiscal year.</p></div></div>

    <div class="tile-grid">
      <div class="tile"><span class="eyebrow">RECORDS</span><strong class="mono">{{ stats.total }}</strong></div>
      <div class="tile"><span class="eyebrow">BILLS</span><strong class="mono">{{ stats.bills }}</strong></div>
      <div class="tile"><span class="eyebrow">COMMITTEES ACTIVE</span><strong class="mono">{{ stats.committees }}</strong></div>
    </div>

    <v-card class="command-panel">
      <div class="panel-heading"><div><div class="eyebrow">REGISTER</div><h2>Records</h2></div></div>
      <div class="filter-bar" style="padding:0 16px">
        <div class="filter-search"><i class="mdi mdi-magnify" /><input v-model="query" placeholder="Search title, committee, bill number, status…" aria-label="Search parliamentary records" /></div>
        <div class="filter-chips"><button v-for="h in houses" :key="h" class="filter-chip" :class="{ active: house === h }" @click="house = h">{{ h }}</button></div>
        <span class="filter-count">{{ filtered.length }} of {{ items.length }}</span>
      </div>
      <div class="table-scroll">
        <table class="data-grid">
          <thead><tr><th scope="col">Title</th><th scope="col">House</th><th scope="col">Type</th><th scope="col">Date</th><th scope="col">Status</th></tr></thead>
          <tbody>
            <tr v-for="row in filtered" :key="row.id">
              <td><strong>{{ row.title }}</strong><div class="cell-sub">{{ row.committee || row.department || '' }}<span v-if="row.bill_number"> · {{ row.bill_number }}</span></div></td>
              <td>{{ row.house }}</td>
              <td>{{ row.record_type }}</td>
              <td class="mono">{{ row.sitting_date ? formatDate(row.sitting_date) : '—' }}</td>
              <td><span class="status-badge" :class="statusClass(row.status)">{{ row.status || 'No status' }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="!filtered.length" class="chart-empty"><i class="mdi mdi-file-search-outline" /><span>No parliamentary records match for {{ fiscal.currentYear }}.</span></div>
    </v-card>
  </div>
</template>
