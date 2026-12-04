<script setup>
import { computed } from 'vue'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import { formatCompactKES } from '../../utils/formatters.js'

const fiscal = useFiscalStore()
const b = computed(() => fiscal.currentBudget || {})
const parliamentCount = computed(() => (fiscal.parliament || []).length)

// Constitutional descriptions (structure of the state — not fiscal claims).
const arms = [
  { key: 'executive', name: 'Executive', sub: 'PRESIDENT · CABINET · MINISTRIES', icon: 'mdi-domain',
    role: 'The President, Deputy President and Cabinet, with the ministries and state departments that implement national policy and spend the national budget.' },
  { key: 'legislature', name: 'Legislature', sub: 'NATIONAL ASSEMBLY · SENATE', icon: 'mdi-gavel',
    role: 'Parliament makes national laws, approves the budget and oversees how public money is spent. The Senate represents the counties; County Assemblies oversee county executives.' },
  { key: 'judiciary', name: 'Judiciary', sub: 'COURTS · TRIBUNALS', icon: 'mdi-scale-balance',
    role: 'Courts and tribunals interpret the law and resolve disputes. The Judiciary Fund (Article 173 of the Constitution) gives it its own budget line, protecting its independence.' },
]
</script>

<template>
  <div class="section-stack">
    <div class="hero-strip">
      <div>
        <div class="eyebrow">CONSTITUTIONAL ORDER</div>
        <h1>Arms of Government · {{ fiscal.currentYear }}</h1>
        <p>How Kenya's three arms are structured, and how public money moves from national revenue to county service delivery.</p>
      </div>
    </div>

    <div class="tile-grid">
      <div class="tile"><span class="eyebrow">REVENUE</span><strong class="mono">{{ formatCompactKES(b.revenue_actual) }}</strong></div>
      <div class="tile"><span class="eyebrow">EXPENDITURE</span><strong class="mono">{{ formatCompactKES(b.actual_expenditure) }}</strong></div>
      <div class="tile"><span class="eyebrow">RECURRENT</span><strong class="mono">{{ formatCompactKES(b.recurrent_expenditure) }}</strong></div>
      <div class="tile"><span class="eyebrow">DEVELOPMENT</span><strong class="mono">{{ formatCompactKES(b.development_expenditure) }}</strong></div>
      <div class="tile"><span class="eyebrow">COUNTY TRANSFERS</span><strong class="mono">{{ formatCompactKES(b.county_transfers) }}</strong></div>
    </div>
    <div class="section-note"><i class="mdi mdi-information-outline" /> These are combined national-government figures. A vote-level split between the three arms is not in the loaded data yet, so none is shown rather than estimated.</div>

    <div class="gov-arms">
      <article v-for="a in arms" :key="a.key" class="gov-arm">
        <div class="gov-arm-head"><i class="mdi" :class="a.icon" /><div><h3>{{ a.name }}</h3><span class="eyebrow">{{ a.sub }}</span></div></div>
        <p>{{ a.role }}</p>
        <div class="gov-arm-meta">
          <span class="status-badge status-unknown">Vote-level allocation not yet loaded</span>
          <span v-if="a.key === 'legislature'" class="gov-fact"><i class="mdi mdi-file-document-outline" /> {{ parliamentCount }} parliamentary records for FY {{ fiscal.currentYear }}</span>
        </div>
      </article>
    </div>

    <v-card class="command-panel">
      <div class="panel-heading"><div><div class="eyebrow">HOW PUBLIC MONEY MOVES</div><h2>From revenue to service delivery</h2></div></div>
      <div class="flow">
        <div class="flow-node"><strong>1 · National revenue</strong><span>Taxes, duties and appropriations-in-aid collected nationally.</span><span class="mono">{{ formatCompactKES(b.revenue_actual) }}</span></div>
        <i class="mdi mdi-arrow-right flow-arrow" />
        <div class="flow-node"><strong>2 · Division of revenue</strong><span>Parliament divides funds between national government and the 47 counties; the Commission on Revenue Allocation advises how counties share theirs.</span><span class="mono">{{ formatCompactKES(b.county_transfers) }} to counties</span></div>
        <i class="mdi mdi-arrow-right flow-arrow" />
        <div class="flow-node"><strong>3 · Spending</strong><span>National ministries (recurrent and development) and county executives each spend within approved budgets.</span><span class="mono">{{ formatCompactKES(b.recurrent_expenditure) }} recurrent · {{ formatCompactKES(b.development_expenditure) }} development</span></div>
        <i class="mdi mdi-arrow-right flow-arrow" />
        <div class="flow-node"><strong>4 · Service delivery</strong><span>Counties run health, agriculture, county roads and pre-primary education; national government runs security, national roads, universities and more.</span></div>
      </div>
    </v-card>
  </div>
</template>
