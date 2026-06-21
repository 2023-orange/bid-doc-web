<template>
  <div class="auth-container">
    <!-- 背景装饰 -->
    <div class="bg-decoration">
      <div class="blob blob-1"></div>
      <div class="blob blob-2"></div>
    </div>

    <div class="auth-content">
      <!-- 左侧品牌区 -->
      <div class="brand-section">
        <div class="brand-info">
          <div class="logo-wrapper">
            <el-icon :size="40" color="#2563eb"><FolderChecked /></el-icon>
          </div>
          <h1 class="system-name">文档管理系统</h1>
          <p class="subtitle">企业级文档归档、权限与协作管理平台</p>
          
          <div class="features">
            <div class="feature-item">
              <el-icon><CircleCheck /></el-icon>
              <span>精细权限控制</span>
            </div>
            <div class="feature-item">
              <el-icon><Files /></el-icon>
              <span>文件夹层次化管理</span>
            </div>
            <div class="feature-item">
              <el-icon><Monitor /></el-icon>
              <span>全生命周期审计追踪</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧表单区 -->
      <div class="form-section">
        <el-card class="auth-card" shadow="never">
          <div class="form-header">
            <h2>欢迎登录</h2>
            <p>请使用你的账号进入文档管理系统</p>
            <LoginMascot
              :mouse-x="mouseX"
              :mouse-y="mouseY"
              :is-username-focused="isUsernameFocused"
              :is-password-focused="isPasswordFocused"
            />
          </div>

          <el-form
            ref="formRef"
            :model="loginForm"
            :rules="rules"
            label-position="top"
            size="large"
            @keyup.enter="handleLogin"
          >
            <el-form-item label="账号" prop="username">
              <el-input
                v-model="loginForm.username"
                placeholder="请输入账号"
                prefix-icon="User"
                @focus="isUsernameFocused = true"
                @blur="isUsernameFocused = false"
              />
            </el-form-item>
            <el-form-item label="密码" prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                show-password
                prefix-icon="Lock"
                @focus="isPasswordFocused = true"
                @blur="isPasswordFocused = false"
              />
            </el-form-item>
            
            <div class="form-actions">
              <el-button
                type="primary"
                class="submit-btn"
                :loading="loading"
                @click="handleLogin"
              >
                登 录
              </el-button>
            </div>

            <div class="form-footer">
              <span>还没有账号？</span>
              <router-link to="/register">立即注册</router-link>
            </div>
          </el-form>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { FolderChecked, CircleCheck, Files, Monitor } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import LoginMascot from '@/components/LoginMascot.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const formRef = ref<FormInstance>()
const loading = ref(false)

// 鼠标追踪
const mouseX = ref(0)
const mouseY = ref(0)
const isUsernameFocused = ref(false)
const isPasswordFocused = ref(false)

const handleMouseMove = (e: MouseEvent) => {
  mouseX.value = e.clientX
  mouseY.value = e.clientY
}

// 添加鼠标移动监听
if (typeof window !== 'undefined') {
  window.addEventListener('mousemove', handleMouseMove)
}

const loginForm = reactive({
  username: '',
  password: ''
})

const rules = reactive<FormRules>({
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
})

const handleLogin = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await authStore.login(loginForm)
        ElMessage.success('登录成功')
        
        const redirect = route.query.redirect as string
        router.push(redirect || '/dashboard')
      } catch (error: any) {
        console.error(error)
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
/* 保持原有视觉样式不变 */
.auth-container {
  position: relative;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f8fafc;
  overflow: hidden;
}

.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.blob {
  position: absolute;
  width: 500px;
  height: 500px;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.4;
}

.blob-1 {
  background-color: #dbeafe;
  top: -100px;
  right: -100px;
}

.blob-2 {
  background-color: #eff6ff;
  bottom: -100px;
  left: -100px;
}

.auth-content {
  position: relative;
  z-index: 1;
  display: flex;
  width: 1000px;
  max-width: 95vw;
  min-height: 600px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.8);
  overflow: hidden;
}

.brand-section {
  flex: 45%;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  padding: 60px;
  color: #fff;
  display: flex;
  align-items: center;
}

.logo-wrapper {
  width: 72px;
  height: 72px;
  background: #fff;
  border-radius: 18px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 32px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.system-name {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 12px;
  letter-spacing: -0.5px;
}

.subtitle {
  font-size: 16px;
  color: #94a3b8;
  margin-bottom: 48px;
  line-height: 1.6;
}

.features {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #e2e8f0;
}

.feature-item .el-icon {
  font-size: 20px;
  color: #3b82f6;
}

.form-section {
  flex: 55%;
  padding: 60px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.auth-card {
  width: 100%;
  border: none;
  background: transparent;
}

.form-header {
  margin-bottom: 40px;
  position: relative;
}

.form-header h2 {
  font-size: 28px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 8px;
}

.form-header p {
  color: #64748b;
  font-size: 15px;
}

.form-header .login-mascot {
  position: absolute;
  top: -20px;
  right: -20px;
}

.submit-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 12px;
  background: #2563eb;
  border: none;
  margin-top: 12px;
  transition: all 0.3s ease;
}

.submit-btn:hover {
  background: #1d4ed8;
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(37, 99, 235, 0.3);
}

.form-footer {
  margin-top: 24px;
  text-align: center;
  font-size: 14px;
  color: #64748b;
}

.form-footer a {
  color: #2563eb;
  font-weight: 600;
  text-decoration: none;
  margin-left: 4px;
}

.form-footer a:hover {
  text-decoration: underline;
}

@media (max-width: 1024px) {
  .brand-section {
    display: none;
  }
  .auth-content {
    width: 450px;
  }
  .form-section {
    flex: 100%;
    padding: 40px;
  }
}
</style>
