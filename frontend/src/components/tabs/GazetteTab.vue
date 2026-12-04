<script setup>
import { computed, ref } from 'vue'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { formatDate } from '../../utils/formatters.js'

const fiscal = useFiscalStore()
const query = ref('')
const category = ref('All')
const items = computed(() => [...(fiscal.gazette || [])].sort((a, b) => String(b.publication_date || '').localeCompare(String(a.publication_date || ''))))
const categories = computed(() => ['All', ...Array.from(new Set(items.value.map((r) => r.gazette_type || 'Treasury'))).sort()])
const filtered = computed(() => items.value
  .filter((r) => category.value === 'All' || (r.gazette_type || 'Treasury') === category.value)
  .filter((r) => {
    const q = query.value.trim().toLowerCase()
    return !q || [r.title, r.summary, r.gazette_type].some((v) => String(v || '').toLowerCase().includes(q))
  }))
</script>

<template>
  <div class="section-stack">
    <div class="hero-strip"><div><div class="eyebrow">TREASURY GAZETTE</div><h1>Publication Register · {{ fiscal.currentYear }}</h1><p>Official Treasury and audit publications associated with the selected fiscal year, newest first.</p></div></div>

    <div class="filter-bar">
      <div class="filter-search"><i class="mdi mdi-magnify" /><input v-model="query" placeholder="Search publications…" aria-label="Search publications" /></div>
      <div class="filter-chips"><button v-for="c in categories" :key="c" class="filter-chip" :class="{ active: category === c }" @click="category = c">{{ c }}</button></div>
      <span class="filter-count">{{ filtered.length }} of {{ items.length }}</span>
    </div>

    <v-card class="command-panel">
      <v-expansion-panels variant="accordion">
        <v-expansion-panel v-for="(item, i) in filtered" :key="item.id">
          <v-expansion-panel-title>
            <div class="gz-title">
              <span class="status-badge status-neutral">{{ item.gazette_type || 'Treasury' }}</span>
              <strong :class="{ 'gz-featured': i === 0 }">{{ item.title }}</strong>
              <span class="cell-sub">{{ item.publication_date ? formatDate(item.publication_date) : 'Undated' }}</span>
            </div>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <p class="gz-summary">{{ item.summary || 'No summary available.' }}</p>
            <v-btn v-if="item.source_url" :href="item.source_url" target="_blank" color="primary" variant="text" class="px-0">Open source</v-btn>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
      <div v-if="!filtered.length" class="chart-empty"><i class="mdi mdi-file-search-outline" /><span>{{ items.length ? 'No publications match your search.' : 'No gazette entries for this fiscal year.' }}</span></div>
    </v-card>
  </div>
</template>
