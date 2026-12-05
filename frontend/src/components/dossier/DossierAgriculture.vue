<script setup>
import { sumKnown } from '../../utils/valueState.js'
import { computed, ref, watch } from 'vue'
import { useCountyStore } from '../../stores/countyStore.js'
import { useEnrichmentStore } from '../../stores/enrichmentStore.js'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { getCountyCrops } from '../../api/index.js'
import { formatCompactNumber } from '../../utils/formatters.js'
import MiniSparkline from './MiniSparkline.vue'

const countyStore = useCountyStore()
const enrichment = useEnrichmentStore()
const fiscal = useFiscalStore()

const CROPS = ['maize', 'sorghum', 'finger_millet', 'pearl_millet', 'dry_beans', 'cowpeas', 'green_grams', 'pigeon_peas', 'irish_potatoes', 'sweet_potatoes']
const selectedCrop = ref('maize')
const cropRows = ref([])
const loadingCrop = ref(false)

async function loadCrop() {
  const code = countyStore.selectedCounty?.county_code
  if (!code) return
  loadingCrop.value = true
  try {
    const r = await getCountyCrops(code, selectedCrop.value)
    cropRows.value = r.data.data || []
  } catch (e) {
    cropRows.value = []
  } finally {
    loadingCrop.value = false
  }
}
watch(selectedCrop, loadCrop, { immediate: true })
watch(() => countyStore.selectedCounty?.county_code, loadCrop)

const productionPoints = computed(() => cropRows.value.map((r) => ({ year: r.data_year, value: Number(r.production_tonnes), is_estimated: r.is_estimated })))
const latestCrop = computed(() => cropRows.value[cropRows.value.length - 1])

const livestock = computed(() => enrichment.countyLivestock || [])
function livestockGroup(key) {
  return livestock.value.find((l) => l.species_group === key)
}
const csg = computed(() => livestockGroup('cattle_sheep_goats')?.metrics || {})
const dch = computed(() => livestockGroup('donkeys_camels_hives')?.metrics || {})
const poultry = computed(() => livestockGroup('pigs_rabbits_poultry')?.metrics || {})
const sum = (obj, keys) => sumKnown(keys.map((k) => obj?.[k])).total // null when nothing is reported (never 0)
</script>
<template>
  <div class="dossier-stack">
    <div class="dossier-section">
      <div class="dossier-section-title">Crop production</div>
      <select v-model="selectedCrop" class="dossier-select">
        <option v-for="c in CROPS" :key="c" :value="c">{{ c.replace(/_/g,' ') }}</option>
      </select>
      <div v-if="loadingCrop" class="dossier-empty">Loading…</div>
      <template v-else-if="cropRows.length">
        <div class="dossier-metrics" style="margin-top:10px">
          <div><span>AREA {{ latestCrop.data_year }}</span><strong>{{ formatCompactNumber(latestCrop.area_ha) }} ha</strong><em v-if="latestCrop.is_estimated">est.</em></div>
          <div><span>PRODUCTION</span><strong>{{ formatCompactNumber(latestCrop.production_tonnes) }} t</strong></div>
        </div>
        <MiniSparkline :points="productionPoints" color="#4EF0C8"/>
      </template>
      <div v-else class="dossier-empty">No curated crop-production series is loaded for FY {{ fiscal.currentYear }}.</div>
    </div>

    <div class="dossier-section" v-if="livestock.length">
      <div class="dossier-section-title">Livestock</div>
      <div class="dossier-metrics">
        <div><span>CATTLE</span><strong>{{ formatCompactNumber(sum(csg, ['cattle_dairy','cattle_beef'])) }}</strong></div>
        <div><span>SHEEP & GOATS</span><strong>{{ formatCompactNumber(sum(csg, ['sheep_wool','sheep_hair','goats_dairy','goats_meat'])) }}</strong></div>
        <div><span>POULTRY</span><strong>{{ formatCompactNumber(sum(poultry, ['chicken_broilers','chicken_layers','chicken_indigenous','chicken_dual_purpose'])) }}</strong></div>
      </div>
      <div class="dossier-caption">Donkeys {{ formatCompactNumber(dch.donkeys) }} · Camels {{ formatCompactNumber(dch.camels) }} · Pigs {{ formatCompactNumber(poultry.pigs) }} · Beehives {{ formatCompactNumber(sum(dch, ['hives_log','hives_ktbh','hives_lang','hives_box'])) }}</div>
    </div>
    <div v-else-if="!enrichment.tabLoading" class="dossier-empty">No curated livestock dataset is loaded for FY {{ fiscal.currentYear }}.</div>
  </div>
</template>
