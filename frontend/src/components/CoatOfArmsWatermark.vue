<script setup>
// Background treatment for the header.
// The OFFICIAL coat of arms asset is NOT bundled: drop the approved file at  frontend/public/branding/coat-of-arms.svg
// (see docs/branding/COAT_OF_ARMS.md). Until then a neutral shield outline is shown so the layout can be reviewed.
import { ref } from 'vue'
const useOfficial = ref(true)
// Runtime URL (not a static import) so the build succeeds whether or not the approved asset has been supplied.
const officialSrc = '/branding/coat-of-arms.svg'
</script>
<template>
  <div class="coa-watermark" aria-hidden="true" data-test="coat-of-arms">
    <img v-if="useOfficial" class="coa-img" :src="officialSrc" alt="" @error="useOfficial = false" />
    <svg v-else class="coa-img coa-placeholder" viewBox="0 0 64 80" data-test="coa-placeholder" focusable="false">
      <path d="M32 4 L58 12 V38 C58 56 46 68 32 76 C18 68 6 56 6 38 V12 Z" fill="none" stroke="currentColor" stroke-width="2.5" />
      <path d="M12 18 H52 M12 30 H52" stroke="currentColor" stroke-width="1.6" fill="none" />
    </svg>
  </div>
</template>
