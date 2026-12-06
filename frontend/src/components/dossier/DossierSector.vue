<script setup>
import { computed } from 'vue'
import DataAvailability from '../DataAvailability.vue'
import { SECTORS } from '../../constants/sectorAvailability.js'
import { useCountyStore } from '../../stores/countyStore.js'
const props = defineProps({ sector: { type: String, required: true } })
const county = useCountyStore()
const content = computed(() => SECTORS[props.sector])
</script>
<template><DataAvailability :sector="content" :scope="county.selectedCounty?.county_name || ''" /></template>
