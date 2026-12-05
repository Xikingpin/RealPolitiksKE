<script setup>
import { computed, ref } from 'vue'
import { useCountyStore } from '../stores/countyStore.js'
import DossierOverview from './dossier/DossierOverview.vue'
import DossierEconomy from './dossier/DossierEconomy.vue'
import DossierSector from './dossier/DossierSector.vue'
import DossierAgriculture from './dossier/DossierAgriculture.vue'
import DossierBudget from './dossier/DossierBudget.vue'


const countyStore = useCountyStore()
const county = computed(() => countyStore.selectedCounty || {})

const TABS = [
  ['overview', 'Overview', DossierOverview],
  ['economy', 'Economy', DossierEconomy],
  ['education', 'Education', DossierSector, { sector: 'education' }],
  ['health', 'Health', DossierSector, { sector: 'health' }],
  ['agriculture', 'Agriculture', DossierAgriculture],
  ['budget', 'Budget', DossierBudget],
]
const activeTab = ref('overview')
const activeEntry = computed(() => TABS.find(([key]) => key === activeTab.value) || TABS[0])
const activeComponent = computed(() => activeEntry.value[2])
const activeProps = computed(() => activeEntry.value[3] || {})

function back() { countyStore.clearSelection() }
function selectTab(key) { activeTab.value = key }
</script>
<template>
  <div class="dossier">
    <button class="dossier-back" @click="back"><i class="mdi mdi-arrow-left"/> Back to national view</button>

    <div v-if="countyStore.loading" class="dossier-loading"><i class="mdi mdi-loading mdi-spin"/> Loading county dossier…</div>

    <template v-else>
      <div class="dossier-tabbar">
        <button v-for="[key, label] in TABS" :key="key" class="dossier-tab" :class="{ active: activeTab === key }" @click="selectTab(key)">{{ label }}</button>
      </div>
      <component :is="activeComponent" v-bind="activeProps" :key="county.county_code + activeTab" />
    </template>
  </div>
</template>
