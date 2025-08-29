<template>
  <div class="cookie-formatter">
    <div class="container">
      <div class="formatter-header">
        <div class="header-actions">
          <n-button @click="goBack" text class="back-button">
            <n-icon><ArrowBack /></n-icon>
            返回首页
          </n-button>
        </div>
        <h1 class="page-title">Cookie格式化工具</h1>
        <p class="page-subtitle">将Cookie字符串格式化为JSON对象，支持一键复制</p>
      </div>

      <div class="formatter-content">
        <div class="input-section">
          <div class="section-header">
            <h3>输入Cookie</h3>
            <div class="actions">
              <n-button @click="pasteCookie" type="info" size="medium">
                <Icon icon="mdi:content-paste" />
                粘贴
              </n-button>
              <n-button @click="clearInput" type="error" size="medium">
                <Icon icon="mdi:delete" />
                清空
              </n-button>
            </div>
          </div>
          <n-input
            v-model:value="cookieInput"
            type="textarea"
            :rows="20"
            placeholder="请输入Cookie字符串，例如：
cna=hRwzIZitTDcCAXe3e052jqb9; t=e930c42d0e70b176281345eba39417db; tracknick=tb425316025"
            class="cookie-input"
            :input-props="{ style: { minHeight: '400px' } }"
          />
        </div>

        <div class="output-section">
          <div class="section-header">
            <h3>格式化结果</h3>
            <div class="actions">
              <n-button @click="copyResult" type="success" size="medium" :disabled="!formattedResult">
                <Icon icon="mdi:content-copy" />
                复制
              </n-button>
              <n-button @click="formatJson" type="primary" size="medium">
                <Icon icon="mdi:format-json" />
                格式化
              </n-button>
            </div>
          </div>
          <div class="output-content">
            <pre 
              v-if="formattedResult" 
              class="json-output" 
              v-html="highlightedCode"
            ></pre>
            <div v-else class="empty-state">
              <Icon icon="mdi:code-json" class="empty-icon" />
              <p>格式化后的Cookie将显示在这里</p>
            </div>
          </div>
        </div>
      </div>

      <div class="stats-section" v-if="cookieStats">
        <div class="stat-card">
          <Icon icon="mdi:cookie" />
          <span class="stat-label">Cookie数量</span>
          <span class="stat-value">{{ cookieStats.count }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:text" />
          <span class="stat-label">原始长度</span>
          <span class="stat-value">{{ cookieStats.originalLength }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:code-json" />
          <span class="stat-label">格式化长度</span>
          <span class="stat-value">{{ cookieStats.formattedLength }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NInput, NIcon, useMessage } from 'naive-ui'
import { ArrowBack } from '@vicons/ionicons5'
import { Icon } from '@iconify/vue'

const router = useRouter()
const message = useMessage()

const cookieInput = ref('')
const formattedResult = ref('')

// 计算属性
const cookieStats = computed(() => {
  if (!formattedResult.value) return null
  
  try {
    const parsed = JSON.parse(formattedResult.value)
    const count = Object.keys(parsed).length
    
    return {
      count,
      originalLength: cookieInput.value.length,
      formattedLength: formattedResult.value.length
    }
  } catch {
    return null
  }
})

const highlightedCode = computed(() => {
  if (!formattedResult.value) return ''
  return highlightJson(formattedResult.value)
})

// 方法
const goBack = () => {
  router.push('/')
}

const pasteCookie = async () => {
  try {
    const text = await navigator.clipboard.readText()
    cookieInput.value = text
    message.success('已粘贴Cookie')
    formatCookie()
  } catch (error) {
    message.error('无法访问剪贴板，请手动粘贴')
  }
}

const clearInput = () => {
  cookieInput.value = ''
  formattedResult.value = ''
  message.success('已清空')
}

const formatCookie = () => {
  if (!cookieInput.value.trim()) {
    message.warning('请输入Cookie字符串')
    return
  }

  try {
    const cookieStr = cookieInput.value.trim()
    const cookies: Record<string, string> = {}
    
    // 分割Cookie字符串
    const pairs = cookieStr.split(';')
    
    for (const pair of pairs) {
      const [key, ...valueParts] = pair.trim().split('=')
      if (key && valueParts.length > 0) {
        const value = valueParts.join('=').trim()
        cookies[key.trim()] = value
      }
    }
    
    formattedResult.value = JSON.stringify(cookies, null, 2)
    message.success('Cookie格式化成功！')
  } catch (error) {
    message.error('Cookie格式错误：' + (error as Error).message)
  }
}

const formatJson = () => {
  formatCookie()
}

const copyResult = async () => {
  if (!formattedResult.value) return
  
  try {
    await navigator.clipboard.writeText(formattedResult.value)
    message.success('已复制到剪贴板')
  } catch (error) {
    message.error('复制失败，请手动复制')
  }
}

// JSON高亮函数
const highlightJson = (json: string) => {
  return json
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"([^"]*)"\s*:\s*"([^"]*)"/g, '<span style="color: #98c379">"$1"</span>: <span style="color: #d19a66">"$2"</span>')
    .replace(/"([^"]*)"\s*:\s*(\d+(\.\d+)?)/g, '<span style="color: #98c379">"$1"</span>: <span style="color: #d19a66">$2</span>')
    .replace(/"([^"]*)"\s*:\s*(true|false|null)/g, '<span style="color: #98c379">"$1"</span>: <span style="color: #c678dd">$2</span>')
}

// 监听输入变化，自动格式化
import { watch } from 'vue'
watch(cookieInput, () => {
  if (cookieInput.value.trim()) {
    formatCookie()
  } else {
    formattedResult.value = ''
  }
})
</script>

<style scoped lang="scss">
.cookie-formatter {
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
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
    flex: 1;
    min-height: 0;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);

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

      .cookie-input {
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

      .json-output {
        font-family: 'Consolas', 'Monaco', 'Lucida Console', monospace;
        font-size: 14px;
        line-height: 1.5;
        color: #fff;
        margin: 0;
        white-space: pre-wrap;
        word-wrap: break-word;
        max-width: 100%;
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