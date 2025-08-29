<template>
  <div class="time-converter">
    <!-- 时间转换工具SEO优化 -->
    
    
    <div class="container">
      <div class="formatter-header">
        <div class="header-actions">
          <n-button class="back-button" text @click="goBack">
            <n-icon size="24">
              <ArrowBack />
            </n-icon>
            返回
          </n-button>
        </div>
        <h1 class="page-title">在线时间戳转换工具</h1>
        <p class="page-subtitle">专业的时间戳与日期时间转换工具，支持Unix时间戳、毫秒级和秒级时间戳</p>
      </div>

      <div class="formatter-content">
        <!-- 输入区域 -->
        <div class="input-section">
          <div class="section-header">
            <h3>输入内容</h3>
            <div class="actions">
              <n-button type="primary" @click="pasteContent" size="small">
                <n-icon><ClipboardOutline /></n-icon>
                粘贴
              </n-button>
              <n-button @click="clearInput" size="small">
                <n-icon><CloseOutline /></n-icon>
                清空
              </n-button>
            </div>
          </div>
          
          <n-input
            v-model:value="inputContent"
            type="textarea"
            placeholder="请输入日期时间（如：2021-08-08、2021-05-05 00:00:00、2021/06/06、2021年8月2日）&#10;或时间戳（如：162835200、1628352000000）"
            :rows="20"
            class="content-input"
            :input-props="{ style: { minHeight: '400px' } }"
          />

          <div class="convert-actions">
            <n-button-group>
              <n-button type="primary" @click="convertToTimestamp" :disabled="!inputContent.trim()">
                <n-icon><ArrowForward /></n-icon>
                转时间戳
              </n-button>
              <n-button type="info" @click="convertToDate" :disabled="!inputContent.trim()">
                <n-icon><ArrowBack /></n-icon>
                转日期
              </n-button>
            </n-button-group>
          </div>
        </div>

        <!-- 输出区域 -->
        <div class="output-section">
          <div class="section-header">
            <h3>转换结果</h3>
            <div class="actions">
              <n-button type="success" @click="copyResult" size="small" :disabled="!outputContent">
                <n-icon><CopyOutline /></n-icon>
                复制
              </n-button>
            </div>
          </div>

          <div class="output-content">
            <pre v-if="outputContent" class="result-output">{{ outputContent }}</pre>
            <div v-else class="empty-state">
              <div class="empty-icon">⏰</div>
              <p>转换结果将在这里显示</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="stats-section" v-if="timeStats">
        <div class="stat-card">
          <Icon icon="mdi:clock" />
          <span class="stat-label">时间戳</span>
          <span class="stat-value">{{ timeStats.timestamp }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:calendar" />
          <span class="stat-label">日期格式</span>
          <span class="stat-value">{{ timeStats.dateFormat }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:earth" />
          <span class="stat-label">时区</span>
          <span class="stat-value">{{ timeStats.timezone }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NInput, NIcon, NButtonGroup, useMessage } from 'naive-ui'
import { ArrowBack, ArrowForward, CopyOutline, CloseOutline, ClipboardOutline } from '@vicons/ionicons5'
import { Icon } from '@iconify/vue'
// SEO元信息 - 使用原生方法设置
import { onMounted } from 'vue'
onMounted(() => {
  document.title = '在线时间戳转换工具 - 时间戳转日期|日期转时间戳 - 爬虫急救箱'
  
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

  addMeta('description', '免费的在线时间戳转换工具，支持时间戳转日期、日期转时间戳、Unix时间戳转换，支持毫秒级和秒级时间戳，支持多种日期格式。')
  addMeta('keywords', '时间戳转换,Unix时间戳,在线时间工具,时间戳转日期,日期转时间戳,毫秒时间戳,秒级时间戳')
  addMeta('og:title', '在线时间戳转换工具 - 爬虫急救箱', true)
  addMeta('og:description', '免费的在线时间戳转换工具', true)
})

const router = useRouter()
const message = useMessage()

const inputContent = ref('')
const outputContent = ref('')
const lastAction = ref<'toTimestamp' | 'toDate' | null>(null)

// 计算属性
const timeStats = computed(() => {
  if (!inputContent.value.trim()) return null
  
  let timestamp: string = '-'
  let dateFormat: string = '-'
  
  // 尝试解析为时间戳
  const timestampMatch = inputContent.value.trim().match(/^\d{9,13}$/)
  if (timestampMatch) {
    const ts = parseInt(timestampMatch[0])
    const normalizedTs = ts.toString().length === 10 ? ts * 1000 : ts
    const date = new Date(normalizedTs)
    if (!isNaN(date.getTime())) {
      timestamp = ts.toString()
      dateFormat = formatDate(date)
    }
  } else {
    // 尝试解析为日期
    const date = parseDate(inputContent.value.trim())
    if (date) {
      timestamp = Math.floor(date.getTime() / 1000).toString()
      dateFormat = formatDate(date)
    }
  }
  
  return {
    timestamp,
    dateFormat,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  }
})

// 方法
const goBack = () => {
  router.push('/')
}

const pasteContent = async () => {
  try {
    const text = await navigator.clipboard.readText()
    inputContent.value = text
    message.success('已粘贴内容')
  } catch (error) {
    message.error('无法访问剪贴板，请手动粘贴')
  }
}

const clearInput = () => {
  inputContent.value = ''
  outputContent.value = ''
  lastAction.value = null
  message.success('已清空')
}

const convertToTimestamp = () => {
  if (!inputContent.value.trim()) {
    message.warning('请输入需要转换的内容')
    return
  }

  const date = parseDate(inputContent.value.trim())
  if (date) {
    const timestamp = Math.floor(date.getTime() / 1000)
    outputContent.value = `时间戳（秒）: ${timestamp}\n时间戳（毫秒）: ${timestamp * 1000}`
    lastAction.value = 'toTimestamp'
    message.success('转换为时间戳成功！')
  } else {
    message.error('无法解析为有效日期格式')
  }
}

const convertToDate = () => {
  if (!inputContent.value.trim()) {
    message.warning('请输入需要转换的内容')
    return
  }

  // 尝试解析为时间戳
  const timestampMatch = inputContent.value.trim().match(/^\d{9,13}$/)
  if (timestampMatch) {
    const ts = parseInt(timestampMatch[0])
    const normalizedTs = ts.toString().length === 10 ? ts * 1000 : ts
    const date = new Date(normalizedTs)
    
    if (!isNaN(date.getTime())) {
      outputContent.value = `标准格式: ${formatDate(date)}\n` +
                           `ISO格式: ${date.toISOString()}\n` +
                           `本地格式: ${date.toLocaleString()}\n` +
                           `UTC格式: ${date.toUTCString()}`
      lastAction.value = 'toDate'
      message.success('转换为日期成功！')
    } else {
      message.error('无效的时间戳')
    }
  } else {
    message.error('请输入有效的时间戳（9-13位数字）')
  }
}

const copyResult = async () => {
  if (!outputContent.value) return
  
  try {
    await navigator.clipboard.writeText(outputContent.value)
    message.success('已复制到剪贴板')
  } catch (error) {
    message.error('复制失败，请手动复制')
  }
}

// 辅助函数
function parseDate(input: string): Date | null {
  // 清理输入
  input = input.trim()
  
  // 支持的日期格式
  const patterns = [
    // 2021-08-08
    /^\d{4}-\d{1,2}-\d{1,2}$/,
    // 2021-08-08 00:00:00
    /^\d{4}-\d{1,2}-\d{1,2}\s+\d{1,2}:\d{1,2}:\d{1,2}$/,
    // 2021/08/08
    /^\d{4}\/\d{1,2}\/\d{1,2}$/,
    // 2021/08/08 00:00:00
    /^\d{4}\/\d{1,2}\/\d{1,2}\s+\d{1,2}:\d{1,2}:\d{1,2}$/,
    // 2021年8月2日
    /^\d{4}年\d{1,2}月\d{1,2}日$/,
    // 2021年8月2日 00:00:00
    /^\d{4}年\d{1,2}月\d{1,2}日\s+\d{1,2}:\d{1,2}:\d{1,2}$/
  ]
  
  // 检查是否匹配任何格式
  for (const pattern of patterns) {
    if (pattern.test(input)) {
      const date = new Date(input)
      if (!isNaN(date.getTime())) {
        return date
      }
    }
  }
  
  // 尝试直接解析
  const date = new Date(input)
  if (!isNaN(date.getTime())) {
    return date
  }
  
  return null
}

function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

// 监听输入变化，自动处理
import { watch } from 'vue'
watch(inputContent, () => {
  if (inputContent.value.trim() && lastAction.value) {
    if (lastAction.value === 'toTimestamp') {
      convertToTimestamp()
    } else if (lastAction.value === 'toDate') {
      convertToDate()
    }
  } else {
    outputContent.value = ''
  }
})
</script>

<style scoped lang="scss">
.time-converter {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem 0;
  color: #fff;

  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 2rem;
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  .formatter-header {
    margin-bottom: 2rem;
    text-align: center;
    position: relative;

    .header-actions {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 10;
    }

    .back-button {
      color: rgba(255, 255, 255, 0.8);
      font-size: 1rem;
      
      &:hover {
        color: #fff;
      }
    }

    .page-title {
      font-size: 2.5rem;
      font-weight: 700;
      color: #fff;
      margin-bottom: 0.5rem;
    }

    .page-subtitle {
      font-size: 1.2rem;
      color: rgba(255, 255, 255, 0.8);
    }
  }

  .formatter-content {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 2rem;
    flex: 1;
    min-height: 0;

    .input-section,
    .output-section {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 16px;
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      min-height: 0;
      width: 100%;
      max-width: 100%;

      .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;

        h3 {
          color: #fff;
          font-size: 1.5rem;
          font-weight: 600;
        }

        .actions {
          display: flex;
          gap: 0.5rem;
        }
      }

      .content-input {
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

      .output-content {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        background: rgba(0, 0, 0, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 8px;
        padding: 1rem;
      }

      .result-output {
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

        p {
          font-size: 1.1rem;
        }
      }
    }
  }

  .convert-actions {
    margin-top: 1rem;
    text-align: center;
  }

  .stats-section {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 1rem;
    margin-top: 1rem;

    .stat-card {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 0.25rem;
      padding: 1rem;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 12px;
      color: #fff;

      svg {
        font-size: 1.5rem;
        color: #6366f1;
        margin-bottom: 0.5rem;
      }

      .stat-label {
        color: rgba(255, 255, 255, 0.7);
        font-size: 0.875rem;
      }

      .stat-value {
        font-weight: 600;
        color: #6366f1;
        font-size: 1.2rem;
      }
    }
  }

  // 响应式设计
  @media (max-width: 1024px) {
    .formatter-content {
      grid-template-columns: 1fr;
      height: auto;
    }

    .input-section,
    .output-section {
      min-height: 400px;
    }
  }

  @media (max-width: 768px) {
    .container {
      padding: 0 1rem;
    }

    .page-title {
      font-size: 2rem;
    }

    .header-actions {
      position: relative;
      margin-bottom: 1rem;
      text-align: left;
    }

    .formatter-content {
      gap: 1rem;
    }

    .input-section,
    .output-section {
      padding: 1.5rem;
    }
  }
}
</style>