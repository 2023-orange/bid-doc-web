import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    port: process.env.PORT ? parseInt(process.env.PORT) : 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
        // 移除 rewrite 规则，因为前端请求已经包含了 /v1 前缀
        // 这样 /api/v1/auth/login 会直接转发为 http://localhost:8080/api/v1/auth/login
      }
    }
  }
})
