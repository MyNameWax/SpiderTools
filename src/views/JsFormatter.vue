<template>
  <div class="js-formatter-page">
    <div class="container">
      <div class="formatter-header">
        <div class="header-actions">
          <n-button @click="$router.push('/')" type="default" size="small">
            <Icon icon="mdi:home" />
            返回首页
          </n-button>
        </div>
        <h1 class="page-title">JS格式化工具</h1>
        <p class="page-subtitle">专业的JavaScript代码美化和压缩工具</p>
      </div>

      <div class="formatter-content">
        <!-- 输入区域 -->
        <div class="input-section">
          <div class="section-header">
            <h3>输入代码</h3>
            <div class="actions">
              <n-button @click="formatCode" type="primary" :disabled="!inputCode.trim()">
                <Icon icon="mdi:format-indent-increase" />
                格式化
              </n-button>
              <n-button @click="minifyCode" type="warning" :disabled="!inputCode.trim()">
                <Icon icon="mdi:compress" />
                压缩
              </n-button>
              <n-button @click="clearInput" type="error">
                <Icon icon="mdi:delete" />
                清空
              </n-button>
            </div>
          </div>
          <n-input
            v-model:value="inputCode"
            type="textarea"
            :rows="25"
            placeholder="请输入需要格式化的JavaScript代码..."
            class="code-input"
            @input="onInputChange"
          />
          <div class="stats">
            <span>行数: {{ inputLineCount }}</span>
            <span>字符数: {{ inputCharCount }}</span>
          </div>
        </div>

        <!-- 输出区域 -->
        <div class="output-section">
          <div class="section-header">
            <h3>输出结果</h3>
            <div class="actions">
              <n-button @click="copyOutput" type="success" :disabled="!outputCode">
                <Icon icon="mdi:content-copy" />
                复制
              </n-button>
              <n-button @click="downloadCode" type="info" :disabled="!outputCode">
                <Icon icon="mdi:download" />
                下载
              </n-button>
            </div>
          </div>
          <div class="code-output-container">
            <pre v-if="outputCode" class="code-output"><code v-if="formatOptions.enableHighlighting" v-html="highlightedCode"></code><code v-else>{{ outputCode }}</code></pre>
            <div v-else class="empty-state">
              <Icon icon="mdi:code-json" class="empty-icon" />
              <p>格式化后的代码将显示在这里</p>
            </div>
          </div>
          <div class="stats">
            <span>行数: {{ outputLineCount }}</span>
            <span>字符数: {{ outputCharCount }}</span>
            <span v-if="compressionRatio > 0">压缩率: {{ compressionRatio }}%</span>
          </div>
        </div>
      </div>

      <!-- 格式化选项 -->
      <div class="options-section">
        <n-card title="格式化选项" size="small">
          <div class="options-grid">
            <n-checkbox v-model:checked="formatOptions.indentWithTabs">使用Tab缩进</n-checkbox>
            <n-checkbox v-model:checked="formatOptions.braceStyle">花括号换行</n-checkbox>
            <n-checkbox v-model:checked="formatOptions.preserveComments">保留注释</n-checkbox>
            <n-checkbox v-model:checked="formatOptions.enableHighlighting">启用语法高亮</n-checkbox>
          </div>
          <div class="option-item">
            <label>缩进大小:</label>
            <n-input-number v-model:value="formatOptions.indentSize" :min="1" :max="8" />
          </div>
          <div class="option-item">
            <label>换行符:</label>
            <n-select v-model:value="formatOptions.lineEnding" :options="lineEndingOptions" size="small" />
          </div>
        </n-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Icon } from '@iconify/vue'
import { useMessage } from 'naive-ui'

const message = useMessage()

// 状态变量
const inputCode = ref(`function a(b, c) { 
    return b + c; 
  }`)

const outputCode = ref('')

// 格式化选项
const formatOptions = ref({
  indentWithTabs: false,
  indentSize: 2,
  braceStyle: true,
  preserveComments: true,
  keepArrayIndent: false,
  lineEnding: 'LF',
  enableHighlighting: false  // 默认关闭语法高亮
})

const lineEndingOptions = [
  { label: 'LF (Unix/Mac)', value: 'LF' },
  { label: 'CRLF (Windows)', value: 'CRLF' },
  { label: 'CR (旧Mac)', value: 'CR' }
]

// 计算属性
const inputLineCount = computed(() => inputCode.value.split('\n').length)
const inputCharCount = computed(() => inputCode.value.length)
const outputLineCount = computed(() => outputCode.value.split('\n').length)
const outputCharCount = computed(() => outputCode.value.length)
const compressionRatio = computed(() => {
  if (!outputCode.value || !inputCode.value) return 0
  const original = inputCode.value.length
  const minified = outputCode.value.length
  if (original === 0) return 0
  return Math.round(((original - minified) / original) * 100)
})

// 代码高亮（可选）
const highlightedCode = computed(() => {
  if (!outputCode.value || !formatOptions.enableHighlighting) return outputCode.value
  return highlightJavaScript(outputCode.value)
})

// 格式化函数
const formatCode = () => {
  try {
    const formatted = formatJavaScript(inputCode.value, formatOptions.value)
    outputCode.value = formatted
    message.success('代码格式化成功！')
  } catch (error) {
    message.error('格式化失败：' + (error as Error).message)
  }
}

const minifyCode = () => {
  try {
    const minified = minifyJavaScript(inputCode.value)
    outputCode.value = minified
    message.success('代码压缩成功！')
  } catch (error) {
    message.error('压缩失败：' + (error as Error).message)
  }
}

const clearInput = () => {
  inputCode.value = ''
  outputCode.value = ''
}

