<template>
  <div class="curl-converter-page">
    <div class="container">
      <div class="formatter-header">
        <n-button @click="goBack" text class="back-button">
          <Icon icon="mdi:arrow-left" />
          返回
        </n-button>
        <h1 class="page-title">JSON 格式化工具</h1>
        <p class="page-subtitle">格式化、验证、压缩和转义 JSON 数据</p>
      </div>

      <div class="formatter-content">
        <div class="input-section">
          <div class="section-header">
            <h3>输入cURL命令</h3>
            <div class="actions">
              <n-button size="medium" @click="pasteFromClipboard" type="info">
                <Icon icon="mdi:content-paste" />
                粘贴
              </n-button>
              <n-button size="medium" @click="clearInput" type="error">
                <Icon icon="mdi:delete" />
                清空
              </n-button>
              <n-button size="medium" @click="convertCurl" type="primary" :disabled="!curlInput.trim()">
                <Icon icon="mdi:transform" />
                转换
              </n-button>
            </div>
          </div>
          <n-input
            v-model:value="curlInput"
            type="textarea"
            placeholder="请输入或粘贴cURL命令..."
            class="curl-input"
            :rows="20"
            :input-props="{ style: { minHeight: '400px' } }"
          />
        </div>

        <div class="output-section">
          <div class="section-header">
            <h3>转换结果</h3>
            <div class="actions">
              <n-button size="medium" @click="copyCode" type="success" :disabled="!pythonCode">
                <Icon icon="mdi:content-copy" />
                复制
              </n-button>
              <n-button size="medium" @click="downloadCode" type="info" :disabled="!pythonCode">
                <Icon icon="mdi:download" />
                下载
              </n-button>
            </div>
          </div>
          <div class="code-output-container">
            <pre 
              v-if="pythonCode" 
              class="python-output" 
              v-html="highlightedCode"
            ></pre>
            <div v-else class="empty-state">
              <Icon icon="mdi:code-braces" class="empty-icon" />
              <p>转换后的Python代码将显示在这里</p>
            </div>
          </div>
        </div>
      </div>

      <div class="stats-section" v-if="requestInfo.url">
        <div class="stat-card">
          <Icon icon="mdi:web" />
          <span class="stat-label">方法:</span>
          <span class="stat-value">{{ requestInfo.method || 'GET' }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:link" />
          <span class="stat-label">URL:</span>
          <span class="stat-value" style="max-width: 200px; overflow: hidden; text-overflow: ellipsis;">{{ requestInfo.url }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:header" />
          <span class="stat-label">Headers:</span>
          <span class="stat-value">{{ Object.keys(requestInfo.headers || {}).length }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:cookies" />
          <span class="stat-label">Cookies:</span>
          <span class="stat-value">{{ Object.keys(requestInfo.cookies || {}).length }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage } from 'naive-ui'
import { Icon } from '@iconify/vue'
// 语法高亮函数 - 完全重写，避免嵌套问题
const highlightPython = (code: string) => {
  if (!code) return ''
  
  // 使用状态机方式处理，避免正则嵌套
  let result = ''
  let i = 0
  const len = code.length
  
  while (i < len) {
    // 处理字符串
    if (code[i] === '"' || code[i] === "'") {
      const quote = code[i]
      let str = quote
      i++
      
      while (i < len && code[i] !== quote) {
        if (code[i] === '\\' && i + 1 < len) {
          str += code[i] + code[i + 1]
          i += 2
        } else {
          str += code[i]
          i++
        }
      }
      
      if (i < len) {
        str += code[i]
        i++
      }
      
      result += `<span style="color: #98c379">${str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>`
      continue
    }
    
    // 处理注释
    if (code[i] === '#' && (i === 0 || code[i-1] === '\n')) {
      let comment = '#'
      i++
      
      while (i < len && code[i] !== '\n') {
        comment += code[i]
        i++
      }
      
      result += `<span style="color: #5c6370; font-style: italic">${comment.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>`
      continue
    }
    
    // 处理关键字
    const keywords = /\b(import|from|def|class|if|else|elif|for|while|try|except|finally|with|as|return|yield|break|continue|pass|lambda|global|nonlocal|assert|del|raise|in|not|and|or|is|True|False|None)\b/
    const match = code.slice(i).match(keywords)
    
    if (match && match.index === 0) {
      const keyword = match[0]
      result += `<span style="color: #c678dd; font-weight: bold">${keyword}</span>`
      i += keyword.length
      continue
    }
    
    // 处理数字
    const numberMatch = code.slice(i).match(/^\d+(?:\.\d+)?/)
    if (numberMatch) {
      const number = numberMatch[0]
      result += `<span style="color: #d19a66">${number}</span>`
      i += number.length
      continue
    }
    
    // 处理内置函数
    const builtinMatch = code.slice(i).match(/^\b(requests|print|len|str|int|dict|list|tuple|set)\b/)
    if (builtinMatch) {
      const builtin = builtinMatch[0]
      result += `<span style="color: #61afef">${builtin}</span>`
      i += builtin.length
      continue
    }
    
    // 普通字符
    result += code[i].replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    i++
  }
  
  return result
}

const router = useRouter()
const message = useMessage()

const curlInput = ref('')
const pythonCode = ref('')
const requestInfo = ref({})

// 返回首页
const goBack = () => {
  router.push('/')
}

// 从剪贴板粘贴
const pasteFromClipboard = async () => {
  try {
    const text = await navigator.clipboard.readText()
    curlInput.value = text
    message.success('已粘贴到输入框')
  } catch (error) {
    message.error('无法访问剪贴板，请手动粘贴')
  }
}

// 解析cURL命令
const parseCurlCommand = (curlCommand: string) => {
  const info: any = {
    method: 'GET',
    url: '',
    headers: {},
    cookies: {},
    params: {},
    data: null,
    insecure: false
  }

  // 清理命令 - 移除反斜杠换行符
  let cmd = curlCommand.trim().replace(/\\\s*\n/g, ' ')
  if (!cmd.startsWith('curl')) {
    throw new Error('无效的cURL命令')
  }

  // 提取URL
  const urlMatch = cmd.match(/curl\s+['"]?([^'"\s]+)['"]?/)
  if (urlMatch) {
    info.url = urlMatch[1]
  }

  // 处理 -H 或 --header
  const headerRegex = /-H\s+['"]([^'"]+)['"]|--header\s+['"]([^'"]+)['"]/g
  let headerMatch
  while ((headerMatch = headerRegex.exec(cmd)) !== null) {
    const header = (headerMatch[1] || headerMatch[2]).trim()
    const [key, ...valueParts] = header.split(':')
    if (key && valueParts.length > 0) {
      const value = valueParts.join(':').trim()
      info.headers[key.trim()] = value
    }
  }

  // 处理 -b 或 --cookie
  const cookieRegex = /-b\s+['"]([^'"]+)['"]|--cookie\s+['"]([^'"]+)['"]/g
  let cookieMatch
  while ((cookieMatch = cookieRegex.exec(cmd)) !== null) {
    const cookieStr = (cookieMatch[1] || cookieMatch[2]).trim()
    const cookies = cookieStr.split(';')
    for (const cookie of cookies) {
      const [key, value] = cookie.trim().split('=')
      if (key && value) {
        info.cookies[key.trim()] = value.trim()
      }
    }
  }

  // 处理 -X 或 --request
  const methodRegex = /-X\s+['"]?([^'"\s]+)['"]?|--request\s+['"]?([^'"\s]+)['"]?/
  const methodMatch = cmd.match(methodRegex)
  if (methodMatch) {
    info.method = (methodMatch[1] || methodMatch[2]).toUpperCase()
  }

  // 处理 -d 或 --data 或 --data-raw
  const dataRegex = /-d\s+['"]([^'"]*)['"]|--data\s+['"]([^'"]*)['"]|--data-raw\s+['"]([^'"]*)['"]|--data-binary\s+['"]([^'"]*)['"]/g
  let dataMatch
  let dataParts = []
  while ((dataMatch = dataRegex.exec(cmd)) !== null) {
    const data = dataMatch[1] || dataMatch[2] || dataMatch[3] || dataMatch[4]
    if (data) {
      dataParts.push(data)
    }
  }
  
  if (dataParts.length > 0) {
    info.data = dataParts.join('&')
  }

  // 处理 --data-urlencode
  const urlencodeRegex = /--data-urlencode\s+['"]([^'"]*)['"]/g
  let urlencodeMatch
  let urlencodeParts = []
  while ((urlencodeMatch = urlencodeRegex.exec(cmd)) !== null) {
    urlencodeParts.push(urlencodeMatch[1])
  }
  
  if (urlencodeParts.length > 0) {
    if (info.data) {
      info.data += '&' + urlencodeParts.join('&')
    } else {
      info.data = urlencodeParts.join('&')
    }
  }

  // 处理 @filename 数据
  const fileDataRegex = /--data\s+['"]?@([^'"\s]+)['"]?/
  const fileDataMatch = cmd.match(fileDataRegex)
  if (fileDataMatch) {
    info.data = `@${fileDataMatch[1]}`
  }

  // 处理 --insecure
  if (cmd.includes('--insecure') || cmd.includes('-k')) {
    info.insecure = true
  }

  // 从URL中提取查询参数
  if (info.url) {
    const url = new URL(info.url)
    const searchParams = new URLSearchParams(url.search)
    
    for (const [key, value] of searchParams.entries()) {
      info.params[key] = value
    }
    
    // 清理URL
    info.url = info.url.split('?')[0]
  }

  return info
}

// 生成Python代码
const generatePythonCode = (info: any) => {
  let code = 'import requests\n\n'

  // 添加headers
  if (Object.keys(info.headers).length > 0) {
    code += 'headers = {\n'
    for (const [key, value] of Object.entries(info.headers)) {
      code += `    "${key}": "${value}",\n`
    }
    code += '}\n\n'
  }

  // 添加cookies
  if (Object.keys(info.cookies).length > 0) {
    code += 'cookies = {\n'
    for (const [key, value] of Object.entries(info.cookies)) {
      code += `    "${key}": "${value}",\n`
    }
    code += '}\n\n'
  }

  // 添加URL
  code += `url = "${info.url}"\n`

  // 添加查询参数
  if (Object.keys(info.params).length > 0) {
    code += 'params = {\n'
    for (const [key, value] of Object.entries(info.params)) {
      code += `    "${key}": "${value}",\n`
    }
    code += '}\n\n'
  }

  // 添加数据
  if (info.data) {
    try {
      // 尝试解析JSON
      JSON.parse(info.data)
      code += `data = ${info.data}\n\n`
    } catch {
      // 检查是否是URL编码格式
      if (info.data.includes('=') && !info.data.includes(' ')) {
        // URL编码格式数据
        const params = new URLSearchParams(info.data)
        const paramObj: any = {}
        for (const [key, value] of params.entries()) {
          paramObj[key] = value
        }
        code += `data = ${JSON.stringify(paramObj, null, 2).replace(/\n/g, '\n    ')}\n\n`
      } else {
        // 普通字符串数据
        code += `data = "${info.data.replace(/"/g, '\\"')}"\n\n`
      }
    }
  }

  // 添加请求调用
  let requestCall = `response = requests.${info.method.toLowerCase()}(url`
  
  if (Object.keys(info.headers).length > 0) {
    requestCall += ', headers=headers'
  }
  
  if (Object.keys(info.cookies).length > 0) {
    requestCall += ', cookies=cookies'
  }
  
  if (Object.keys(info.params).length > 0) {
    requestCall += ', params=params'
  }
  
  if (info.data) {
    requestCall += ', data=data'
  }
  
  if (info.insecure) {
    requestCall += ', verify=False'
  }
  
  requestCall += ')\n\n'
  code += requestCall

  // 添加输出
  code += 'print(response.text)\nprint(response)'

  return code
}

// 计算高亮后的代码
const highlightedCode = computed(() => {
  if (!pythonCode.value) return ''
  return highlightPython(pythonCode.value)
})

// 转换cURL命令
const convertCurl = () => {
  if (!curlInput.value.trim()) {
    message.warning('请输入cURL命令')
    return
  }

  try {
    const parsedInfo = parseCurlCommand(curlInput.value)
    requestInfo.value = parsedInfo
    pythonCode.value = generatePythonCode(parsedInfo)
    message.success('转换成功！')
  } catch (error) {
    message.error('转换失败：' + (error as Error).message)
  }
}

// 复制代码
const copyCode = async () => {
  try {
    await navigator.clipboard.writeText(pythonCode.value)
    message.success('代码已复制到剪贴板')
  } catch (error) {
    message.error('复制失败，请手动复制')
  }
}

// 下载代码
const downloadCode = () => {
  const blob = new Blob([pythonCode.value], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'request.py'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  message.success('代码已下载')
}


</script>

<style scoped>
.curl-converter-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  padding: 2rem;
  color: white;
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
rmatter-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
  height: calc(100vh - 200px);
  min-height: 600px;
}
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

.curl-input {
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

.curl-input:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 2px rgba(139, 92, 246, 0.2);
}

.code-output-container {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  box-sizing: border-box;
}

.python-output {
  font-family: 'Consolas', 'Monaco', 'Lucida Console', monospace;
  font-size: 14px;
  line-height: 1.5;
  color: #fff;
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  padding: 0.75rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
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