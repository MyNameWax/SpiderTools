<template>
  <div class="crypto-tool">
    <!-- 加密解密工具SEO优化 -->
    
    <div class="container">
      <div class="tool-header">
        <n-button @click="goBack" class="back-button" text>
          <n-icon><ArrowBack /></n-icon>
          返回
        </n-button>
        <h1 class="page-title">在线加密解密工具</h1>
        <p class="page-subtitle">支持MD5、SHA、Base64、AES等多种加密算法的在线加密解密工具</p>
      </div>

      <div class="crypto-content">
        <div class="input-section">
          <div class="section-header">
            <h3>输入内容</h3>
            <div class="actions">
              <n-button @click="clearAll" type="error" size="medium">清空</n-button>
            </div>
          </div>

          <div class="form-group">
            <label>选择算法</label>
            <n-select 
              v-model:value="selectedAlgorithm" 
              :options="algorithmOptions"
              placeholder="选择加密算法"
            />
          </div>

          <div class="form-group" v-if="needsKey">
            <label>密钥</label>
            <n-input 
              v-model:value="key" 
              placeholder="输入密钥"
              type="password"
              show-password-on="mousedown"
            />
          </div>

          <div class="form-group">
            <label>输入文本</label>
            <n-input
              v-model:value="inputText"
              type="textarea"
              :rows="8"
              placeholder="请输入要加密或解密的文本..."
              class="crypto-input"
            />
          </div>

          <div class="form-actions">
            <n-button @click="encrypt" type="primary" size="large">加密</n-button>
            <n-button @click="decrypt" type="success" size="large">解密</n-button>
          </div>
        </div>

        <div class="output-section">
          <div class="section-header">
            <h3>输出结果</h3>
            <div class="actions">
              <n-button @click="copyResult" type="info" size="medium">
                复制
              </n-button>
            </div>
          </div>

          <div class="form-group">
            <label>结果</label>
            <n-input
              v-model:value="outputText"
              type="textarea"
              :rows="8"
              readonly
              placeholder="加密/解密结果将显示在这里..."
              class="crypto-output"
            />
          </div>

          <div class="info-section" v-if="algorithmInfo">
            <h4>算法信息</h4>
            <p>{{ algorithmInfo }}</p>
          </div>
        </div>
      </div>

      <div class="stats-section" v-if="stats">
        <div class="stat-card">
          <span class="stat-label">输入长度</span>
          <span class="stat-value">{{ stats.inputLength }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">输出长度</span>
          <span class="stat-value">{{ stats.outputLength }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">算法</span>
          <span class="stat-value">{{ selectedAlgorithm }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { NButton, NInput, NSelect, NCard, NSpace, NForm, NFormItem, useMessage } from 'naive-ui'
import { useRouter } from 'vue-router'
import CryptoJS from 'crypto-js'

// SEO元信息 - 使用原生方法设置
onMounted(() => {
  document.title = '在线加密解密工具 - MD5|SHA|Base64|AES加密 - 爬虫急救箱'
  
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

  addMeta('description', '免费的在线加密解密工具，支持MD5、SHA1、SHA256、Base64、AES等多种加密算法，在线加密，即时解密，安全可靠。')
  addMeta('keywords', '在线加密,MD5加密,SHA加密,Base64编码,AES加密,在线解密,加密工具,哈希算法')
  addMeta('og:title', '在线加密解密工具 - 爬虫急救箱', true)
  addMeta('og:description', '免费的在线加密解密工具，支持多种加密算法', true)
})

const router = useRouter()
const message = useMessage()

// 状态变量
const selectedAlgorithm = ref('AES')
const key = ref('')
const inputText = ref('')
const outputText = ref('')

// 算法选项
const algorithmOptions = [
  { label: 'AES', value: 'AES' },
  { label: 'DES', value: 'DES' },
  { label: 'TripleDES', value: 'TripleDES' },
  { label: 'Rabbit', value: 'Rabbit' },
  { label: 'RC4', value: 'RC4' },
  { label: 'RC4Drop', value: 'RC4Drop' },
  { label: 'Base64', value: 'Base64' },
  { label: 'Latin1', value: 'Latin1' },
  { label: 'Hex', value: 'Hex' },
  { label: 'Utf8', value: 'Utf8' },
  { label: 'Utf16', value: 'Utf16' },
  { label: 'Utf16LE', value: 'Utf16LE' },
  { label: 'MD5', value: 'MD5' },
  { label: 'SHA1', value: 'SHA1' },
  { label: 'SHA256', value: 'SHA256' },
  { label: 'SHA512', value: 'SHA512' },
  { label: 'SHA3-512', value: 'SHA3-512' },
  { label: 'SHA3-384', value: 'SHA3-384' },
  { label: 'SHA3-256', value: 'SHA3-256' },
  { label: 'SHA3-224', value: 'SHA3-224' },
  { label: 'RIPEMD160', value: 'RIPEMD160' },
  { label: 'HmacMD5', value: 'HmacMD5' },
  { label: 'HmacSHA1', value: 'HmacSHA1' },
  { label: 'HmacSHA256', value: 'HmacSHA256' },
  { label: 'HmacSHA512', value: 'HmacSHA512' }
]

// 计算属性
const needsKey = computed(() => {
  const keyAlgorithms = ['AES', 'DES', 'TripleDES', 'Rabbit', 'RC4', 'RC4Drop', 'HmacMD5', 'HmacSHA1', 'HmacSHA256', 'HmacSHA512']
  return keyAlgorithms.includes(selectedAlgorithm.value)
})

const algorithmInfo = computed(() => {
  const infoMap: Record<string, string> = {
    'AES': '高级加密标准，对称加密算法',
    'DES': '数据加密标准，对称加密算法',
    'TripleDES': '三重DES加密，更安全',
    'Rabbit': '流密码算法',
    'RC4': '流密码算法',
    'RC4Drop': '改进的RC4算法',
    'Base64': 'Base64编码/解码',
    'Latin1': 'Latin1编码转换',
    'Hex': '十六进制编码/解码',
    'Utf8': 'UTF-8编码转换',
    'Utf16': 'UTF-16编码转换',
    'Utf16LE': 'UTF-16小端编码',
    'MD5': '消息摘要算法，不可逆',
    'SHA1': '安全哈希算法1，不可逆',
    'SHA256': 'SHA-2系列哈希算法',
    'SHA512': 'SHA-2系列哈希算法',
    'SHA3-512': 'SHA-3系列哈希算法',
    'SHA3-384': 'SHA-3系列哈希算法',
    'SHA3-256': 'SHA-3系列哈希算法',
    'SHA3-224': 'SHA-3系列哈希算法',
    'RIPEMD160': 'RIPEMD哈希算法',
    'HmacMD5': 'HMAC-MD5消息认证码',
    'HmacSHA1': 'HMAC-SHA1消息认证码',
    'HmacSHA256': 'HMAC-SHA256消息认证码',
    'HmacSHA512': 'HMAC-SHA512消息认证码'
  }
  return infoMap[selectedAlgorithm.value]
})

const stats = computed(() => {
  if (!outputText.value) return null
  return {
    inputLength: inputText.value.length,
    outputLength: outputText.value.length
  }
})

// 获取百度统计实例
const getAnalytics = () => {
  if (window._hmt) return window._hmt
  return []
}

// 加密函数
const encrypt = () => {
  if (!inputText.value) {
    message.warning('请输入要加密的内容')
    return
  }

  try {
    let result = ''
    const text = inputText.value
    const secretKey = key.value || 'default-key'

    switch (selectedAlgorithm.value) {
      case 'AES':
        result = CryptoJS.AES.encrypt(text, secretKey).toString()
        break
      case 'DES':
        result = CryptoJS.DES.encrypt(text, secretKey).toString()
        break
      case 'TripleDES':
        result = CryptoJS.TripleDES.encrypt(text, secretKey).toString()
        break
      case 'Rabbit':
        result = CryptoJS.Rabbit.encrypt(text, secretKey).toString()
        break
      case 'RC4':
        result = CryptoJS.RC4.encrypt(text, secretKey).toString()
        break
      case 'RC4Drop':
        result = CryptoJS.RC4Drop.encrypt(text, secretKey).toString()
        break
      case 'Base64':
        result = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(text))
        break
      case 'Latin1':
        result = CryptoJS.enc.Latin1.stringify(CryptoJS.enc.Utf8.parse(text))
        break
      case 'Hex':
        result = CryptoJS.enc.Hex.stringify(CryptoJS.enc.Utf8.parse(text))
        break
      case 'Utf8':
        result = CryptoJS.enc.Utf8.stringify(CryptoJS.enc.Utf8.parse(text))
        break
      case 'Utf16':
        result = CryptoJS.enc.Utf16.stringify(CryptoJS.enc.Utf8.parse(text))
        break
      case 'Utf16LE':
        result = CryptoJS.enc.Utf16LE.stringify(CryptoJS.enc.Utf8.parse(text))
        break
      case 'MD5':
        result = CryptoJS.MD5(text).toString()
        break
      case 'SHA1':
        result = CryptoJS.SHA1(text).toString()
        break
      case 'SHA256':
        result = CryptoJS.SHA256(text).toString()
        break
      case 'SHA512':
        result = CryptoJS.SHA512(text).toString()
        break
      case 'SHA3-512':
        result = CryptoJS.SHA3(text, { outputLength: 512 }).toString()
        break
      case 'SHA3-384':
        result = CryptoJS.SHA3(text, { outputLength: 384 }).toString()
        break
      case 'SHA3-256':
        result = CryptoJS.SHA3(text, { outputLength: 256 }).toString()
        break
      case 'SHA3-224':
        result = CryptoJS.SHA3(text, { outputLength: 224 }).toString()
        break
      case 'RIPEMD160':
        result = CryptoJS.RIPEMD160(text).toString()
        break
      case 'HmacMD5':
        result = CryptoJS.HmacMD5(text, secretKey).toString()
        break
      case 'HmacSHA1':
        result = CryptoJS.HmacSHA1(text, secretKey).toString()
        break
      case 'HmacSHA256':
        result = CryptoJS.HmacSHA256(text, secretKey).toString()
        break
      case 'HmacSHA512':
        result = CryptoJS.HmacSHA512(text, secretKey).toString()
        break
      default:
        result = '不支持的算法'
    }

    outputText.value = result
    message.success('加密成功')
    
    // 百度统计：加密事件
    getAnalytics().push(['_trackEvent', '加密工具', '加密', selectedAlgorithm.value])
  } catch (error) {
    message.error('加密失败: ' + (error as Error).message)
    
    // 百度统计：加密错误事件
    getAnalytics().push(['_trackEvent', '加密工具', '加密错误', selectedAlgorithm.value])
  }
}

// 解密函数
const decrypt = () => {
  if (!inputText.value) {
    message.warning('请输入要解密的内容')
    return
  }

  try {
    let result = ''
    const text = inputText.value
    const secretKey = key.value || 'default-key'

    switch (selectedAlgorithm.value) {
      case 'AES':
        const decryptedAES = CryptoJS.AES.decrypt(text, secretKey)
        result = decryptedAES.toString(CryptoJS.enc.Utf8)
        break
      case 'DES':
        const decryptedDES = CryptoJS.DES.decrypt(text, secretKey)
        result = decryptedDES.toString(CryptoJS.enc.Utf8)
        break
      case 'TripleDES':
        const decryptedTripleDES = CryptoJS.TripleDES.decrypt(text, secretKey)
        result = decryptedTripleDES.toString(CryptoJS.enc.Utf8)
        break
      case 'Rabbit':
        const decryptedRabbit = CryptoJS.Rabbit.decrypt(text, secretKey)
        result = decryptedRabbit.toString(CryptoJS.enc.Utf8)
        break
      case 'RC4':
        const decryptedRC4 = CryptoJS.RC4.decrypt(text, secretKey)
        result = decryptedRC4.toString(CryptoJS.enc.Utf8)
        break
      case 'RC4Drop':
        const decryptedRC4Drop = CryptoJS.RC4Drop.decrypt(text, secretKey)
        result = decryptedRC4Drop.toString(CryptoJS.enc.Utf8)
        break
      case 'Base64':
        result = CryptoJS.enc.Base64.parse(text).toString(CryptoJS.enc.Utf8)
        break
      case 'Latin1':
        result = CryptoJS.enc.Latin1.parse(text).toString(CryptoJS.enc.Utf8)
        break
      case 'Hex':
        result = CryptoJS.enc.Hex.parse(text).toString(CryptoJS.enc.Utf8)
        break
      case 'Utf8':
        result = text
        break
      case 'Utf16':
        result = CryptoJS.enc.Utf16.parse(text).toString(CryptoJS.enc.Utf8)
        break
      case 'Utf16LE':
        result = CryptoJS.enc.Utf16LE.parse(text).toString(CryptoJS.enc.Utf8)
        break
      default:
        if (['MD5', 'SHA1', 'SHA256', 'SHA512', 'SHA3-512', 'SHA3-384', 'SHA3-256', 'SHA3-224', 'RIPEMD160', 'HmacMD5', 'HmacSHA1', 'HmacSHA256', 'HmacSHA512'].includes(selectedAlgorithm.value)) {
          message.warning('哈希算法不可逆，无法解密')
          return
        }
        result = '不支持的算法'
    }

    if (!result) {
      message.warning('解密失败，请检查密钥和输入内容')
      return
    }

    outputText.value = result
    message.success('解密成功')
    
    // 百度统计：解密事件
    getAnalytics().push(['_trackEvent', '加密工具', '解密', selectedAlgorithm.value])
  } catch (error) {
    message.error('解密失败: ' + (error as Error).message)
    
    // 百度统计：解密错误事件
    getAnalytics().push(['_trackEvent', '加密工具', '解密错误', selectedAlgorithm.value])
  }
}

// 清空函数 - 添加百度统计
const clearAll = () => {
  inputText.value = ''
  outputText.value = ''
  key.value = ''
  message.info('已清空所有内容')
  // 百度统计：清空事件
  getAnalytics().push(['_trackEvent', '加密工具', '清空', '清空所有内容'])
}

// 复制结果
const copyResult = () => {
  if (!outputText.value) {
    message.warning('没有可复制的内容')
    return
  }
  
  navigator.clipboard.writeText(outputText.value)
    .then(() => {
      message.success('已复制到剪贴板')
      // 百度统计：复制事件
      getAnalytics().push(['_trackEvent', '加密工具', '复制', '复制结果'])
    })
    .catch(() => {
      message.error('复制失败')
      // 百度统计：复制失败事件
      getAnalytics().push(['_trackEvent', '加密工具', '复制失败', '复制结果失败'])
    })
}

// 返回首页
const goBack = () => {
  router.push('/')
}
</script>

<style scoped lang="scss">
.crypto-tool {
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

.tool-header {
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

.crypto-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  flex: 1;
  min-height: 0;
}

.input-section,
.output-section {
  background: rgba(15, 23, 42, 0.8);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  flex-shrink: 0;
  
  h3 {
    font-size: 1.2rem;
    color: #fff;
    margin: 0;
  }
}

.form-group {
  margin-bottom: 1rem;
  
  label {
    display: block;
    color: rgba(255, 255, 255, 0.8);
    margin-bottom: 0.5rem;
    font-size: 0.9rem;
  }
}

.crypto-input,
.crypto-output {
  font-family: 'Consolas', 'Monaco', 'Lucida Console', monospace;
  font-size: 14px;
  line-height: 1.5;
  background: rgba(255, 255, 255, 0.05);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
}

.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.info-section {
  margin-top: 1rem;
  padding: 1rem;
  background: rgba(99, 102, 241, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(99, 102, 241, 0.3);
  
  h4 {
    color: #6366f1;
    margin-bottom: 0.5rem;
    font-size: 1rem;
  }
  
  p {
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.9rem;
    margin: 0;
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
  flex-direction: column;
  gap: 0.25rem;
  padding: 1rem;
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
    font-size: 1.2rem;
  }
}

// 响应式设计
@media (max-width: 1024px) {
  .crypto-content {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .input-section,
  .output-section {
    min-height: 400px;
  }
}

@media (max-width: 768px) {
  .tool-header h1 {
    font-size: 1.8rem;
  }
  
  .form-actions {
    flex-direction: column;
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