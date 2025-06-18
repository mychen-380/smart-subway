# Package.json 依赖说明文档

## 项目基本信息

- **项目名称**: smart_metro_lesson
- **版本**: 1.0.0
- **主入口**: index.js

## 脚本命令说明

- `dev`: 使用 Vite 启动开发服务器
- `build`: 使用 Vite 构建生产版本
- `preview`: 预览构建后的项目

## 开发依赖 (devDependencies)

### Vite 相关

- **@vitejs/plugin-vue**: ^5.0.4

  - Vue 3 的 Vite 插件，提供 Vue 单文件组件支持

- **vite**: ^5.2.11

  - 现代前端构建工具，提供极快的开发体验

- **vite-plugin-cesium**: ^1.2.22

  - Cesium 的 Vite 插件，用于集成 Cesium 地图库

- **vite-plugin-compression**: ^0.5.1

  - 用于生产环境代码压缩的 Vite 插件

- **vite-plugin-externals**: ^0.6.2

  - 允许设置外部依赖的 Vite 插件

- **vite-plugin-insert-html**: ^1.0.1

  - 用于在 HTML 中插入内容的 Vite 插件

- **vite-plugin-static-copy**: ^0.13.1
  - 用于复制静态资源的 Vite 插件

### 样式处理

- **sass**: ^1.77.0
  - Sass 预处理器，用于增强 CSS 的功能

## 生产依赖 (dependencies)

### UI 框架和组件

- **ant-design-vue**: ^4.2.1

  - 基于 Ant Design 的 Vue 3 UI 组件库

- **vue**: ^3.4.27

  - Vue 3 核心框架

- **vue-router**: ^4.3.2
  - Vue 的官方路由管理器

### 状态管理

- **pinia**: ^2.1.7
  - Vue 3 的状态管理库

### 地图和可视化

- **cesium**: 1.97

  - 强大的 3D 地图引擎

- **cesium-heatmap-es6**: ^0.8.0

  - Cesium 的热力图插件

- **echarts**: ^5.5.0

  - 功能强大的图表库

- **heatmap.js-fixed**: ^2.0.2
  - 热力图生成库

### 视频播放相关

- **@videojs-player/vue**: ^1.0.0

  - Video.js 的 Vue 3 组件封装

- **video.js**: ^8.12.0

  - 强大的 HTML5 视频播放器

- **flv.js**: ^1.6.2
  - FLV 格式视频播放库

### 图片查看

- **v-viewer**: ^3.0.11

  - 图片查看器的 Vue 组件

- **viewerjs**: ^1.11.6
  - 图片查看器库

### 工具库

- **axios**: ^1.6.8

  - 流行的 HTTP 客户端

- **dayjs**: ^1.11.11

  - 轻量级日期处理库

- **lodash**: ^4.17.21

  - 实用的 JavaScript 工具库

- **turf**: ^3.0.14
  - 地理空间分析库

### 其他功能

- **v-scale-screen**: ^2.2.0

  - 用于实现页面缩放适配的组件

- **vue3-seamless-scroll**: ^2.0.1
  - Vue 3 无缝滚动组件
