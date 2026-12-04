<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { useEnrichmentStore } from '../../stores/enrichmentStore.js'
import ChartContainer from '../charts/ChartContainer.vue'

const fiscal = useFiscalStore()
const enrichment = useEnrichmentStore()
const query = ref('')
const dept = ref('All')

function load() { enrichment.fetchNationalProjects(fiscal.currentYear) }
onMounted(load)
watch(() => fiscal.currentYear, load)

const num = (v) => (v == null || v === '' ? null : Number(v))
function statusOf(variance) {
  if (variance == null) return { key: 'unknown', label: 'No variance reported' }
  if (variance >= 0) return { key: 'ok', label: 'On / ahead of target' }
  if (variance > -10) return { key: 'warn', label: 'Slightly behind' }
  return { key: 'bad', label: 'Significantly behind' }
}

const rows = computed(() => enrichment.nationalProjects.map((r, i) => {
  const target = num(r.target_value); const achieved = num(r.achieved_value)
  const variance = num(r.variance) ?? (target != null && achieved != null ? achieved - target : null)
  return { id: i, name: r.key_output, dept: r.state_department, programme: r.programme, indicator: r.indicator, target, achieved, variance, status: statusOf(variance), note: r.notes }
}))
const departments = computed(() => ['All', ...Array.from(new Set(rows.value.map((r) => r.dept))).sort()])
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return rows.value
    .filter((r) => dept.value === 'All' || r.dept === dept.value)
    .filter((r) => !q || [r.name, r.dept, r.programme, r.indicator].some((t) => String(t || '').toLowerCase().includes(q)))
    .sort((a, b) => (a.variance ?? 999) - (b.variance ?? 999))
})
const counts = computed(() => ({
  total: rows.value.length,
  ok: rows.value.filter((r) => r.status.key === 'ok').length,
  warn: rows.value.filter((r) => r.status.key === 'warn').length,
  bad: rows.value.filter((r) => r.status.key === 'bad').length,
}))
const pct = (v) => (v == null ? '—' : `${Number(v).toFixed(Number.isInteger(v) ? 0 : 1)}%`)
</script>

<template>
  <div class="section-stack">
    <div class="hero-strip">
      <div>
        <div class="eyebrow">NATIONAL PROJECTS</div>
        <h1>Programme &amp; Project Delivery</h1>
        <p>Physical completion against target for national-government projects, from the Controller of Budget's National Government Budget Implementation Review Report. Sorted worst-first.</p>
      </div>
    </div>

    <div class="tile-grid">
      <div class="tile"><span class="eyebrow">TRACKED</span><strong class="mono">{{ counts.total }}</strong></div>
      <div class="tile"><span class="eyebrow">ON / AHEAD</span><strong class="mono green-accent">{{ counts.ok }}</strong></div>
      <div class="tile"><span class="eyebrow">SLIGHTLY BEHIND</span><strong class="mono amber-accent">{{ counts.warn }}</strong></div>
      <div class="tile"><span class="eyebrow">SIGNIFICANTLY BEHIND</span><strong class="mono red-accent">{{ counts.bad }}</strong></div>
    </div>

    <ChartContainer eyebrow="PORTFOLIO" title="Projects &amp; outputs" :data="rows" :loading="enrichment.nationalProjectsLoading"
      :empty-reason="`No project-level output records are loaded for FY ${fiscal.currentYear}. Sector-level execution tables in the finance archive are not a project register.`"
      caption="Status: on/ahead = variance ≥ 0 · slightly behind = under 10 points short · significantly behind = 10+ points short.">
      <div class="filter-bar">
        <div class="filter-search"><i class="mdi mdi-magnify" /><input v-model="query" placeholder="Search projects, departments…" aria-label="Search projects" /></div>
        <div class="filter-chips">
          <button v-for="d in departments" :key="d" class="filter-chip" :class="{ active: dept === d }" @click="dept = d">{{ d }}</button>
        </div>
        <span class="filter-count">{{ filtered.length }} of {{ rows.length }}</span>
      </div>
      <div class="table-scroll">
        <table class="data-grid projects-grid">
          <thead><tr><th scope="col">Project / output</th><th scope="col">Progress vs target</th><th scope="col">Status</th></tr></thead>
          <tbody>
            <tr v-for="r in filtered" :key="r.id">
              <td><strong>{{ r.name }}</strong><div class="cell-sub">{{ r.dept }}</div><div class="cell-sub">{{ r.indicator }}</div><div v-if="r.note" class="cell-sub warn-text">{{ r.note }}</div></td>
              <td class="progress-cell"><span class="mono">{{ pct(r.achieved) }}</span><span class="cell-sub"> of {{ pct(r.target) }} target</span><div class="proj-progress"><div class="proj-progress-fill" :class="'fill-' + r.status.key" :style="{ width: Math.min(100, r.achieved || 0) + '%' }" /><div v-if="r.target != null" class="proj-progress-target" :style="{ left: Math.min(100, r.target) + '%' }" /></div></td>
              <td><span class="status-badge" :class="'status-' + r.status.key">{{ r.status.label }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </ChartContainer>

    <div class="section-note"><i class="mdi mdi-information-outline" /> County-level capital projects (the Controller of Budget's per-county project and stalled-project lists) are identified in the source report but not yet extracted, so this view is national-programme level only.</div>
  </div>
</template>
