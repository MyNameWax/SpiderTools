<template>
  <div class="url-encoder">
    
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
        <h1 class="page-title">在线URL编解码工具</h1>
        <p class="page-subtitle">专业的URL编码与解码工具，支持URL参数解析和中文URL编码</p>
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
            placeholder="请输入需要编码或解码的URL、文本或查询参数..."
            :rows="20"
            class="content-input"
            :input-props="{ style: { minHeight: '400px' } }"
          />

          <div class="encode-actions">
            <n-button-group>
              <n-button type="primary" @click="encodeUrl" :disabled="!inputContent.trim()">
                <n-icon><ArrowForward /></n-icon>
                URL编码
              </n-button>
              <n-button type="info" @click="decodeUrl" :disabled="!inputContent.trim()">
                <n-icon><ArrowBack /></n-icon>
                URL解码
              </n-button>
            </n-button-group>
          </div>
        </div>

        <!-- 输出区域 -->
        <div class="output-section">
          <div class="section-header">
            <h3>处理结果</h3>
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
              <div class="empty-icon">🔗</div>
              <p>处理结果将在这里显示</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="stats-section" v-if="urlStats">
        <div class="stat-card">
          <Icon icon="mdi:link-variant" />
          <span class="stat-label">字符数</span>
          <span class="stat-value">{{ urlStats.charCount }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:percent" />
          <span class="stat-label">编码后长度</span>
          <span class="stat-value">{{ urlStats.encodedLength }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:arrow-expand-horizontal" />
          <span class="stat-label">压缩率</span>
          <span class="stat-value">{{ urlStats.compressionRatio }}%</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NInput, NIcon, NButtonGroup, useMessage } from 'naive-ui'
import { ArrowBack, ArrowForward, ArrowBack as ArrowBackIcon, CopyOutline, CloseOutline, ClipboardOutline } from '@vicons/ionicons5'
import { Icon } from '@iconify/vue'

// SEO元信息 - 使用原生方法设置
onMounted(() => {
  document.title = '在线URL编解码工具 - URL编码|URL解码|URL转换 - 爬虫急救箱'
  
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

  addMeta('description', '免费的在线URL编解码工具，支持URL编码、URL解码、URL参数解析，实时转换，一键复制，支持中文URL编码。')
  addMeta('keywords', 'URL编码,URL解码,在线URL工具,URL转换,URL参数编码,中文URL编码,URL编码工具')
  addMeta('og:title', '在线URL编解码工具 - 爬虫急救箱', true)
  addMeta('og:description', '免费的在线URL编解码工具', true)
})

const router = useRouter()
const message = useMessage()

const inputContent = ref('')
const outputContent = ref('')
const lastAction = ref<'encode' | 'decode' | null>(null)

// 计算属性
const urlStats = computed(() => {
  if (!inputContent.value) return null
  
  const originalLength = inputContent.value.length
  const encodedLength = encodeURIComponent(inputContent.value).length
  const compressionRatio = originalLength > 0 ? Math.round(((encodedLength - originalLength) / originalLength) * 100) : 0
  
  return {
    charCount: originalLength,
    encodedLength,
    compressionRatio: compressionRatio > 0 ? `+${compressionRatio}` : compressionRatio.toString()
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

const encodeUrl = () => {
  if (!inputContent.value.trim()) {
    message.warning('请输入需要编码的内容')
    return
  }

  try {
    outputContent.value = encodeURIComponent(inputContent.value)
    lastAction.value = 'encode'
    message.success('URL编码成功！')
  } catch (error) {
    message.error('编码失败：' + (error as Error).message)
  }
}

const decodeUrl = () => {
  if (!inputContent.value.trim()) {
    message.warning('请输入需要解码的内容')
    return
  }

  try {
    outputContent.value = decodeURIComponent(inputContent.value)
    lastAction.value = 'decode'
    message.success('URL解码成功！')
  } catch (error) {
    message.error('解码失败：' + (error as Error).message)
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

// 监听输入变化，自动处理
import { watch } from 'vue'
watch(inputContent, () => {
  if (inputContent.value.trim() && lastAction.value) {
    if (lastAction.value === 'encode') {
      encodeUrl()
    } else if (lastAction.value === 'decode') {
      decodeUrl()
    }
  } else {
    outputContent.value = ''
  }
})
</script>

<style scoped lang="scss">
.url-encoder {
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

  .encode-actions {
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