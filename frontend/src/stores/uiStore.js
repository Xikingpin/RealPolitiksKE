import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', {
  state: () => ({
    activeTab: 'Overview',
    selectedYear: null,
    isPlaying: false,
    playbackMs: 2000,
    mobileNav: false,
    compactMode: false,
    mapLayer: 'cgbirr_execution', // default is a layer backed by loaded, source-referenced data
    dockOpen: true,
    commandPaletteOpen: false,
  }),
  actions: {
    setTab(tab) { this.activeTab = tab; this.dockOpen = true },
    setYear(year) { this.selectedYear = year },
    setPlaying(value) { this.isPlaying = value },
    togglePlay() { this.isPlaying = !this.isPlaying },
    setPlaybackMs(value) { this.playbackMs = Number(value) || 2000 },
    setMapLayer(layer) { this.mapLayer = layer },
    toggleDock() { this.dockOpen = !this.dockOpen },
    openCommandPalette() { this.commandPaletteOpen = true },
    closeCommandPalette() { this.commandPaletteOpen = false },
  },
})
