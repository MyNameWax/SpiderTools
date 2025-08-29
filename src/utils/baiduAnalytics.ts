/**
 * 百度统计工具类
 * 用于统一管理和发送百度统计事件
 */

interface BaiduAnalytics {
  // 页面访问统计
  trackPageView: (page?: string) => void
  // 事件统计
  trackEvent: (category: string, action: string, label?: string, value?: number) => void
  // 自定义维度统计
  trackCustomVar: (index: number, name: string, value: string, scope?: number) => void
  // 电商统计
  trackEcommerce: (orderId: string, revenue: number, items?: any[]) => void
}

// 百度统计全局变量声明
declare global {
  interface Window {
    _hmt: any[]
  }
}

class BaiduAnalyticsImpl implements BaiduAnalytics {
  private isInitialized = false
  private trackingId = ''

  constructor(trackingId: string) {
    this.trackingId = trackingId
    this.init()
  }

  /**
   * 初始化百度统计
   */
  private init() {
    if (typeof window === 'undefined') return

    // 如果已经初始化，直接返回
    if (this.isInitialized) return

    // 确保全局变量存在
    if (!window._hmt) {
      window._hmt = []
    }

    // 检查是否已加载百度统计脚本
    const existingScript = document.querySelector(`script[src*="hm.baidu.com/hm.js"]`)
    if (!existingScript) {
      // 动态加载百度统计脚本
      const script = document.createElement('script')
      script.src = `https://hm.baidu.com/hm.js?${this.trackingId}`
      script.async = true
      document.head.appendChild(script)
    }

    this.isInitialized = true
  }

  /**
   * 页面访问统计
   * @param page 页面路径，不传则使用当前路径
   */
  trackPageView(page?: string) {
    if (!this.isInitialized || typeof window === 'undefined') return

    const path = page || window.location.pathname + window.location.search
    window._hmt.push(['_trackPageview', path])
  }

  /**
   * 事件统计
   * @param category 事件类别
   * @param action 事件动作
   * @param label 事件标签
   * @param value 事件值
   */
  trackEvent(category: string, action: string, label?: string, value?: number) {
    if (!this.isInitialized || typeof window === 'undefined') return

    const eventData: any[] = ['_trackEvent', category, action]
    
    if (label !== undefined) {
      eventData.push(label)
    }
    
    if (value !== undefined && typeof value === 'number') {
      if (label === undefined) {
        eventData.push('') // 空标签占位
      }
      eventData.push(value)
    }

    window._hmt.push(eventData)
  }

  /**
   * 自定义维度统计
   * @param index 维度索引 1-20
   * @param name 维度名称
   * @param value 维度值
   * @param scope 作用域 1=访客级别 2=访次级别 3=页面级别
   */
  trackCustomVar(index: number, name: string, value: string, scope: number = 3) {
    if (!this.isInitialized || typeof window === 'undefined') return

    if (index < 1 || index > 20) {
      console.warn('百度统计自定义维度索引必须在1-20之间')
      return
    }

    window._hmt.push(['_setCustomVar', index, name, value, scope])
  }

  /**
   * 电商统计
   * @param orderId 订单ID
   * @param revenue 订单金额
   * @param items 商品列表
   */
  trackEcommerce(orderId: string, revenue: number, items: any[] = []) {
    if (!this.isInitialized || typeof window === 'undefined') return

    window._hmt.push(['_trackTrans'])
    
    items.forEach((item, index) => {
      window._hmt.push([
        '_addItem',
        orderId,
        item.sku || `item_${index}`,
        item.name || '未命名商品',
        item.category || '',
        item.price || 0,
        item.quantity || 1
      ])
    })

    window._hmt.push(['_trackTrans'])
  }

  /**
   * 设置用户ID
   * @param userId 用户ID
   */
  setUserId(userId: string) {
    if (!this.isInitialized || typeof window === 'undefined') return

    window._hmt.push(['_setUserId', userId])
  }

  /**
   * 设置自定义维度（新API）
   * @param key 维度键
   * @param value 维度值
   */
  setUserTag(key: string, value: string) {
    if (!this.isInitialized || typeof window === 'undefined') return

    window._hmt.push(['_setUserTag', key, value])
  }
}

// 创建单例实例
let analyticsInstance: BaiduAnalyticsImpl | null = null

/**
 * 获取百度统计实例
 * @param trackingId 百度统计跟踪ID
 */
export function useBaiduAnalytics(trackingId?: string): BaiduAnalytics {
  if (!analyticsInstance && trackingId) {
    analyticsInstance = new BaiduAnalyticsImpl(trackingId)
  }
  
  if (!analyticsInstance) {
    throw new Error('百度统计未初始化，请提供trackingId')
  }

  return analyticsInstance
}

/**
 * 快速初始化百度统计
 * @param trackingId 百度统计跟踪ID
 */
export function initBaiduAnalytics(trackingId: string) {
  return useBaiduAnalytics(trackingId)
}

// 默认导出实例
export default useBaiduAnalytics