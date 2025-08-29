import { createApp } from 'vue'
import naive from 'naive-ui'
import 'normalize.css'

import App from './App.vue'
import router from './router'
import baiduAnalytics from './plugins/baiduAnalytics'

const app = createApp(App)

// 百度统计配置
const baiduTrackingId = "e4b80cc255e458210b5e2f211460849e"

app.use(naive)
app.use(router)
app.use(baiduAnalytics, {
  trackingId: baiduTrackingId,
  router,
  debug: true
})

app.mount('#app')
