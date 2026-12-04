<script setup>
import { computed } from 'vue'
import { useUiStore } from '../stores/uiStore.js'
import OverviewTab from './tabs/OverviewTab.vue'
import EconomyTab from './tabs/EconomyTab.vue'
import BudgetTab from './tabs/BudgetTab.vue'
import GovernmentTab from './tabs/GovernmentTab.vue'
import ParliamentTab from './tabs/ParliamentTab.vue'
import CountiesTab from './tabs/CountiesTab.vue'
import AgricultureTab from './tabs/AgricultureTab.vue'
import MiningEnergyTab from './tabs/MiningEnergyTab.vue'
import ProjectsTab from './tabs/ProjectsTab.vue'
import GazetteTab from './tabs/GazetteTab.vue'
import FinanceArchiveTab from './tabs/FinanceArchiveTab.vue'

const ui = useUiStore()
// Defense is intentionally absent from the public product (DefenseTab.vue is kept on disk, unlinked).
const components = {
  Overview: OverviewTab,
  Economy: EconomyTab,
  'National Budget': BudgetTab,
  Government: GovernmentTab,
  Parliament: ParliamentTab,
  Counties: CountiesTab,
  Agriculture: AgricultureTab,
  'Mining & Energy': MiningEnergyTab,
  'National Projects': ProjectsTab,
  Gazette: GazetteTab,
  'Finance Archive': FinanceArchiveTab,
}
const active = computed(() => components[ui.activeTab] || OverviewTab)
</script>

<template><component :is="active" /></template>
