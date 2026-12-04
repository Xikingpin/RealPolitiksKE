<script setup>
import { computed } from 'vue'

const props = defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, required: true },
  caption: { type: String, default: '' },
  data: { type: [Array, Object, null], default: null },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  emptyReason: { type: String, default: 'No data available for this selection yet.' },
})

const hasData = computed(() => {
  if (props.data == null) return false
  if (Array.isArray(props.data)) return props.data.length > 0
  return Object.keys(props.data).length > 0
})

// Never render a title with nothing underneath it — exactly one of four states.
const state = computed(() => {
  if (props.error) return 'error'
  if (props.loading) return 'loading'
  if (!hasData.value) return 'empty'
  return 'data'
})
</script>
<template>
  <v-card class="command-panel chart-panel chart-container">
    <div class="panel-heading">
      <div>
        <div class="eyebrow" v-if="eyebrow">{{ eyebrow }}</div>
        <h2>{{ title }}</h2>
      </div>
    </div>
    <p v-if="caption" class="chart-caption">{{ caption }}</p>

    <div v-if="state === 'data'" class="chart-body"><slot /></div>

    <div v-else-if="state === 'loading'" class="chart-skeleton" aria-busy="true">
      <div v-for="n in 8" :key="n" :style="{ height: (30 + (n % 5) * 12) + '%' }" />
    </div>

    <div v-else-if="state === 'error'" class="chart-empty">
      <i class="mdi mdi-alert-circle-outline" />
      <span>{{ error }}</span>
    </div>

    <div v-else class="chart-empty">
      <i class="mdi mdi-database-off-outline" />
      <span>{{ emptyReason }}</span>
    </div>
  </v-card>
</template>
