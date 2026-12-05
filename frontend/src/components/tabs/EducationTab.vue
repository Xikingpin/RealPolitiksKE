<script setup>
import DataAvailability from '../DataAvailability.vue'
import { SECTORS } from '../../constants/sectorAvailability.js'
</script>
<template><div class="dock-stack"><DataAvailability :sector="SECTORS.education" /></div></template>
