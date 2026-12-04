<script setup>
import { computed } from 'vue'
import { useFiscalStore } from '../stores/fiscalStore.js'
import { useDisplay } from 'vuetify'
import { useUiStore } from '../stores/uiStore.js'
import { useCountyStore } from '../stores/countyStore.js'
import { NAV_TABS } from '../constants/navigation.js'
const ui = useUiStore(); const display = useDisplay(); const fiscal = useFiscalStore(); const county = useCountyStore()
const fiscalYearCount = computed(() => fiscal.fiscalYears.length || 0)
const drawer = computed({ get: () => display.mdAndUp.value || ui.mobileNav, set: v => { if (!display.mdAndUp.value) ui.mobileNav = v } })
const tabs = NAV_TABS
function selectTab(label) {
  county.clearSelection()
  ui.setTab(label)
  ui.mobileNav = false
}
</script>
<template>
  <nav v-if="display.mdAndUp" class="nav-rail">
    <div class="drawer-brand"><div class="drawer-emblem"><i class="mdi mdi-compass-rose"/></div><div class="drawer-brand-text"><div class="eyebrow">COMMAND DECK</div><div class="drawer-title">KENYA // 001</div></div></div>
    <button class="nav-rail-search" @click="ui.openCommandPalette()"><i class="mdi mdi-magnify"/><span>Search</span><kbd>⌘K</kbd></button>
    <div class="nav-section-label">STRATEGIC VIEWS</div>
    <ul class="nav-rail-list">
      <li v-for="[label,icon] in tabs" :key="label" class="command-nav-item" :class="{ 'v-list-item--active': ui.activeTab===label && !county.selectedCounty }" @click="selectTab(label)">
        <span class="nav-icon"><i class="mdi" :class="icon"/></span>
        <span class="nav-label">{{ label }}</span>
        <i v-if="ui.activeTab===label" class="mdi mdi-chevron-right nav-chevron"/>
      </li>
    </ul>
    <div class="drawer-spacer"/>
    <div class="drawer-status">
      <div class="system-state"><span class="status-dot"/> SYSTEMS NOMINAL</div>
      <div class="drawer-status-row"><span>API LINK</span><strong>CONNECTED</strong></div>
      <div class="drawer-status-row"><span>POSTGIS</span><strong>ONLINE</strong></div>
      <div class="drawer-status-row"><span>DATASET</span><strong>{{ fiscalYearCount || 14 }} YEARS</strong></div>
    </div>
  </nav>

  <v-navigation-drawer v-else v-model="drawer" temporary width="222" class="command-drawer" elevation="0">
    <div class="drawer-topline"/>
    <div class="drawer-brand"><div class="drawer-emblem"><i class="mdi mdi-compass-rose"/></div><div><div class="eyebrow">COMMAND DECK</div><div class="drawer-title">KENYA // 001</div></div></div>
    <div class="nav-section-label">STRATEGIC VIEWS</div>
    <v-list nav bg-color="transparent" density="compact" class="command-nav-list">
      <v-list-item v-for="[label,icon] in tabs" :key="label" :active="ui.activeTab===label" class="command-nav-item" @click="selectTab(label)">
        <template #prepend><span class="nav-icon"><i class="mdi" :class="icon"/></span></template>
        <v-list-item-title>{{ label }}</v-list-item-title>
        <template #append><i v-if="ui.activeTab===label" class="mdi mdi-chevron-right nav-chevron"/></template>
      </v-list-item>
    </v-list>
    <div class="drawer-spacer"/>
    <div class="drawer-status">
      <div class="system-state"><span class="status-dot"/> SYSTEMS NOMINAL</div>
      <div class="drawer-status-row"><span>API LINK</span><strong>CONNECTED</strong></div>
      <div class="drawer-status-row"><span>POSTGIS</span><strong>ONLINE</strong></div>
      <div class="drawer-status-row"><span>DATASET</span><strong>{{ fiscalYearCount || 14 }} YEARS</strong></div>
    </div>
  </v-navigation-drawer>
</template>
