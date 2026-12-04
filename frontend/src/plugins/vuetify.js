import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi'

export const vuetify = createVuetify({
  theme: {
    defaultTheme: 'geopolitik',
    themes: {
      geopolitik: {
        dark: true,
        colors: {
          background: '#0A1128',
          surface: '#1C2541',
          'surface-bright': '#263554',
          'surface-variant': '#202D4B',
          primary: '#00D4FF',
          secondary: '#7B8DA8',
          error: '#FF4D4D',
          success: '#4EF0C8',
          info: '#78A7FF',
        },
      },
    },
  },
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: { mdi },
  },
  defaults: {
    VCard: { rounded: 'lg', elevation: 0 },
    VBtn: { rounded: 'sm' },
    VChip: { rounded: 'sm' },
  },
})

export default vuetify
