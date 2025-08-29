<template>
  <div class="json-formatter-page">

    
    <div class="container">
      <div class="formatter-header">
        <n-button @click="goBack" text class="back-button">
          <Icon icon="mdi:arrow-left" />
          返回
        </n-button>
        <h1 class="page-title">在线JSON格式化工具</h1>
        <p class="page-subtitle">专业的JSON数据美化、压缩、验证和格式化工具，支持实时预览和语法高亮</p>
      </div>

      <div class="formatter-content">
        <div class="input-section">
          <div class="section-header">
            <h3>输入 JSON</h3>
            <div class="actions">
              <n-button size="medium" @click="formatJson" type="primary">
                格式化
              </n-button>
              <n-button size="medium" @click="minifyJson" type="warning">
                压缩
              </n-button>
              <n-button size="medium" @click="clearAll" type="error">
                清空
              </n-button>
            </div>
          </div>
          <n-input
            v-model:value="inputJson"
            type="textarea"
            :rows="20"
            placeholder="请输入或粘贴 JSON 数据..."
            class="json-input"
            :input-props="{ style: { minHeight: '400px' } }"
          />
          <div v-if="error" class="error-message">
            <Icon icon="mdi:alert-circle" />
            {{ error }}
          </div>
        </div>

        <div class="output-section">
          <div class="section-header">
            <h3>格式化结果</h3>
            <div class="actions">
              <n-button size="medium" @click="copyToClipboard" type="success">
                <Icon icon="mdi:content-copy" />
                复制
              </n-button>
              <n-button size="medium" @click="escapeJson" type="info">
                转义
              </n-button>
              <n-input
                v-model:value="searchText"
                placeholder="搜索..."
                size="medium"
                class="search-input"
                clearable
              />
            </div>
          </div>
          <div class="json-output-container">
            <pre 
              v-if="formattedJson" 
              class="json-output" 
              v-html="highlightedJson"
            ></pre>
            <div v-else class="empty-state">
              <Icon icon="mdi:code-json" class="empty-icon" />
              <p>格式化后的 JSON 将显示在这里</p>
            </div>
          </div>
        </div>
      </div>

      <div class="stats-section">
        <div class="stat-card">
          <Icon icon="mdi:format-indent-increase" />
          <span class="stat-label">行数:</span>
          <span class="stat-value">{{ lineCount }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:counter" />
          <span class="stat-label">字符数:</span>
          <span class="stat-value">{{ charCount }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:file-tree" />
          <span class="stat-label">深度:</span>
          <span class="stat-value">{{ depthCount }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { NButton, NInput, NSelect, NCard, useMessage } from 'naive-ui'
import { useRouter } from 'vue-router'

// SEO元信息 - 使用原生方法设置
onMounted(() => {
  document.title = '在线JSON格式化工具 - JSON美化压缩|格式化验证 - 爬虫急救箱'
  
  const addMeta = (name: string, content: string, isProperty = false) => {
    const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`
    let meta = document.querySelector(selector) as HTMLMetaElement
    if (!meta) {
      meta = document.createElement('meta')
      if (isProperty) {
        meta.setAttribute('property', name)
      } else {
        meta.name = name
      }
      document.head.appendChild(meta)
    }
    meta.content = content
  }

  addMeta('description', '免费的在线JSON格式化工具，支持JSON数据美化、压缩、验证和格式化，实时预览，一键复制，支持语法高亮和错误提示。')
  addMeta('keywords', 'JSON格式化,JSON美化,JSON压缩,JSON验证,在线JSON工具,JSON解析器,JSON格式化工具')
  addMeta('og:title', '在线JSON格式化工具 - 爬虫急救箱', true)
  addMeta('og:description', '免费的在线JSON格式化工具，支持JSON数据美化、压缩、验证和格式化', true)
})

const message = useMessage()
const router = useRouter()

const inputJson = ref('')
const formattedJson = ref('')
const error = ref('')
const searchText = ref('')

const lineCount = computed(() => formattedJson.value.split('\n').length)
const charCount = computed(() => formattedJson.value.length)

const depthCount = computed(() => {
  if (!formattedJson.value) return 0
  try {
    const obj = JSON.parse(formattedJson.value)
    return getJsonDepth(obj)
  } catch {
    return 0
  }
})

const getJsonDepth = (obj: any): number => {
  if (obj === null || typeof obj !== 'object') return 0
  if (Array.isArray(obj)) {
    return Math.max(0, ...obj.map(getJsonDepth)) + 1
  }
  return Math.max(0, ...Object.values(obj).map(getJsonDepth)) + 1
}

// 获取百度统计实例
const getAnalytics = () => {
  if (window._hmt) return window._hmt
  return []
}

const formatJson = () => {
  if (!inputJson.value.trim()) {
    error.value = '请输入 JSON 数据'
    return
  }

  try {
    const parsed = JSON.parse(inputJson.value.trim())
    formattedJson.value = JSON.stringify(parsed, null, 2)
    error.value = ''
    
    // 百度统计：JSON格式化事件
    getAnalytics().push(['_trackEvent', 'JSON工具', '格式化', 'JSON格式化成功'])
  } catch (e: any) {
    error.value = e.message
    formattedJson.value = ''
    
    // 百度统计：JSON格式化错误事件
    getAnalytics().push(['_trackEvent', 'JSON工具', '格式化错误', e.message])
  }
}

const minifyJson = () => {
  if (!inputJson.value.trim()) {
    error.value = '请输入 JSON 数据'
    return
  }

  try {
    const parsed = JSON.parse(inputJson.value.trim())
    formattedJson.value = JSON.stringify(parsed)
    error.value = ''
    
    // 百度统计：JSON压缩事件
    getAnalytics().push(['_trackEvent', 'JSON工具', '压缩', 'JSON压缩成功'])
  } catch (e: any) {
    error.value = e.message
    formattedJson.value = ''
    
    // 百度统计：JSON压缩错误事件
    getAnalytics().push(['_trackEvent', 'JSON工具', '压缩错误', e.message])
  }
}

const clearAll = () => {
  inputJson.value = ''
  formattedJson.value = ''
  error.value = ''
  searchText.value = ''
  
  // 百度统计：清空事件
  getAnalytics().push(['_trackEvent', 'JSON工具', '清空', '清空内容'])
}

const copyToClipboard = async () => {
  if (!formattedJson.value) {
    message.warning('没有内容可复制')
    return
  }
  
  try {
    await navigator.clipboard.writeText(formattedJson.value)
    message.success('已复制到剪贴板')
    
    // 百度统计：复制事件
    getAnalytics().push(['_trackEvent', 'JSON工具', '复制', '复制成功'])
  } catch {
    message.error('复制失败，请手动复制')
    
    // 百度统计：复制失败事件
    getAnalytics().push(['_trackEvent', 'JSON工具', '复制失败', '复制到剪贴板失败'])
  }
}

const escapeJson = () => {
  if (!formattedJson.value) {
    message.warning('没有内容可转义')
    return
  }
  
  formattedJson.value = JSON.stringify(formattedJson.value)
  
  // 百度统计：转义事件
  getAnalytics().push(['_trackEvent', 'JSON工具', '转义', 'JSON转义成功'])
}

const highlightedJson = computed(() => {
  if (!formattedJson.value || !searchText.value.trim()) {
    return syntaxHighlight(formattedJson.value)
  }
  
  const search = searchText.value.trim()
  const regex = new RegExp(`(${search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  return syntaxHighlight(formattedJson.value).replace(
    regex,
    '<mark class="search-highlight">$1</mark>'
  )
})

const syntaxHighlight = (json: string) => {
  if (!json) return ''
  
  return json
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(\.\d+)?([eE][+-]?\d+)?)/g,
      (match) => {
        let cls = 'json-number'
        if (/^"/.test(match)) {
          if (/:$/.test(match)) {
            cls = 'json-key'
          } else {
            cls = 'json-string'
          }
        } else if (/true|false/.test(match)) {
          cls = 'json-boolean'
        } else if (/null/.test(match)) {
          cls = 'json-null'
        }
        return `<span class="${cls}">${match}</span>`
      }
    )
}

const goBack = () => {
  router.push('/')
}
inputJson.value = JSON.stringify({
  "name": "Spider Toolbox",
  "version": "1.0.0",
  "description": "现代化的在线工具箱集合",
  "features": [
    "JSON格式化",
    "密码生成器",
    "图片压缩",
    "二维码生成"
  ],
  "config": {
    "theme": "dark",
    "language": "zh-CN",
    "autoSave": true
  }
}, null, 2)

formatJson()
</script>

<style scoped lang="scss">
.json-formatter {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  padding: 10px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  display: flex;
  align-items: stretch;
  justify-content: center;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 1rem;
  width: 100%;
  height: calc(100vh - 20px);
  display: flex;
  flex-direction: column;
}

.formatter-header {
    text-align: center;
    margin-bottom: 1rem;
    position: relative;
    flex-shrink: 0;
  
  .page-title {
    font-size: 2rem;
    font-weight: 300;
    color: #fff;
    margin-bottom: 0.25rem;
  }
  
  .page-subtitle {
    color: rgba(255, 255, 255, 0.8);
    font-size: 1rem;
  }
  
    .back-button {
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      color: rgba(255, 255, 255, 0.8);
      transition: color 0.3s ease;
      
      &:hover {
        color: #fff;
      }
    }
}

.formatter-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  flex: 1;
  min-height: 0;
}

.input-section,
.output-section {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 15px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  flex-shrink: 0;
  
  h3 {
    font-size: 1.1rem;
    color: #fff;
    margin: 0;
  }
  
  .actions {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    flex-wrap: wrap;
  }
}

.json-input {
  flex: 1;
  font-family: 'Consolas', 'Monaco', 'Lucida Console', monospace;
  font-size: 14px;
  line-height: 1.5;
  background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #fff;
  min-height: 0;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #ef4444;
  margin-top: 0.5rem;
  font-size: 0.875rem;
}

.json-output-container {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.json-output {
  font-family: 'Consolas', 'Monaco', 'Lucida Console', monospace;
  font-size: 14px;
  line-height: 1.5;
  color: #fff;
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: rgba(255, 255, 255, 0.5);
  
  .empty-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
  }
}

.stats-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
  flex-shrink: 0;
}

.stat-card {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: #fff;
  
  .stat-label {
    color: rgba(255, 255, 255, 0.7);
    font-size: 0.875rem;
  }
  
  .stat-value {
    font-weight: 600;
    color: #6366f1;
  }
}

.search-input {
  max-width: 200px;
}

.search-highlight {
  background-color: #fbbf24;
  color: #000;
  padding: 1px 2px;
  border-radius: 2px;
}

:deep(.json-key) {
  color: #7dd3fc;
}

:deep(.json-string) {
  color: #34d399;
}

:deep(.json-number) {
  color: #fbbf24;
}

:deep(.json-boolean) {
  color: #f472b6;
}

:deep(.json-null) {
  color: #9ca3af;
}

@media (max-width: 1024px) {
  .container {
    height: auto;
    max-height: none;
  }
  
  .formatter-content {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .input-section,
  .output-section {
    min-height: 400px;
  }
}

@media (max-width: 768px) {
  .formatter-header h1 {
    font-size: 1.8rem;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .search-input {
    width: 100%;
    max-width: 200px;
  }
  
  .stats-section {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .stats-section {
    grid-template-columns: 1fr;
  }
}
</style>