const copyOutput = async () => {
  if (!outputCode.value) return
  try {
    await navigator.clipboard.writeText(outputCode.value)
    message.success('代码已复制到剪贴板')
  } catch {
    message.error('复制失败，请手动复制')
  }
}

const downloadCode = () => {
  if (!outputCode.value) return
  const blob = new Blob([outputCode.value], { type: 'text/javascript' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'formatted-code.js'
  a.click()
  URL.revokeObjectURL(url)
  message.success('代码已下载')
}

const onInputChange = () => {
  // 可以添加实时格式化功能
}

// 针对颜色标签的JavaScript格式化实现
  const formatJavaScript = (code: string, options: any): string => {
    // 1. 预处理 - 清理颜色标签和HTML
    let cleanCode = code
      // 清理 "color: #569cd6"> 格式
      .replace(/"color:\s*#[a-fA-F0-9]*">/g, '')
      // 清理 "color: ..."> 格式
      .replace(/"color:\s*[^"]*">/g, '')
      // 清理 color: #569cd6> 格式
      .replace(/color:\s*#[a-fA-F0-9]*>?/g, '')
      // 清理所有带引号的样式标签
      .replace(/"[^"]*">/g, '')
      // 清理HTML标签
      .replace(/<[^>]*>/g, '')
      // 清理残留的 >
      .replace(/>/g, '')
      // 合并多余空格
      .replace(/\s+/g, ' ')
      .trim()

    if (!cleanCode.trim()) return ''

    // 2. 基础格式化
    let result = cleanCode
      // 处理函数定义
      .replace(/function\s+(\w+)\s*\(([^)]*)\)\s*\{/g, (match, name, params) => {
        let formattedParams = params.split(',').map((p: string) => p.trim()).filter((p: string) => p).join(', ')
        return `function ${name}(${formattedParams}) {`
      })
      // 处理花括号
      .replace(/\s*\{\s*/g, ' {\n')
      .replace(/\s*\}\s*/g, '\n}')
      // 处理分号
      .replace(/\s*;\s*/g, ';\n')
      // 处理逗号
      .replace(/\s*,\s*/g, ', ')

    // 3. 处理缩进
    let lines = result.split('\n').map(line => line.trim()).filter(line => line)
    let indentLevel = 0
    let formattedLines = []

    for (let line of lines) {
      // 减少缩进
      if (line.startsWith('}')) indentLevel = Math.max(0, indentLevel - 1)
      
      // 添加缩进
      let indent = options.indentWithTabs ? '\t' : ' '.repeat(options.indentSize)
      let formattedLine = indent.repeat(indentLevel) + line
      
      // 增加缩进
      if (line.endsWith('{')) indentLevel++
      
      formattedLines.push(formattedLine)
    }

    return formattedLines.join('\n').trim()
  }

// 简单的压缩实现
const minifyJavaScript = (code: string): string => {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '') // 删除多行注释
    .replace(/\/\/.*$/gm, '') // 删除单行注释
    .replace(/\s+/g, ' ') // 合并空白字符
    .replace(/;\s*}/g, '}') // 删除不必要的分号
    .replace(/{\s*/g, '{') // 删除花括号前空格
    .replace(/}\s*/g, '}') // 删除花括号后空格
    .replace(/,\s*/g, ',') // 删除逗号后空格
    .trim()
}

// 简单的语法高亮
const highlightJavaScript = (code: string): string => {
  const keywords = [
    'function', 'const', 'let', 'var', 'class', 'extends', 'return', 'if', 'else',
    'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'try', 'catch',
    'finally', 'throw', 'new', 'this', 'super', 'import', 'export', 'default'
  ]
  
  let highlighted = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  
  // 高亮关键字
  keywords.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'g')
    highlighted = highlighted.replace(regex, `<span style="color: #569cd6">${keyword}</span>`)
  })
  
  // 高亮字符串
  highlighted = highlighted.replace(/(['"])(?:(?=(\\?))\2.)*?\1/g, '<span style="color: #ce9178">$&</span>')
  
  // 高亮注释
  highlighted = highlighted.replace(/(\/\/.*$)/gm, '<span style="color: #6a9955">$1</span>')
  highlighted = highlighted.replace(/(\/\*[\s\S]*?\*\/)/g, '<span style="color: #6a9955">$1</span>')
  
  // 高亮数字
  highlighted = highlighted.replace(/\b\d+\.?\d*\b/g, '<span style="color: #b5cea8">$&</span>')
  
  return highlighted
}
</script>

<style scoped>
.js-formatter-page {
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
  position: relative;
}

.header-actions {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 10;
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
  height: calc(100vh - 300px);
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

.code-input {
  flex: 1;
  font-family: 'Consolas', 'Monaco', 'Lucida Console', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #fff;
}

.code-output-container {
  flex: 1;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  overflow: auto;
}

.code-output {
  margin: 0;
  padding: 1rem;
  font-family: 'Consolas', 'Monaco', 'Lucida Console', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre;
  color: #fff;
  min-height: 100%;
}

.stats {
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
  font-size: 0.9rem;
  color: #94a3b8;
}

.options-section {
  margin-top: 1rem;
}

.options-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.option-item label {
  color: #e2e8f0;
  font-size: 0.9rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #94a3b8;
  text-align: center;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

@media (max-width: 768px) {
  .formatter-content {
    grid-template-columns: 1fr;
    height: auto;
  }
  
  .input-section,
  .output-section {
    min-height: 400px;
  }
  
  .page-title {
    font-size: 2rem;
  }
  
  .actions {
    flex-direction: column;
    align-items: stretch;
  }
  
  .header-actions {
    position: relative;
    margin-bottom: 1rem;
    text-align: left;
  }
}
</style>