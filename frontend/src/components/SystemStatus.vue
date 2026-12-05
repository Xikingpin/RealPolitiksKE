<script setup>
// Real status only: every line below is derived from an actual request or loaded state.
import { computed, onMounted, ref } from 'vue'
import { getHealth } from '../api/index.js'
import { useFiscalStore } from '../stores/fiscalStore.js'
import { useCountyStore } from '../stores/countyStore.js'
import { UNAVAILABLE } from '../utils/formatters.js'

const fiscal = useFiscalStore()
const county = useCountyStore()
const api = ref('checking') // checking | connected | unreachable
onMounted(async () => {
  try { const r = await getHealth(); api.value = r?.data?.success && r.data.data?.database === 'connected' ? 'connected' : 'unreachable' } catch { api.value = 'unreachable' }
})
const years = computed(() => fiscal.fiscalYears.length)
const boundaries = computed(() => county.featureCollection.features.length)
const label = { checking: 'CHECKING…', connected: 'CONNECTED', unreachable: 'UNREACHABLE' }
</script>
<template>
  <div class="drawer-status" data-test="system-status">
    <div class="system-state"><span class="status-dot" :class="`dot-${api}`" /> API {{ label[api] }}</div>
    <div class="drawer-status-row"><span>FISCAL YEARS LOADED</span><strong>{{ years || UNAVAILABLE }}</strong></div>
    <div class="drawer-status-row"><span>COUNTY BOUNDARIES</span><strong>{{ county.counties.length ? `${boundaries}/47` : UNAVAILABLE }}</strong></div>
    <div class="drawer-status-row"><span>DATA STATUS</span><strong>HISTORICAL ARCHIVE</strong></div>
  </div>
</template>
