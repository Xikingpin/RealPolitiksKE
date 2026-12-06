import { defineStore } from 'pinia'
import { initialHeaderCollapsed } from '../utils/layout.js'

export const useUiStore = defineStore('ui', {
  state: () => ({
    activeTab: 'Overview',
    selectedYear: null,
    isPlaying: false,
    playbackMs: 2000,
    mobileNav: false,
    compactMode: false,
    headerCollapsed: initialHeaderCollapsed(typeof window !== 'undefined' ? window.innerWidth : undefined),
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
    openDock() { this.dockOpen = true },
    toggleHeader() { this.headerCollapsed = !this.headerCollapsed },
    openCommandPalette() { this.commandPaletteOpen = true },
    closeCommandPalette() { this.commandPaletteOpen = false },
  },
})
