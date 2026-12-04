<script setup>
import { computed } from 'vue'
import { useFiscalStore } from '../../stores/fiscalStore.js'
import MacroChart from '../charts/MacroChart.vue'
import ChartContainer from '../charts/ChartContainer.vue'
import { formatCompactNumber, formatPercent } from '../../utils/formatters.js'

const fiscal = useFiscalStore()
const gdp = computed(() => fiscal.macroHistory.GDP_GROWTH || [])
const inflation = computed(() => fiscal.macroHistory.INFLATION_AVG || [])
const population = computed(() => fiscal.macroHistory.POPULATION || [])
const nominalGdp = computed(() => fiscal.macroHistory.GDP_NOMINAL || [])
</script>

<template>
  <div class="section-stack">
    <div class="hero-strip"><div><div class="eyebrow">ECONOMIC COMMAND</div><h1>Macroeconomic Environment</h1><p>Historical macro indicators are shown with their original calendar-year, month and publication-vintage labels. Calendar-year GDP and population figures are not treated as fiscal-year totals; source and provisional notes are retained.</p></div></div>
    <v-row dense>
      <v-col cols="12" lg="6">
        <ChartContainer eyebrow="GROWTH" title="Real GDP Growth" :data="gdp">
          <MacroChart :history="gdp" label="GDP Growth (%)" />
        </ChartContainer>
      </v-col>
      <v-col cols="12" lg="6">
        <ChartContainer eyebrow="PRICES" title="Inflation" :data="inflation">
          <MacroChart :history="inflation" label="Inflation (%)" />
        </ChartContainer>
      </v-col>
      <v-col cols="12" lg="6">
        <ChartContainer eyebrow="POPULATION" title="Population Trend" :data="population">
          <MacroChart :history="population" label="Population" />
        </ChartContainer>
      </v-col>
      <v-col cols="12" lg="6">
        <ChartContainer eyebrow="OUTPUT" title="Nominal GDP" :data="nominalGdp"
          empty-reason="No nominal GDP observation exists for this fiscal year in the curated macro table.">
          <MacroChart :history="nominalGdp" label="GDP (KES)" />
        </ChartContainer>
      </v-col>
    </v-row>
    <v-row dense>
      <v-col cols="6" md="3"><v-card class="metric-card"><div class="eyebrow">GDP GROWTH · {{ fiscal.currentYear }}</div><div class="metric-large green-accent">{{ fiscal.gdpGrowth == null ? '—' : formatPercent(fiscal.gdpGrowth, 2) }}</div></v-card></v-col>
      <v-col cols="6" md="3"><v-card class="metric-card"><div class="eyebrow">INFLATION · {{ fiscal.currentYear }}</div><div class="metric-large">{{ fiscal.inflation == null ? '—' : formatPercent(fiscal.inflation, 2) }}</div></v-card></v-col>
      <v-col cols="6" md="3"><v-card class="metric-card"><div class="eyebrow">POPULATION</div><div class="metric-large">{{ fiscal.population ? formatCompactNumber(fiscal.population) : '—' }}</div></v-card></v-col>
      <v-col cols="6" md="3"><v-card class="metric-card"><div class="eyebrow">NOMINAL GDP</div><div class="metric-large">{{ fiscal.nominalGdp ? `KES ${(fiscal.nominalGdp / 1e12).toFixed(2)}T` : '—' }}</div></v-card></v-col>
    </v-row>
  </div>
</template>
