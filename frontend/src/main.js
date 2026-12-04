import { createApp } from 'vue'
import { createPinia } from 'pinia'
import '@mdi/font/css/materialdesignicons.css'
import 'leaflet/dist/leaflet.css'
import './styles/geopolitik.scss'
import App from './App.vue'
import { router } from './router.js'
import vuetify from './plugins/vuetify.js'

createApp(App)
  .use(createPinia())
  .use(router)
  .use(vuetify)
  .mount('#app')
