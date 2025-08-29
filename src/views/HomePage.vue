<template>
  <div class="home-page">

    
    <section id="tools" class="tools-section">
      <div class="container">
        <h2 class="section-title">在线开发工具箱</h2>
        <p class="section-subtitle">专业的在线开发工具集合，提供JSON格式化、加密解密、URL编解码、Cookie格式化、时间戳转换等实用工具，无需安装，即开即用</p>
        
        <div class="tools-grid">
          <ToolCard
            v-for="tool in tools"
            :key="tool.id"
            :icon="tool.icon"
            :title="tool.title"
            :description="tool.description"
            :tags="tool.tags"
            :link="tool.link"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import ToolCard from '../components/ToolCard.vue'
import { onMounted } from 'vue'

// SEO元信息 - 使用原生方法设置
onMounted(() => {
  document.title = '在线开发工具箱 - JSON格式化|加密解密|时间转换|Cookie格式化 - 爬虫急救箱'
  
  // 添加或更新meta标签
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

  addMeta('description', '专业的在线开发工具箱，提供JSON格式化、加密解密、URL编解码、Cookie格式化、时间戳转换、Base64编码等实用工具，无需安装，即开即用。')
  addMeta('keywords', '在线工具,JSON格式化,加密解密,URL编解码,Cookie格式化,时间戳转换,Base64编码,开发工具,前端工具,在线转换')
  addMeta('og:title', '在线开发工具箱 - 爬虫急救箱', true)
  addMeta('og:description', '专业的在线开发工具箱，包含JSON格式化、加密解密、URL编解码等实用工具', true)
  addMeta('og:type', 'website', true)
  addMeta('twitter:card', 'summary')
  addMeta('twitter:title', '在线开发工具箱 - 爬虫急救箱')
  addMeta('twitter:description', '专业的在线开发工具箱，提供JSON格式化、加密解密等实用工具')
})

const tools = [
  {
    id: 1,
    icon: 'mdi:code-json',
    title: 'JSON格式化',
    description: '格式化、验证和压缩JSON数据',
    tags: ['开发', 'JSON', '格式化'],
    link: '/json-formatter'
  },
  {
    id: 2,
    icon: 'mdi:lock',
    title: '密码加解密',
    description: '支持AES、DES、MD5、SHA等多种加密算法',
    tags: ['安全', '加密', '解密', '哈希'],
    link: '/crypto-tool'
  },
  {
    id: 3,
    icon: 'mdi:code-json',
    title: 'CURL转request',
    description: '将cURL命令转换为Python requests代码',
    tags: ['API', 'Python', '网络请求'],
    link: '/curl-converter'
  },
  {
    id: 4,
    icon: 'mdi:database-arrow-up',
    title: 'JSON转SQL',
    description: '将JSON数据转换为SQL INSERT语句',
    tags: ['数据库', 'JSON', 'SQL', '转换'],
    link: '/json-to-sql'
  },
  {
    id: 5,
    icon: 'mdi:image',
    title: 'Base64图片转换',
    description: '图片转Base64编码，Base64解码显示图片',
    tags: ['图片', 'Base64', '转换', '编码'],
    link: '/base64-image'
  },
  {
    id: 6,
    icon: 'mdi:language-javascript',
    title: 'JS格式化',
    description: '专业的JavaScript代码美化和压缩工具',
    tags: ['开发', 'JavaScript', '格式化', '压缩'],
    link: '/js-formatter'
  },
  {
    id: 7,
    icon: 'mdi:cookie',
    title: 'Cookie格式化',
    description: '将Cookie字符串格式化为JSON对象，支持一键复制',
    tags: ['开发', 'Cookie', '格式化', 'JSON'],
    link: '/cookie-formatter'
  },
  {
    id: 8,
    icon: 'mdi:link-variant',
    title: 'URL编解码',
    description: 'URL编码和解码工具，支持URL、参数、查询字符串处理',
    tags: ['编码', '解码', 'URL', '网络'],
    link: '/url-encoder'
  },
  {
    id: 9,
    icon: 'mdi:clock-time-eight',
    title: '时间转换',
    description: '日期时间与时间戳相互转换，支持多种日期格式',
    tags: ['时间', '日期', '时间戳', '转换'],
    link: '/time-converter'
  }
]
</script>

<style scoped lang="scss">
.home-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tools-section {
  width: 100%;
  padding: 2rem 0;
  
  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 2rem;
  }
  
  .section-title {
    text-align: center;
    font-size: 2.5rem;
    font-weight: 700;
    color: #fff;
    margin-bottom: 1rem;
  }
  
  .section-subtitle {
    text-align: center;
    font-size: 1.2rem;
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 3rem;
  }
  
  .tools-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 2rem;
  }
}

@media (max-width: 768px) {
  .tools-section {
    padding: 1rem 0;
  }
  
  .section-title {
    font-size: 2rem;
  }
  
  .tools-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
}
</style>