import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'solarLight',
    themes: {
      solarLight: {
        dark: false,
        colors: {
          primary: '#00897B',
          secondary: '#1B5E20',
          accent: '#4DB6AC',
          background: '#FAFAFA',
          surface: '#FFFFFF',
          error: '#D32F2F',
          warning: '#F57F17',
          info: '#0277BD',
          success: '#2E7D32',
        },
      },
      solarDark: {
        dark: true,
        colors: {
          primary: '#26A69A',
          secondary: '#2E7D32',
          accent: '#4DB6AC',
          background: '#121212',
          surface: '#1E1E1E',
          error: '#EF5350',
          warning: '#FFB300',
          info: '#29B6F6',
          success: '#66BB6A',
        },
      },
    },
  },
})
