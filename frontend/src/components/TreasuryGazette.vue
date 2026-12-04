<script setup>
import { computed, ref } from 'vue'
import { useFiscalStore } from '../stores/fiscalStore.js'
import { formatDate } from '../utils/formatters.js'

const fiscal = useFiscalStore()
const search = ref('')
const selected = ref(null)

const entries = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return fiscal.gazette || []
  return (fiscal.gazette || []).filter((item) => JSON.stringify(item).toLowerCase().includes(q))
})
</script>

<template>
  <section class="intel-panel">
    <header class="intel-header">
      <div>
        <div class="eyebrow">NATIONAL TREASURY</div>
        <h2>Gazette Feed</h2>
      </div>
      <span class="intel-count">{{ entries.length }} RECORDS</span>
    </header>

    <div class="intel-search">
      <i class="mdi mdi-magnify" style="font-size:15px"/>
      <input v-model="search" placeholder="Search records..." />
      <kbd>⌘ K</kbd>
    </div>

    <div class="intel-stream">
      <article v-for="(item, index) in entries" :key="item.id || index" class="intel-item" :class="{ active: selected === index }" @click="selected = index">
        <div class="intel-marker"><span>{{ String(index + 1).padStart(2, '0') }}</span></div>
        <div class="intel-body">
          <div class="intel-meta"><span>{{ item.gazette_type || 'GAZETTE' }}</span><span>{{ formatDate(item.publication_date) }}</span></div>
          <h3>{{ item.title }}</h3>
          <p>{{ item.summary || 'Official treasury record available in the fiscal archive.' }}</p>
        </div>
        <i class="mdi mdi-arrow-top-right intel-arrow" style="font-size:14px"/>
      </article>

      <div v-if="!entries.length" class="intel-empty">
        <i class="mdi mdi-file-search-outline" style="font-size:24px"/>
        <span>No records for {{ fiscal.currentYear || 'selected year' }}</span>
      </div>
    </div>

    <footer class="intel-footer">
      <span><i class="status-dot" /> SOURCE VERIFIED</span>
      <span>FY {{ fiscal.currentYear || '—' }}</span>
    </footer>
  </section>
</template>
