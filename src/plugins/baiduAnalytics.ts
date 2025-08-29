import type { App } from 'vue'
import type { Router } from 'vue-router'
import { initBaiduAnalytics } from '../utils/baiduAnalytics'

export interface BaiduAnalyticsPluginOptions {
  trackingId: string
  router?: Router
  debug?: boolean
}

export default {
  install(app: App, options: BaiduAnalyticsPluginOptions) {
    const { trackingId, router, debug = false } = options

    if (!trackingId) {
      console.warn('百度统计插件需要配置 trackingId')
      return
    }

    // 初始化百度统计
    const analytics = initBaiduAnalytics(trackingId)

    if (debug) {
      console.log('百度统计已初始化，ID:', trackingId)
    }

    // 提供全局属性
    app.config.globalProperties.$baiduAnalytics = analytics

    // 提供组合式函数
    app.provide('baiduAnalytics', analytics)

    // 路由变化监听
    if (router) {
      router.afterEach((to) => {
        analytics.trackPageView(to.fullPath)
        if (debug) {
          console.log('页面访问统计:', to.fullPath)
        }
      })
    }

    // 全局方法
    app.config.globalProperties.$trackEvent = (
      category: string,
      action: string,
      label?: string,
      value?: number
    ) => {
      analytics.trackEvent(category, action, label, value)
    }

    app.config.globalProperties.$trackPageView = (page?: string) => {
      analytics.trackPageView(page)
    }
  }
}

// 组合式函数
export function useBaiduAnalytics() {
  const { getCurrentInstance, inject } = require('vue')
  const instance = getCurrentInstance()
  
  if (instance) {
    return instance.appContext.config.globalProperties.$baiduAnalytics
  }
  
  return inject('baiduAnalytics')
}