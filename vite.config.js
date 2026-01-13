import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  // 👇 添加以下 server 配置
  server: {
    port: 5173, // 可选：固定前端端口
    proxy: {
      '/api': {
        target: 'http://localhost:8080', // 后端地址
        changeOrigin: true,              // 改变 origin
        secure: false,                   // 允许 HTTPS（开发时可设为 false）
        rewrite: (path) => path.replace(/^\/api/, '/api') // 保留 /api 前缀（因你后端 context-path 是 /api）
      }
    }
  }
})
