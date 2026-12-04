<script setup>
import { computed, ref } from 'vue'
import { useCountyStore } from '../stores/countyStore.js'
import DossierOverview from './dossier/DossierOverview.vue'
import DossierEconomy from './dossier/DossierEconomy.vue'
import DossierHealth from './dossier/DossierHealth.vue'
import DossierAgriculture from './dossier/DossierAgriculture.vue'
import DossierBudget from './dossier/DossierBudget.vue'
import DossierIntegrity from './dossier/DossierIntegrity.vue'


const countyStore = useCountyStore()
const county = computed(() => countyStore.selectedCounty || {})

const TABS = [
  ['overview', 'Overview', DossierOverview],
  ['integrity', 'Integrity', DossierIntegrity],   // ← new
  ['economy', 'Economy', DossierEconomy],
  ['health', 'Health', DossierHealth],
  ['agriculture', 'Agriculture', DossierAgriculture],
  ['budget', 'Budget', DossierBudget],
]
const activeTab = ref('overview')
const activeComponent = computed(() => TABS.find(([key]) => key === activeTab.value)?.[2] || DossierOverview)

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
      <component :is="activeComponent" :key="county.county_code + activeTab" />
    </template>
  </div>
</template>
