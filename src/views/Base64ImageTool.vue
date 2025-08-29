<template>
  <div class="base64-image-page">
    <div class="container">
      <div class="formatter-header">
        <n-button @click="goBack" text class="back-button">
          <Icon icon="mdi:arrow-left" />
          返回
        </n-button>
        <h1 class="page-title">Base64 图片转换工具</h1>
        <p class="page-subtitle">图片转Base64编码，Base64解码显示图片</p>
      </div>

      <div class="formatter-content">
        <!-- 图片转Base64 -->
        <div class="input-section">
          <div class="section-header">
            <h3>图片转Base64</h3>
            <div class="actions">
              <n-upload
                accept="image/*"
                :show-file-list="false"
                @change="handleImageUpload"
              >
                <n-button type="primary">
                  <Icon icon="mdi:upload" />
                  上传图片
                </n-button>
              </n-upload>
              <n-button @click="clearImageToBase64" type="error">
                    <Icon icon="mdi:delete" />
                  清空内容
                </n-button>
            </div>
          </div>
          <div class="image-preview-container">
            <div v-if="uploadedImage" class="image-preview">
              <img :src="uploadedImage" alt="预览图片" />
            </div>
            <div v-else class="empty-state">
              <Icon icon="mdi:image" class="empty-icon" />
              <p>上传图片后将显示预览</p>
            </div>
          </div>
          <n-input
            v-model:value="base64Output"
            type="textarea"
            :rows="10"
            placeholder="Base64编码将显示在这里..."
            class="json-input"
            readonly
          />
          <div class="actions">
            <n-button @click="copyBase64" type="success" :disabled="!base64Output">
              <Icon icon="mdi:content-copy" />
              复制Base64
            </n-button>
          </div>
        </div>

        <!-- Base64转图片 -->
        <div class="output-section">
          <div class="section-header">
            <h3>Base64转图片</h3>
            <div class="actions">
              <n-button @click="convertBase64ToImage" type="primary" :disabled="!base64Input.trim()">
                转换
              </n-button>
              <n-button @click="clearBase64ToImage" type="error">
                清空
              </n-button>
            </div>
          </div>
          <n-input
            v-model:value="base64Input"
            type="textarea"
            :rows="10"
            placeholder="请输入Base64编码..."
            class="json-input"
          />
          <div class="image-preview-container">
            <div v-if="decodedImage" class="image-preview">
              <img :src="decodedImage" alt="解码图片" />
            </div>
            <div v-else class="empty-state">
              <Icon icon="mdi:image-off" class="empty-icon" />
              <p>输入Base64后将显示图片</p>
            </div>
          </div>
        </div>
      </div>

      <div class="stats-section">
        <div class="stat-card">
          <Icon icon="mdi:file-image" />
          <span class="stat-label">图片大小:</span>
          <span class="stat-value">{{ imageSize }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:code-string" />
          <span class="stat-label">Base64长度:</span>
          <span class="stat-value">{{ base64Length }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:format" />
          <span class="stat-label">格式:</span>
          <span class="stat-value">{{ imageFormat }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Icon } from '@iconify/vue'
import { useMessage } from 'naive-ui'
import { useRouter } from 'vue-router'

const message = useMessage()
const router = useRouter()

// 状态变量
const uploadedImage = ref<string>('')
const base64Output = ref<string>('')
const base64Input = ref<string>('')
const decodedImage = ref<string>('')
const imageSize = ref<string>('0 KB')
const imageFormat = ref<string>('未知')

// 计算属性
const base64Length = computed(() => {
  return base64Output.value.length > 0 ? base64Output.value.length : base64Input.value.length
})

// 图片转Base64
const handleImageUpload = (uploadData: any) => {
  const fileList = uploadData.fileList
  if (!fileList || fileList.length === 0) return
  
  const file = fileList[0].file
  if (!file) return
  
  const reader = new FileReader()
  reader.onload = (e) => {
    const result = e.target?.result as string
    uploadedImage.value = result
    base64Output.value = result
    
    // 计算图片大小
    const base64Length = result.split(',')[1]?.length || 0
    const sizeInBytes = Math.ceil(base64Length * 0.75)
    imageSize.value = sizeInBytes < 1024 ? `${sizeInBytes} B` : `${(sizeInBytes / 1024).toFixed(2)} KB`
    
    // 获取图片格式
    const match = result.match(/^data:image\/(\w+);base64,/)
    imageFormat.value = match ? match[1].toUpperCase() : '未知'
  }
  reader.readAsDataURL(file)
}

const customUpload = ({ file, onFinish }: any) => {
  handleImageUpload({ fileList: [{ file }] })
  onFinish()
}

const clearImageToBase64 = () => {
  uploadedImage.value = ''
  base64Output.value = ''
  imageSize.value = '0 KB'
  imageFormat.value = '未知'
}

const copyBase64 = async () => {
  if (!base64Output.value) {
    message.warning('没有Base64内容可复制')
    return
  }
  
  try {
    await navigator.clipboard.writeText(base64Output.value)
    message.success('已复制到剪贴板')
  } catch {
    message.error('复制失败，请手动复制')
  }
}

// Base64转图片
const convertBase64ToImage = () => {
  if (!base64Input.value.trim()) {
    message.warning('请输入Base64编码')
    return
  }
  
  try {
    // 验证Base64格式
    let base64Data = base64Input.value.trim()
    
    // 如果缺少前缀，添加默认前缀
    if (!base64Data.startsWith('data:image')) {
      // 尝试检测图片格式
      const format = detectImageFormat(base64Data)
      base64Data = `data:image/${format};base64,${base64Data}`
    }
    
    // 验证Base64是否有效
    const img = new Image()
    img.onload = () => {
      decodedImage.value = base64Data
      imageSize.value = base64Data.length < 1024 ? `${base64Data.length} B` : `${(base64Data.length / 1024).toFixed(2)} KB`
      message.success('图片解码成功')
    }
    img.onerror = () => {
      message.error('Base64格式错误或图片损坏')
    }
    img.src = base64Data
  } catch (e: any) {
    message.error(`解码失败: ${e.message}`)
  }
}

const detectImageFormat = (base64: string): string => {
  // 简单的格式检测
  const signatures = {
    'iVBORw0KGgo': 'png',
    '/9j/4': 'jpeg',
    'R0lGODdh': 'gif',
    'R0lGODlh': 'gif'
  }
  
  for (const [sig, format] of Object.entries(signatures)) {
    if (base64.startsWith(sig)) {
      return format
    }
  }
  
  return 'png' // 默认PNG
}

const clearBase64ToImage = () => {
  base64Input.value = ''
  decodedImage.value = ''
  imageSize.value = '0 KB'
  imageFormat.value = '未知'
}

const goBack = () => {
  router.push('/')
}
</script>

<style scoped>
.base64-image-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  color: #fff;
  padding: 20px 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  height: 100%;
}

.formatter-header {
  margin-bottom: 2rem;
  text-align: center;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  background: linear-gradient(135deg, #8b5cf6, #06b6d4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  font-size: 1.1rem;
  color: #94a3b8;
  margin-bottom: 0;
}

.formatter-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
  height: calc(100vh - 200px);
  min-height: 600px;
  width: 100%;
  box-sizing: border-box;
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
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  flex-shrink: 0;
}

.section-header h3 {
  margin: 0;
  color: #e2e8f0;
  font-size: 1.1rem;
  font-weight: 600;
}

.actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-wrap: wrap;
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
  resize: none;
  padding: 0.75rem;
  box-sizing: border-box;
}

.json-input:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 2px rgba(139, 92, 246, 0.2);
}

.image-preview-container {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.75rem;
}

.image-preview {
  max-width: 100%;
  max-height: 200px;
  object-fit: contain;
}

.image-preview img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 8px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: rgba(255, 255, 255, 0.5);
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state p {
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.5);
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
}

.stat-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.875rem;
}

.stat-value {
  font-weight: 600;
  color: #6366f1;
}

.table-name-input {
  max-width: 200px;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #ef4444;
  margin-top: 0.5rem;
  font-size: 0.875rem;
}

/* 响应式设计 */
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
  
  .table-name-input {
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