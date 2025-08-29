# 百度统计集成指南

本项目已集成百度统计功能，用于追踪用户行为和网站访问数据。

## 快速开始

### 1. 获取百度统计ID

1. 登录[百度统计官网](https://tongji.baidu.com)
2. 添加你的网站并获取跟踪ID（格式如：`hm.js?xxxxxxxxxxxxxxxx`中的`xxxxxxxxxxxxxxxx`部分）
3. 替换项目中的跟踪ID

### 2. 配置跟踪ID

修改`.env`文件：
```
VITE_BAIDU_TRACKING_ID=你的百度统计ID
```

或者直接在`index.html`中替换：
```html
hm.src = "https://hm.baidu.com/hm.js?你的百度统计ID";
```

### 3. 功能特性

#### 自动追踪
- ✅ 页面访问统计（基于路由变化）
- ✅ 页面停留时间
- ✅ 用户来源分析
- ✅ 设备类型统计

#### 事件追踪
- ✅ JSON格式化工具使用统计
- ✅ 加密解密工具使用统计
- ✅ 按钮点击事件
- ✅ 错误事件统计

## 使用统计API

### 在组件中使用

```typescript
// 获取百度统计实例
const getAnalytics = () => {
  if (window._hmt) return window._hmt
  return []
}

// 发送页面访问
getAnalytics().push(['_trackPageview', '/page-path'])

// 发送事件
getAnalytics().push(['_trackEvent', '类别', '动作', '标签', 值])
```

### 事件分类

#### JSON格式化工具事件
- **类别**: `JSON工具`
- **动作**: `格式化`、`压缩`、`清空`、`复制`
- **标签**: 具体操作结果

#### 加密解密工具事件
- **类别**: `加密工具`
- **动作**: `加密`、`解密`、`清空`、`复制`
- **标签**: 使用的算法名称

### 自定义事件示例

```typescript
// 用户点击按钮
getAnalytics().push(['_trackEvent', '用户交互', '点击', '提交按钮'])

// 表单提交
getAnalytics().push(['_trackEvent', '表单', '提交', '联系表单'])

// 错误追踪
getAnalytics().push(['_trackEvent', '错误', 'JavaScript错误', error.message])
```

## 查看数据

1. 登录[百度统计后台](https://tongji.baidu.com)
2. 选择对应的网站
3. 查看实时数据、事件分析、转化漏斗等

## 高级配置

### 自定义维度

```typescript
// 设置用户类型
getAnalytics().push(['_setCustomVar', 1, '用户类型', 'VIP', 3])

// 设置页面分类
getAnalytics().push(['_setCustomVar', 2, '页面分类', '工具页面', 3])
```

### 用户ID追踪

```typescript
// 设置用户ID（需登录用户）
getAnalytics().push(['_setUserId', 'user_12345'])
```

### 电商追踪

```typescript
// 添加商品
getAnalytics().push(['_addItem', 'order_001', 'product_123', '商品名称', '分类', 99.00, 1])

// 追踪订单
getAnalytics().push(['_trackTrans'])
```

## 调试模式

在开发环境中，会自动开启调试模式，在控制台输出统计信息：

```typescript
// main.ts中配置
app.use(baiduAnalytics, {
  trackingId: '你的ID',
  router,
  debug: import.meta.env.DEV  // 开发环境开启调试
})
```

## 常见问题

### Q: 为什么看不到数据？
A: 请检查：
1. 跟踪ID是否正确
2. 网站是否已经部署到线上环境
3. 百度统计后台是否有数据延迟（通常24小时内）

### Q: 如何在本地测试？
A: 百度统计在localhost环境下可能不会记录数据，建议使用线上环境测试。

### Q: 如何追踪SPA单页应用？
A: 本项目已自动配置路由变化追踪，无需额外设置。

## 技术支持

如有问题，请查阅：
- [百度统计官方文档](https://tongji.baidu.com/web/help/article?id=236)
- [百度统计API文档](https://tongji.baidu.com/web/help/article?id=92)