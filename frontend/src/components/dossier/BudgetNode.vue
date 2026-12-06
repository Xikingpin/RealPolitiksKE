<script setup>
// One row of the county budget drill-down. Recursive. Keyboard- and screen-reader-operable.
import { computed, ref } from 'vue'
import EvidenceBadge from '../EvidenceBadge.vue'
import { formatCompactKES, formatCompactNumber, formatPercent, UNAVAILABLE } from '../../utils/formatters.js'

const props = defineProps({ node: { type: Object, required: true }, depth: { type: Number, default: 0 }, startOpen: { type: Boolean, default: false } })
const emit = defineEmits(['open-archive'])
const open = ref(props.startOpen)
const showEvidence = ref(false)
const hasChildren = computed(() => props.node.children?.length > 0)
const display = computed(() => {
  const n = props.node
  if (n.state === 'missing') return UNAVAILABLE
  if (n.unit === 'percent') return formatPercent(n.amount, 1)
  if (n.unit === 'count') return formatCompactNumber(n.amount)
  return formatCompactKES(n.amount)
})
const exact = computed(() => (props.node.amount == null ? null : `${props.node.amount.toLocaleString('en-KE')}${props.node.unit === 'KES' ? ' KES' : props.node.unit === 'percent' ? ' %' : ''}`))
const stateText = computed(() => ({ missing: 'not reported', zero: 'reported zero' })[props.node.state] || '')
const ids = computed(() => ({ row: `bn-${props.node.id}`, ev: `bn-ev-${props.node.id}`, kids: `bn-kids-${props.node.id}` }))
</script>

<template>
  <li class="bn" :class="[`bn-${node.state}`, { 'bn-derived': node.derived }]" :style="{ '--depth': depth }" :data-test="`node-${node.id}`">
    <div class="bn-row">
      <button v-if="hasChildren" class="bn-toggle" :aria-expanded="open" :aria-controls="ids.kids" :aria-label="`${open ? 'Collapse' : 'Expand'} ${node.label}`" @click="open = !open"><i class="mdi" :class="open ? 'mdi-chevron-down' : 'mdi-chevron-right'" aria-hidden="true" /></button>
      <span v-else class="bn-toggle bn-toggle-spacer" aria-hidden="true" />
      <span class="bn-label">{{ node.label }}<span v-if="node.derived" class="evidence-chip ev-derived bn-chip">DERIVED</span></span>
      <span class="bn-amount mono" :title="exact || 'Not reported'" data-test="amount">{{ display }}</span>
      <span v-if="stateText" class="bn-state" data-test="state">{{ stateText }}</span>
      <button class="bn-evidence-btn" :aria-expanded="showEvidence" :aria-controls="ids.ev" :aria-label="`Evidence for ${node.label}`" @click="showEvidence = !showEvidence"><i class="mdi mdi-file-document-outline" aria-hidden="true" /> Evidence</button>
    </div>
    <div v-if="showEvidence" :id="ids.ev" class="bn-evidence" role="region" :aria-label="`Evidence for ${node.label}`" data-test="evidence">
      <dl class="metric-facts">
        <template v-if="exact"><dt>Exact value</dt><dd class="mono">{{ exact }}</dd></template>
        <template v-if="node.state === 'missing'"><dt>Status</dt><dd>{{ node.missing_reason || 'Not stated in the loaded source data.' }}</dd></template>
        <dt>Document</dt><dd>{{ node.source?.document || UNAVAILABLE }}</dd>
        <dt>Table</dt><dd>{{ node.source?.table || UNAVAILABLE }}</dd>
        <dt>Pages</dt><dd>PDF {{ node.source?.pdf_page ?? UNAVAILABLE }} · printed {{ node.source?.printed_page ?? UNAVAILABLE }}</dd>
        <dt>Dataset</dt><dd>{{ node.source?.dataset_file || UNAVAILABLE }}<template v-if="node.source?.row_number"> · row {{ node.source.row_number }}</template></dd>
        <template v-if="node.formula"><dt>Formula</dt><dd>{{ node.formula }}</dd></template>
        <template v-if="node.comparability"><dt>Comparability</dt><dd>{{ node.comparability }}</dd></template>
        <template v-if="node.source?.excerpt"><dt>Source line</dt><dd class="mono bn-excerpt">{{ node.source.excerpt }}</dd></template>
        <dt>Recorded status</dt><dd class="bn-excerpt">{{ node.evidence?.source_status || UNAVAILABLE }}</dd>
      </dl>
      <EvidenceBadge :evidence="node.evidence" />
      <button class="bn-archive-btn" @click="emit('open-archive', node.source)">Open dataset in Finance Archive</button>
    </div>
    <ul v-if="hasChildren && open" :id="ids.kids" class="bn-children">
      <BudgetNode v-for="c in node.children" :key="c.id" :node="c" :depth="depth + 1" @open-archive="emit('open-archive', $event)" />
    </ul>
  </li>
</template>
