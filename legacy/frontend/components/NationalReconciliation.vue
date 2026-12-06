<script setup>
import { computed } from 'vue'
import { useCountyStore } from '../stores/countyStore.js'
import { formatCompactKES } from '../utils/formatters.js'

const county = useCountyStore()
const hasCountyBudgetData = computed(() => county.counties.some((c) => Number(c.allocation_records || 0) > 0))
const approved = computed(() => county.counties.reduce((s, c) => s + (c.total_allocation || 0), 0))
const disbursed = computed(() => county.counties.reduce((s, c) => s + (c.total_disbursed || 0), 0))
const revised = computed(() => county.counties.reduce((s, c) => s + (c.total_revised || 0), 0))
const max = computed(() => Math.max(approved.value, 1))
const rows = computed(() => [
  { label: 'Approved (equitable share)', v: approved.value, cls: '' },
  { label: 'Revised budget', v: revised.value, cls: '' },
  { label: 'Disbursed to counties', v: disbursed.value, cls: '' },
  // Fourth bar: wired to the verification layer once site-verification data lands in the schema
  { label: 'Physically verified output', v: 0, cls: 'red-accent', pending: true },
])
</script>

<template>
  <v-card class="command-panel">
    <div class="panel-heading"><div><div class="eyebrow">NATIONAL BUDGETARY ASSESSMENT</div><h2>Follow the shilling</h2></div></div>
    <div v-if="!hasCountyBudgetData" class="dossier-empty">No curated FY {{ county.year || '2013/14' }} county equitable-share allocation or release records are loaded. The CoB county finance profiles remain available as source records in the Finance Archive pending review.</div>
    <template v-else>
    <div v-for="r in rows" :key="r.label" style="margin-bottom:10px">
      <div class="record-row"><span>{{ r.label }}</span><strong :class="r.cls">{{ r.pending ? 'awaiting verification layer' : formatCompactKES(r.v) }}</strong></div>
      <div style="height:8px;border-radius:4px;background:rgba(255,255,255,.06);overflow:hidden">
        <div :style="{ width: (r.v / max * 100) + '%', height: '100%', borderRadius: '4px', background: r.pending ? 'repeating-linear-gradient(45deg,#ff4d5e22,#ff4d5e22 4px,transparent 4px,transparent 8px)' : 'var(--rp-accent, #41d6c3)' }"/>
      </div>
    </div>
    <div class="gauge-note">The gap between bar three and bar four is where irregularities live — wire geotagged site verification to close it.</div>
    </template>
  </v-card>
</template>