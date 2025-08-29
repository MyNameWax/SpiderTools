# 🔧 开发者工具箱

一个基于 Vue 3 + TypeScript + Vite 的现代化在线开发工具集合，集成了百度统计功能，专为开发者打造的实用工具箱。

## 🚀 在线体验

🌐 **立即体验**: [点击体验](https://spider007.icu/)


## 🌟 功能特性

### 📸 界面预览

#### 🏠 首页概览
![首页预览](./docs/images/home.png)
*简洁美观的首页，展示所有可用工具*

#### 🔐 加密解密工具
![加密工具](./docs/images/jiajimi.png)
*支持多种加密算法，实时加密解密*

#### 🖼️ Base64图片转换
![Base64工具](./docs/images/base64.png)
*拖拽上传，即时转换图片与Base64*

#### 🍪 Cookie格式化
![Cookie工具](./docs/images/cookie.png)
*智能解析，美化展示Cookie数据*

#### 🔧 JSON格式化
![JSON工具](./docs/images/json.png)
*树形结构展示，支持错误提示*

### 🛠️ 详细功能列表

#### 🔐 加密解密工具
- **支持算法**: AES、DES、TripleDES、Rabbit、RC4、RC4Drop
- **编码支持**: Base64、Hex、Latin1、UTF8
- **操作模式**: 加密/解密一键切换
- **实时预览**: 输入即时转换
- **界面特色**: 深色主题、响应式设计

#### 🖼️ Base64图片工具
- **图片转Base64**: 拖拽上传，即时转换
- **Base64转图片**: 粘贴代码，实时预览
- **格式支持**: JPG、PNG、GIF、WebP等常见格式
- **特色功能**: 支持批量处理、下载图片

#### 🍪 Cookie格式化
- **格式转换**: 单行Cookie ↔ 多行格式化
- **智能解析**: 自动识别键值对
- **美化输出**: 清晰的层级展示
- **导出功能**: 支持导出为JSON格式

#### 🔧 代码格式化
- **JavaScript格式化**: 压缩代码美化、语法高亮
- **JSON格式化**: 树形结构展示、错误提示
- **JSON转SQL**: 一键生成SQL插入语句
- **代码主题**: 支持多种代码高亮主题

#### 🌐 编码转换
- **URL编码**: 完整URL编解码支持
- **Curl命令转换**: cURL转各种编程语言
- **时间戳转换**: Unix时间戳与日期互转
- **批量处理**: 支持批量转换多个值

## 🚀 技术栈

- **前端框架**: Vue 3.5 + Composition API
- **编程语言**: TypeScript 5.x
- **构建工具**: Vite 7.x
- **UI框架**: Naive UI
- **加密库**: CryptoJS
- **统计分析**: 百度统计集成

## 📊 百度统计功能

### ✅ 已集成统计
- **页面访问**: 自动追踪所有页面访问
- **事件统计**: 加密/解密操作、工具切换、按钮点击
- **路由变化**: 单页应用路由切换统计
- **用户行为**: 停留时间、操作路径分析

### 🔧 配置说明
1. 在项目根目录创建 `.env` 文件
2. 添加百度统计ID配置：
   ```
   VITE_BAIDU_TRACKING_ID=你的百度统计ID
   ```

## 🛠️ 开发指南

### 环境要求
- Node.js ≥ 20.19.0 (推荐22.12+)
- npm ≥ 10.0

### 快速开始
```bash
# 克隆项目
git clone [项目地址]

# 安装依赖
npm install

# 开发环境
npm run dev

# 生产构建
npm run build

# 预览构建结果
npm run preview
```

### 项目结构
```
├── src/
│   ├── components/      # 通用组件
│   ├── views/         # 页面视图
│   ├── plugins/       # 插件配置
│   ├── utils/         # 工具函数
│   └── router/        # 路由配置
├── dist/              # 构建输出
└── public/            # 静态资源
```

## 🌐 部署地址配置

### 在线体验地址
请将以下地址替换为你的实际部署地址：

- **主域名**: `https://tools.yourdomain.com`
- **备用域名**: `https://dev-tools.netlify.app` 
- **GitHub Pages**: `https://yourusername.github.io/spider`

### 工具直达链接
```
首页: https://tools.yourdomain.com/
加密解密: https://tools.yourdomain.com/crypto-tool
Base64转换: https://tools.yourdomain.com/base64-image-tool  
Cookie格式化: https://tools.yourdomain.com/cookie-formatter
JSON格式化: https://tools.yourdomain.com/json-formatter
JS格式化: https://tools.yourdomain.com/js-formatter
URL编码: https://tools.yourdomain.com/url-encoder
时间戳转换: https://tools.yourdomain.com/time-converter
cURL转换: https://tools.yourdomain.com/curl-converter
```

## 📂 图片目录结构

项目预览图片建议放在以下目录：
```
docs/
└── images/
    ├── homepage-preview.png      # 首页预览
    ├── crypto-tool-preview.png   # 加密工具界面
    ├── base64-tool-preview.png   # Base64转换工具
    ├── cookie-tool-preview.png   # Cookie格式化工具
    ├── json-tool-preview.png     # JSON格式化工具
    ├── js-formatter-preview.png  # JS代码格式化工具
    ├── curl-converter-preview.png # cURL转换工具
    ├── time-converter-preview.png  # 时间戳转换工具
    └── mobile-responsive.png      # 移动端响应式预览
```

## 📦 部署指南

### 静态部署
构建完成后，`dist/` 目录包含所有静态文件，可直接部署到：

- **Nginx配置示例**:
  ```nginx
  server {
      listen 80;
      server_name your-domain.com;
      root /var/www/spider/dist;
      index index.html;
      
      location / {
          try_files $uri $uri/ /index.html;
      }
  }
  ```

- **CDN部署**: 阿里云OSS、腾讯云COS、七牛云等
- **静态托管**: Vercel、Netlify、GitHub Pages

### Docker部署
```dockerfile
FROM nginx:alpine
COPY dist/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

## 🔍 功能验证

部署后可通过以下方式验证百度统计：
1. 打开浏览器控制台，查看 `Baidu Analytics initialized` 日志
2. 访问 `https://tongji.baidu.com` 查看实时数据
3. 测试加密/解密操作，查看事件统计
4. 检查网络面板中的 `hm.baidu.com` 请求

## 🎯 浏览器支持

- Chrome ≥ 90
- Firefox ≥ 88
- Safari ≥ 14
- Edge ≥ 90


## 🤝 贡献指南

欢迎提交Issue和Pull Request！

## 📞 联系方式

如有问题或建议，请通过以下方式联系：
- 提交 [GitHub Issue](https://github.com/your-repo/issues)
- 发送邮件至 [waxjava04@163.com](mailto:waxjava04@163.com)

---

**⭐ 如果这个项目对你有帮助，请给个Star！**
