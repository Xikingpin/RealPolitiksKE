<script setup>
import { computed } from 'vue'
import { useUiStore } from '../stores/uiStore.js'
import OverviewTab from './tabs/OverviewTab.vue'
import EconomyTab from './tabs/EconomyTab.vue'
import BudgetTab from './tabs/BudgetTab.vue'
import GovernmentTab from './tabs/GovernmentTab.vue'
import CountiesTab from './tabs/CountiesTab.vue'
import AgricultureTab from './tabs/AgricultureTab.vue'
import MiningEnergyTab from './tabs/MiningEnergyTab.vue'
import ProjectsTab from './tabs/ProjectsTab.vue'
import FinanceArchiveTab from './tabs/FinanceArchiveTab.vue'
import EducationTab from './tabs/EducationTab.vue'
import HealthTab from './tabs/HealthTab.vue'

const ui = useUiStore()
// Defence, Parliament and Gazette modules are quarantined in /legacy (decisions A3, A7).
const components = {
  Overview: OverviewTab,
  Economy: EconomyTab,
  'National Budget': BudgetTab,
  Government: GovernmentTab,
  Counties: CountiesTab,
  Agriculture: AgricultureTab,
  'Mining & Energy': MiningEnergyTab,
  'National Projects': ProjectsTab,
  'Finance Archive': FinanceArchiveTab,
  Education: EducationTab,
  Health: HealthTab,
}
const active = computed(() => components[ui.activeTab] || OverviewTab)
</script>

<template><component :is="active" /></template>
