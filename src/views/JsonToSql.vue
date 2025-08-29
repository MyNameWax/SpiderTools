<template>
  <div class="json-to-sql-page">
    <div class="container">
      <div class="formatter-header">
        <n-button @click="goBack" text class="back-button">
          <Icon icon="mdi:arrow-left" />
          返回
        </n-button>
        <h1 class="page-title">JSON 转 SQL 工具</h1>
        <p class="page-subtitle">将 JSON 数据转换为 SQL INSERT 语句</p>
      </div>

      <div class="formatter-content">
        <div class="input-section">
          <div class="section-header">
            <h3>输入 JSON</h3>
            <div class="actions">
              <n-button size="medium" @click="convertToSql" type="primary">
                转换
              </n-button>
              <n-button size="medium" @click="formatJson" type="warning">
                格式化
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
            <h3>SQL 语句</h3>
            <div class="actions">
              <n-button size="medium" @click="copyToClipboard" type="success">
                <Icon icon="mdi:content-copy" />
                复制
              </n-button>
              <n-input
                v-model:value="tableName"
                placeholder="表名..."
                size="medium"
                class="table-name-input"
                clearable
              />
            </div>
          </div>
          <div class="sql-output-container">
            <div v-if="sqlOutput" class="sql-output" v-html="highlightedSql"></div>
            <div v-else class="empty-state">
              <Icon icon="mdi:database" class="empty-icon" />
              <p>转换后的 SQL 语句将显示在这里</p>
            </div>
          </div>
        </div>
      </div>

      <div class="stats-section">
        <div class="stat-card">
          <Icon icon="mdi:table" />
          <span class="stat-label">表名:</span>
          <span class="stat-value">{{ tableName || '未设置' }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:counter" />
          <span class="stat-label">记录数:</span>
          <span class="stat-value">{{ recordCount }}</span>
        </div>
        <div class="stat-card">
          <Icon icon="mdi:code-braces" />
          <span class="stat-label">字段数:</span>
          <span class="stat-value">{{ fieldCount }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { Icon } from '@iconify/vue'
import { useMessage } from 'naive-ui'
import { useRouter } from 'vue-router'

const message = useMessage()
const router = useRouter()

const inputJson = ref('')
const sqlOutput = ref('')
const error = ref('')
const tableName = ref('my_table')

const recordCount = computed(() => {
  if (!sqlOutput.value) return 0
  try {
    const data = JSON.parse(inputJson.value.trim())
    if (Array.isArray(data)) return data.length
    return 1
  } catch {
    return 0
  }
})

const fieldCount = computed(() => {
  if (!sqlOutput.value || !inputJson.value.trim()) return 0
  try {
    const data = JSON.parse(inputJson.value.trim())
    const sample = Array.isArray(data) ? data[0] : data
    return typeof sample === 'object' && sample !== null ? Object.keys(sample).length : 0
  } catch {
    return 0
  }
})

const formatJson = () => {
  if (!inputJson.value.trim()) {
    error.value = '请输入 JSON 数据'
    return
  }

  try {
    const parsed = JSON.parse(inputJson.value.trim())
    inputJson.value = JSON.stringify(parsed, null, 2)
    error.value = ''
  } catch (e: any) {
    error.value = e.message
  }
}

const convertToSql = () => {
  if (!inputJson.value.trim()) {
    error.value = '请输入 JSON 数据'
    return
  }

  try {
    const data = JSON.parse(inputJson.value.trim())
    const table = tableName.value || 'my_table'
    
    if (Array.isArray(data)) {
      if (data.length === 0) {
        sqlOutput.value = `-- 空数组，无数据可转换`
        return
      }
      
      // 获取所有字段名
      const allKeys = new Set<string>()
      data.forEach(item => {
        if (typeof item === 'object' && item !== null) {
          Object.keys(item).forEach(key => allKeys.add(key))
        }
      })
      const keys = Array.from(allKeys)
      
      if (keys.length === 0) {
        sqlOutput.value = `-- 未找到有效的字段`
        return
      }
      
      // 格式化SQL，美观换行
      const inserts = data.map((item, index) => {
        if (typeof item !== 'object' || item === null) {
          return `-- 跳过非对象数据[${index}]: ${JSON.stringify(item)}`
        }
        
        const values = keys.map(key => {
          const value = (item as any)[key]
          if (value === null || value === undefined) {
            return 'NULL'
          } else if (typeof value === 'string') {
            return `'${value.replace(/'/g, "''")}'`
          } else if (typeof value === 'number' || typeof value === 'boolean') {
            return value.toString()
          } else if (value instanceof Date) {
            return `'${value.toISOString().slice(0, 19).replace('T', ' ')}'`
          } else {
            return `'${JSON.stringify(value).replace(/'/g, "''")}'`
          }
        })
        
        // 美观的SQL格式，每行一个字段
        const fields = keys.map(k => `\`${k}\``).join(', ')
        const formattedValues = values.map(v => `  ${v}`).join(',\n    ')
        
        return `INSERT INTO \`${table}\` (\n  ${fields}\n) VALUES (\n    ${formattedValues}\n);`
      })
      
      sqlOutput.value = inserts.join('\n\n')
    } else if (typeof data === 'object' && data !== null) {
      // 单个对象
      const keys = Object.keys(data)
      if (keys.length === 0) {
        sqlOutput.value = `-- 对象没有字段`
        return
      }
      
      const values = keys.map(key => {
        const value = (data as any)[key]
        if (value === null || value === undefined) {
          return 'NULL'
        } else if (typeof value === 'string') {
          return `'${value.replace(/'/g, "''")}'`
        } else if (typeof value === 'number' || typeof value === 'boolean') {
          return value.toString()
        } else if (value instanceof Date) {
          return `'${value.toISOString().slice(0, 19).replace('T', ' ')}'`
        } else {
          return `'${JSON.stringify(value).replace(/'/g, "''")}'`
        }
      })
      
      // 美观的SQL格式
      const fields = keys.map(k => `\`${k}\``).join(', ')
      const formattedValues = values.map(v => `  ${v}`).join(',\n    ')
      
      sqlOutput.value = `INSERT INTO \`${table}\` (\n  ${fields}\n) VALUES (\n    ${formattedValues}\n);`
    } else {
      sqlOutput.value = `-- 无效的数据格式，请提供对象或对象数组`
    }
    
    error.value = ''
  } catch (e: any) {
    error.value = e.message
    sqlOutput.value = ''
  }
}

const clearAll = () => {
  inputJson.value = ''
  sqlOutput.value = ''
  error.value = ''
  tableName.value = 'my_table'
}

const copyToClipboard = async () => {
  if (!sqlOutput.value) {
    message.warning('没有内容可复制')
    return
  }
  
  try {
    await navigator.clipboard.writeText(sqlOutput.value)
    message.success('已复制到剪贴板')
  } catch {
    message.error('复制失败，请手动复制')
  }
}

const goBack = () => {
  router.push('/')
}

const highlightedSql = computed(() => {
  if (!sqlOutput.value) return ''
  
  // SQL语法高亮
  let sql = sqlOutput.value
    .replace(/\b(INSERT|INTO|VALUES|SELECT|FROM|WHERE|UPDATE|DELETE|CREATE|DROP|ALTER|TABLE|NULL|IF|EXISTS|NOT|AND|OR|LIKE|IN|BETWEEN|ORDER|BY|GROUP|HAVING|LIMIT|OFFSET|UNION|ALL|CASE|WHEN|THEN|ELSE|END|AS|DISTINCT|JOIN|LEFT|RIGHT|INNER|OUTER|ON|USING|WITH|RECURSIVE|WINDOW|OVER|PARTITION|ROWS|RANGE|UNBOUNDED|PRECEDING|FOLLOWING|CURRENT|ROW|RETURNING)\b/gi, '<span style="color: #7dd3fc;">$1</span>')
    .replace(/`([^`]+)`/g, '<span style="color: #f472b6;">`$1`</span>')
    .replace(/'([^']*)'/g, '<span style="color: #34d399;">\'$1\'</span>')
    .replace(/(--.*$)/gm, '<span style="color: #9ca3af;">$1</span>')
    .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span style="color: #fbbf24;">$1</span>')
  
  return sql
})
</script>

<style scoped>
.json-to-sql-page {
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

.sql-output-container {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  box-sizing: border-box;
  width: 100%;
}

.sql-output {
  font-family: 'Consolas', 'Monaco', 'Lucida Console', monospace;
  font-size: 14px;
  line-height: 1.6;
  color: #fff;
  margin: 0;
  white-space: pre;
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